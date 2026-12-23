import * as THREE from 'three';
import { INFRA_NODES, InfraNodeId, InfraNodeInfo } from '../../data/infraNodes';

export interface NodeHandle {
  info: InfraNodeInfo;
  group: THREE.Group;
  hitProxy: THREE.Mesh;
  basePos: THREE.Vector3;
  explodeDir: THREE.Vector3;
  accentMats: THREE.MeshStandardMaterial[];
  curve: THREE.CatmullRomCurve3 | null;
}

export interface CoreExplodeLayer {
  obj: THREE.Object3D;
  baseY: number;
  offsetY: number;
}

export interface PacketTrack {
  curve: THREE.CatmullRomCurve3;
  speed: number;
  phase: number;
  color: THREE.Color;
}

export interface BuiltCloudScene {
  root: THREE.Group;
  nodes: NodeHandle[];
  coreLayers: CoreExplodeLayer[];
  orbitRings: THREE.Mesh[];
  glassDomeMat: THREE.MeshPhysicalMaterial;
  packetMesh: THREE.InstancedMesh;
  packetTracks: PacketTrack[];
  starMesh: THREE.InstancedMesh;
  disposables: {
    geometries: THREE.BufferGeometry[];
    materials: THREE.Material[];
    textures: THREE.Texture[];
  };
}

function createPlinthTexture(): THREE.CanvasTexture {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;

  // Dark slate machined base gradient
  const grad = ctx.createRadialGradient(c, c, 30, c, c, c);
  grad.addColorStop(0, '#162033');
  grad.addColorStop(0.45, '#0f172a');
  grad.addColorStop(0.85, '#090e1a');
  grad.addColorStop(1, '#070b14');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Subtle concentric calibration rings
  const radii = [92, 165, 250, 345, 420, 480];
  radii.forEach((r, i) => {
    ctx.beginPath();
    ctx.arc(c, c, r, 0, Math.PI * 2);
    ctx.strokeStyle = i === 3 ? 'rgba(59, 130, 246, 0.34)' : 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = i === 3 ? 2.2 : 1.1;
    if (i === 1 || i === 4) {
      ctx.setLineDash([6, 10]);
    } else {
      ctx.setLineDash([]);
    }
    ctx.stroke();
  });
  ctx.setLineDash([]);

  // Fine angular tick marks around outer measurement ring
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 404 : 412;
    const r1 = 420;
    ctx.beginPath();
    ctx.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0);
    ctx.lineTo(c + Math.cos(a) * r1, c + Math.sin(a) * r1);
    ctx.strokeStyle = major ? 'rgba(148, 163, 184, 0.38)' : 'rgba(148, 163, 184, 0.16)';
    ctx.lineWidth = major ? 2 : 1;
    ctx.stroke();
  }

  // Orthogonal crosshair gridlines (subtle architectural feel)
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
  ctx.lineWidth = 1;
  for (let offset = -360; offset <= 360; offset += 60) {
    ctx.beginPath();
    ctx.moveTo(c + offset, c - 380);
    ctx.lineTo(c + offset, c + 380);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(c - 380, c + offset);
    ctx.lineTo(c + 380, c + offset);
    ctx.stroke();
  }

  // Subtle sector labels etched on outer ring
  const labels = ['AWS', 'DOCKER', 'K8S', 'TERRAFORM', 'CI/CD', 'LINUX'];
  ctx.fillStyle = 'rgba(148, 163, 184, 0.34)';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  labels.forEach((label, idx) => {
    const angle = INFRA_NODES[idx + 1]?.orbitAngle ?? (idx / 6) * Math.PI * 2;
    const r = 450;
    ctx.save();
    ctx.translate(c + Math.cos(angle) * r, c + Math.sin(angle) * r);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillText(label, 0, 0);
    ctx.restore();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = size / 2;
  const grad = ctx.createRadialGradient(c, c, 8, c, c, c);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0.65)');
  grad.addColorStop(0.55, 'rgba(0, 0, 0, 0.25)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBrushedMetalTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#9aa5b4';
  ctx.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 2) {
    const v = 135 + Math.floor(Math.sin(y * 0.7) * 14 + (Math.random() - 0.5) * 18);
    ctx.fillStyle = `rgb(${v},${v + 5},${v + 14})`;
    ctx.fillRect(0, y, w, 1);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoundedHexShape(radius: number, bevel = 0.08): THREE.Shape {
  const shape = new THREE.Shape();
  const sides = 6;
  const pts: THREE.Vector2[] = [];
  for (let i = 0; i < sides; i++) {
    const a = (i / sides) * Math.PI * 2 + Math.PI / 6;
    pts.push(new THREE.Vector2(Math.cos(a) * radius, Math.sin(a) * radius));
  }
  for (let i = 0; i < sides; i++) {
    const prev = pts[(i - 1 + sides) % sides];
    const curr = pts[i];
    const next = pts[(i + 1) % sides];
    const d1 = prev.clone().sub(curr).normalize().multiplyScalar(bevel);
    const d2 = next.clone().sub(curr).normalize().multiplyScalar(bevel);
    const p1 = curr.clone().add(d1);
    const p2 = curr.clone().add(d2);
    if (i === 0) shape.moveTo(p1.x, p1.y);
    else shape.lineTo(p1.x, p1.y);
    shape.quadraticCurveTo(curr.x, curr.y, p2.x, p2.y);
  }
  shape.closePath();
  return shape;
}

export function buildCloudScene(
  isSoftwareGl: boolean,
  maxAnisotropy: number
): BuiltCloudScene {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];
  const textures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    t.anisotropy = Math.min(maxAnisotropy, 8);
    textures.push(t);
    return t;
  };

  const root = new THREE.Group();

  // Shared procedural textures
  const plinthTex = trackTex(createPlinthTexture());
  const shadowTex = trackTex(createContactShadowTexture());
  const brushedTex = trackTex(makeBrushedMetalTexture());

  // Shared PBR Materials with crisp roughness/metalness contrast (>= 0.25 delta)
  const matteChassisMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.72,
      metalness: 0.22,
    })
  );
  const darkAnodizedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.42,
      metalness: 0.78,
    })
  );
  const brushedSteelMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      map: brushedTex,
      roughness: 0.26,
      metalness: 0.92,
      clearcoat: 0.35,
      clearcoatRoughness: 0.22,
    })
  );
  const glassDomeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x93c5fd,
      metalness: 0.0,
      roughness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.78,
      transparent: true,
      opacity: isSoftwareGl ? 0.24 : 0.42,
      ior: 1.5,
      thickness: 0.35,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );

  // Machined ground plinth (seated cleanly at y = 0 top surface)
  const plinthTopMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: plinthTex,
      roughness: 0.62,
      metalness: 0.32,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const plinthBodyGeo = trackGeo(new THREE.CylinderGeometry(4.65, 4.9, 0.24, 64));
  const plinthBody = new THREE.Mesh(plinthBodyGeo, darkAnodizedMat);
  plinthBody.position.y = -0.12;
  plinthBody.receiveShadow = true;
  root.add(plinthBody);

  const plinthTopGeo = trackGeo(new THREE.CircleGeometry(4.62, 64));
  const plinthTop = new THREE.Mesh(plinthTopGeo, plinthTopMat);
  plinthTop.rotation.x = -Math.PI / 2;
  plinthTop.position.y = 0.004;
  plinthTop.receiveShadow = true;
  root.add(plinthTop);

  // Outer chamfered trim ring around plinth
  const trimRingGeo = trackGeo(new THREE.TorusGeometry(4.64, 0.045, 16, 96));
  const trimRing = new THREE.Mesh(trimRingGeo, brushedSteelMat);
  trimRing.rotation.x = Math.PI / 2;
  trimRing.position.y = 0.002;
  root.add(trimRing);

  // Subtle ambient contact shadow under central core
  const contactShadowGeo = trackGeo(new THREE.PlaneGeometry(3.5, 3.5));
  const contactShadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    })
  );
  const coreContact = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  coreContact.rotation.x = -Math.PI / 2;
  coreContact.position.y = 0.015;
  root.add(coreContact);

  // Orbital guide rings (inclined precision steel arcs)
  const orbitRings: THREE.Mesh[] = [];
  const ringMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      roughness: 0.35,
      metalness: 0.7,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.28,
      transparent: true,
      opacity: 0.42,
    })
  );
  const ringOuterGeo = trackGeo(new THREE.TorusGeometry(3.15, 0.012, 8, 96));
  const ringOuter = new THREE.Mesh(ringOuterGeo, ringMat);
  ringOuter.rotation.x = Math.PI / 2;
  ringOuter.position.y = 0.92;
  root.add(ringOuter);
  orbitRings.push(ringOuter);

  const ringTiltedGeo = trackGeo(new THREE.TorusGeometry(2.15, 0.01, 8, 80));
  const ringTilted = new THREE.Mesh(ringTiltedGeo, brushedSteelMat);
  ringTilted.rotation.set(Math.PI * 0.42, 0.25, 0);
  ringTilted.position.y = 1.48;
  root.add(ringTilted);
  orbitRings.push(ringTilted);

  // -------------------------------------------------------
  // COMPOSITE HERO MODEL: Central Cloud Compute Core Group
  // -------------------------------------------------------
  const coreGroup = new THREE.Group();
  const coreLayers: CoreExplodeLayer[] = [];
  const coreAccentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b82f6,
      emissive: 0x2563eb,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.6,
    })
  );

  // Part 1: Beveled hexagonal foundation collar seated flush at y = 0
  const hexBaseGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedHexShape(1.22, 0.14), {
      depth: 0.22,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
  );
  hexBaseGeo.rotateX(-Math.PI / 2);
  const hexBase = new THREE.Mesh(hexBaseGeo, darkAnodizedMat);
  hexBase.position.y = 0.04;
  hexBase.castShadow = true;
  hexBase.receiveShadow = true;
  coreGroup.add(hexBase);
  coreLayers.push({ obj: hexBase, baseY: 0.04, offsetY: 0 });

  // Part 2: Glowing cobalt ring seated on foundation collar
  const collarRingGeo = trackGeo(new THREE.TorusGeometry(1.02, 0.03, 12, 48));
  const collarRing = new THREE.Mesh(collarRingGeo, coreAccentMat);
  collarRing.rotation.x = Math.PI / 2;
  collarRing.position.y = 0.31;
  coreGroup.add(collarRing);
  coreLayers.push({ obj: collarRing, baseY: 0.31, offsetY: 0.18 });

  // Part 3-5: 3 stacked modular compute blades (anodized chassis + brushed bezel + LED strip louvers)
  const bladeHexGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedHexShape(0.86, 0.1), {
      depth: 0.34,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 2,
    })
  );
  bladeHexGeo.rotateX(-Math.PI / 2);

  const louverGeo = trackGeo(new THREE.BoxGeometry(0.66, 0.045, 0.05));
  const bezelGeo = trackGeo(new THREE.CylinderGeometry(0.91, 0.91, 0.04, 6));

  for (let i = 0; i < 3; i++) {
    const tier = new THREE.Group();
    const yBase = 0.42 + i * 0.56;
    tier.position.y = yBase;

    const body = new THREE.Mesh(bladeHexGeo, matteChassisMat);
    body.castShadow = true;
    body.receiveShadow = true;
    tier.add(body);

    const topBezel = new THREE.Mesh(bezelGeo, brushedSteelMat);
    topBezel.position.y = 0.38;
    tier.add(topBezel);

    // 6-sided precision cooling louver accents
    for (let s = 0; s < 6; s++) {
      const angle = (s / 6) * Math.PI * 2;
      const louver = new THREE.Mesh(louverGeo, s % 2 === 0 ? coreAccentMat : brushedSteelMat);
      const r = 0.77;
      louver.position.set(Math.sin(angle) * r, 0.19, Math.cos(angle) * r);
      louver.rotation.y = angle;
      tier.add(louver);
    }

    coreGroup.add(tier);
    coreLayers.push({ obj: tier, baseY: yBase, offsetY: 0.32 + i * 0.42 });
  }

  // Part 6: Vertical fiber-optic spine bus passing cleanly through the blades
  const spineGeo = trackGeo(new THREE.CylinderGeometry(0.14, 0.14, 2.05, 16));
  const spine = new THREE.Mesh(spineGeo, coreAccentMat);
  spine.position.y = 1.28;
  coreGroup.add(spine);
  coreLayers.push({ obj: spine, baseY: 1.28, offsetY: 0.55 });

  // Part 7: 3 brushed structural corner tension pillars
  const pillarGeo = trackGeo(new THREE.CylinderGeometry(0.055, 0.055, 1.98, 12));
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const pillar = new THREE.Mesh(pillarGeo, brushedSteelMat);
    pillar.position.set(Math.cos(a) * 0.99, 1.24, Math.sin(a) * 0.99);
    pillar.castShadow = true;
    coreGroup.add(pillar);
    coreLayers.push({ obj: pillar, baseY: 1.24, offsetY: 0.2 });
  }

  // Part 8: Machined top thermal crown cap
  const crownGeo = trackGeo(
    new THREE.ExtrudeGeometry(createRoundedHexShape(0.95, 0.12), {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.035,
      bevelSegments: 2,
    })
  );
  crownGeo.rotateX(-Math.PI / 2);
  const crown = new THREE.Mesh(crownGeo, brushedSteelMat);
  crown.position.y = 2.18;
  crown.castShadow = true;
  coreGroup.add(crown);
  coreLayers.push({ obj: crown, baseY: 2.18, offsetY: 1.55 });

  // Part 9: Inner illuminated optical core sphere
  const orbGeo = trackGeo(new THREE.IcosahedronGeometry(0.28, 2));
  const orbMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x3b82f6,
      emissiveIntensity: 1.1,
      roughness: 0.18,
      metalness: 0.2,
    })
  );
  const orb = new THREE.Mesh(orbGeo, orbMat);
  orb.position.y = 2.68;
  coreGroup.add(orb);
  coreLayers.push({ obj: orb, baseY: 2.68, offsetY: 1.88 });

  // Part 10: Outer optical glass containment dome
  const domeGeo = trackGeo(new THREE.SphereGeometry(0.56, 32, 24, 0, Math.PI * 2, 0, Math.PI * 0.72));
  const dome = new THREE.Mesh(domeGeo, glassDomeMat);
  dome.position.y = 2.62;
  dome.renderOrder = 4;
  coreGroup.add(dome);
  coreLayers.push({ obj: dome, baseY: 2.62, offsetY: 2.15 });

  root.add(coreGroup);

  // Invisible Layer-1 hit proxy for the Core
  const proxyMat = trackMat(new THREE.MeshBasicMaterial({ visible: false }));
  const coreHitGeo = trackGeo(new THREE.CylinderGeometry(1.18, 1.18, 2.9, 12));
  const coreHit = new THREE.Mesh(coreHitGeo, proxyMat);
  coreHit.position.y = 1.45;
  coreHit.layers.set(1);
  coreHit.userData.nodeId = 'core';
  root.add(coreHit);

  const nodes: NodeHandle[] = [
    {
      info: INFRA_NODES[0],
      group: coreGroup,
      hitProxy: coreHit,
      basePos: new THREE.Vector3(0, 0, 0),
      explodeDir: new THREE.Vector3(0, 0, 0),
      accentMats: [coreAccentMat, orbMat],
      curve: null,
    },
  ];

  // Shared helper geometries for orbiting infrastructure node pedestals
  const nodePedestalGeo = trackGeo(new THREE.CylinderGeometry(0.5, 0.58, 0.14, 6));
  const nodeTrimGeo = trackGeo(new THREE.TorusGeometry(0.51, 0.022, 8, 32));
  const nodeSupportGeo = trackGeo(new THREE.CylinderGeometry(0.035, 0.05, 0.5, 8));
  const hitSphereGeo = trackGeo(new THREE.SphereGeometry(0.75, 12, 12));

  const packetTracks: PacketTrack[] = [];

  // Create composite multi-part geometry per CV technology node
  const buildNodeSculpture = (
    id: InfraNodeId,
    accentMat: THREE.MeshStandardMaterial
  ): THREE.Group => {
    const g = new THREE.Group();

    // Common machined hex base plate (bottom at y = 0)
    const base = new THREE.Mesh(nodePedestalGeo, darkAnodizedMat);
    base.position.y = 0.07;
    base.castShadow = true;
    base.receiveShadow = true;
    g.add(base);

    const trim = new THREE.Mesh(nodeTrimGeo, accentMat);
    trim.rotation.x = Math.PI / 2;
    trim.position.y = 0.14;
    g.add(trim);

    if (id === 'aws') {
      // Multi-tier serverless cloud stack plates + amber chevron cap
      const plateGeo = trackGeo(new THREE.BoxGeometry(0.58, 0.11, 0.58));
      for (let i = 0; i < 3; i++) {
        const plate = new THREE.Mesh(plateGeo, i === 1 ? brushedSteelMat : matteChassisMat);
        plate.position.y = 0.25 + i * 0.17;
        plate.rotation.y = Math.PI / 4 + i * 0.08;
        plate.castShadow = true;
        g.add(plate);
      }
      const capGeo = trackGeo(new THREE.OctahedronGeometry(0.22, 0));
      const cap = new THREE.Mesh(capGeo, accentMat);
      cap.position.y = 0.88;
      g.add(cap);
    } else if (id === 'docker') {
      // Stacked interlocking shipping container blocks on chassis
      const boxGeo = trackGeo(new THREE.BoxGeometry(0.22, 0.17, 0.19));
      const coords: [number, number, number][] = [
        [-0.22, 0.24, -0.09],
        [0.02, 0.24, -0.09],
        [0.26, 0.24, -0.09],
        [-0.1, 0.43, -0.09],
        [0.14, 0.43, -0.09],
        [0.02, 0.62, -0.09],
        [-0.12, 0.24, 0.13],
        [0.12, 0.24, 0.13],
      ];
      coords.forEach(([x, y, z], i) => {
        const c = new THREE.Mesh(boxGeo, i % 3 === 0 ? accentMat : brushedSteelMat);
        c.position.set(x, y, z);
        c.castShadow = true;
        g.add(c);
      });
    } else if (id === 'kubernetes') {
      // Heptagonal control-plane helm wheel with 7 spoke rods + central pod
      const wheel = new THREE.Group();
      wheel.position.y = 0.56;
      const helmGeo = trackGeo(new THREE.TorusGeometry(0.32, 0.04, 12, 7));
      const helm = new THREE.Mesh(helmGeo, accentMat);
      helm.castShadow = true;
      wheel.add(helm);

      const spokeGeo = trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.86, 8));
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        const spoke = new THREE.Mesh(spokeGeo, brushedSteelMat);
        spoke.rotation.z = a;
        wheel.add(spoke);
      }
      const hubGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.12, 7));
      const hub = new THREE.Mesh(hubGeo, darkAnodizedMat);
      hub.rotation.x = Math.PI / 2;
      wheel.add(hub);
      wheel.rotation.y = Math.PI / 5;
      g.add(wheel);

      const mast = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.06, 0.26, 8)), matteChassisMat);
      mast.position.y = 0.22;
      g.add(mast);
    } else if (id === 'terraform') {
      // Asymmetric stepped IaC prism blocks (signature architectural geometry)
      const prismGeo = trackGeo(new THREE.BoxGeometry(0.24, 0.34, 0.24));
      const blocks: [number, number, number, boolean][] = [
        [-0.18, 0.38, 0.0, true],
        [0.12, 0.56, -0.04, false],
        [0.12, 0.26, 0.22, true],
        [-0.02, 0.72, -0.22, true],
      ];
      blocks.forEach(([x, y, z, useAccent]) => {
        const b = new THREE.Mesh(prismGeo, useAccent ? accentMat : brushedSteelMat);
        b.position.set(x, y, z);
        b.rotation.y = Math.PI / 4;
        b.scale.set(1, 0.75 + Math.random() * 0.35, 1);
        b.castShadow = true;
        g.add(b);
      });
    } else if (id === 'cicd') {
      // Dual interlocking infinity pipeline rings + center turbine hub
      const loopGeo = trackGeo(new THREE.TorusGeometry(0.24, 0.042, 12, 32));
      const leftLoop = new THREE.Mesh(loopGeo, accentMat);
      leftLoop.position.set(-0.2, 0.54, 0);
      leftLoop.rotation.y = Math.PI / 6;
      leftLoop.castShadow = true;
      g.add(leftLoop);

      const rightLoop = new THREE.Mesh(loopGeo, brushedSteelMat);
      rightLoop.position.set(0.2, 0.54, 0);
      rightLoop.rotation.y = -Math.PI / 6;
      rightLoop.castShadow = true;
      g.add(rightLoop);

      const linkBar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.06, 0.08)), darkAnodizedMat);
      linkBar.position.y = 0.22;
      g.add(linkBar);
    } else if (id === 'linux') {
      // Precision server tower with cooling slats & dual network antennas
      const chassis = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.38, 0.64, 0.42)), matteChassisMat);
      chassis.position.y = 0.46;
      chassis.castShadow = true;
      g.add(chassis);

      const slatGeo = trackGeo(new THREE.BoxGeometry(0.3, 0.035, 0.04));
      for (let i = 0; i < 4; i++) {
        const slat = new THREE.Mesh(slatGeo, i === 2 ? accentMat : brushedSteelMat);
        slat.position.set(0, 0.28 + i * 0.12, 0.22);
        g.add(slat);
      }

      const antGeo = trackGeo(new THREE.CylinderGeometry(0.015, 0.025, 0.36, 8));
      const antL = new THREE.Mesh(antGeo, brushedSteelMat);
      antL.position.set(-0.12, 0.94, -0.1);
      g.add(antL);
      const antR = new THREE.Mesh(antGeo, accentMat);
      antR.position.set(0.12, 0.88, -0.1);
      antR.scale.y = 0.72;
      g.add(antR);
    }

    return g;
  };

  INFRA_NODES.slice(1).forEach((info, idx) => {
    const baseColor = new THREE.Color(info.color);
    const accentMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: baseColor,
        emissiveIntensity: 0.45,
        roughness: 0.28,
        metalness: 0.65,
      })
    );

    const x = Math.cos(info.orbitAngle) * info.orbitRadius;
    const z = Math.sin(info.orbitAngle) * info.orbitRadius;
    const y = info.elevation;

    const nodeGroup = buildNodeSculpture(info.id, accentMat);
    nodeGroup.position.set(x, y, z);
    root.add(nodeGroup);

    // Ground anchor pylon connecting plinth to node pedestal bottom
    const anchorHeight = y;
    const anchor = new THREE.Mesh(nodeSupportGeo, darkAnodizedMat);
    anchor.scale.y = anchorHeight / 0.5;
    anchor.position.set(x, anchorHeight / 2, z);
    root.add(anchor);

    const anchorFoot = new THREE.Mesh(
      trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.06, 6)),
      brushedSteelMat
    );
    anchorFoot.position.set(x, 0.03, z);
    root.add(anchorFoot);

    // Curved fiber-optic conduit linking core to node
    const pStart = new THREE.Vector3(
      Math.cos(info.orbitAngle) * 0.92,
      0.95 + (idx % 2) * 0.35,
      Math.sin(info.orbitAngle) * 0.92
    );
    const pMid = new THREE.Vector3(
      Math.cos(info.orbitAngle) * (info.orbitRadius * 0.55),
      Math.max(y, 1.35) + 0.35,
      Math.sin(info.orbitAngle) * (info.orbitRadius * 0.55)
    );
    const pEnd = new THREE.Vector3(x, y + 0.14, z);
    const curve = new THREE.CatmullRomCurve3([pStart, pMid, pEnd]);

    const tubeGeo = trackGeo(new THREE.TubeGeometry(curve, 24, 0.018, 8, false));
    const tubeMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: baseColor,
        emissive: baseColor,
        emissiveIntensity: 0.32,
        roughness: 0.35,
        metalness: 0.4,
        transparent: true,
        opacity: 0.65,
      })
    );
    const tube = new THREE.Mesh(tubeGeo, tubeMat);
    root.add(tube);

    // Queue 2 packet instances per conduit
    packetTracks.push({
      curve,
      speed: 0.26 + (idx % 3) * 0.06,
      phase: idx * 0.17,
      color: baseColor,
    });
    packetTracks.push({
      curve,
      speed: 0.22 + (idx % 2) * 0.07,
      phase: idx * 0.17 + 0.5,
      color: baseColor,
    });

    // Dedicated Layer-1 hit proxy for fast raycasting
    const hitProxy = new THREE.Mesh(hitSphereGeo, proxyMat);
    hitProxy.position.set(x, y + 0.45, z);
    hitProxy.layers.set(1);
    hitProxy.userData.nodeId = info.id;
    root.add(hitProxy);

    nodes.push({
      info,
      group: nodeGroup,
      hitProxy,
      basePos: new THREE.Vector3(x, y, z),
      explodeDir: new THREE.Vector3(Math.cos(info.orbitAngle) * 0.9, 0.35, Math.sin(info.orbitAngle) * 0.9),
      accentMats: [accentMat],
      curve,
    });
  });

  // InstancedMesh for gliding fiber-optic data packets
  const packetGeo = trackGeo(new THREE.OctahedronGeometry(0.055, 0));
  const packetMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      toneMapped: false,
    })
  );
  const packetMesh = new THREE.InstancedMesh(packetGeo, packetMat, packetTracks.length);
  packetTracks.forEach((tr, i) => packetMesh.setColorAt(i, tr.color));
  if (packetMesh.instanceColor) packetMesh.instanceColor.needsUpdate = true;
  packetMesh.frustumCulled = false;
  root.add(packetMesh);

  // Subtle ambient cloud-space starfield via InstancedMesh
  const starCount = 120;
  const starGeo = trackGeo(new THREE.OctahedronGeometry(0.025, 0));
  const starMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0x93c5fd,
      transparent: true,
      opacity: 0.48,
    })
  );
  const starMesh = new THREE.InstancedMesh(starGeo, starMat, starCount);
  const dummy = new THREE.Object3D();
  const cTmp = new THREE.Color();
  for (let i = 0; i < starCount; i++) {
    const r = 7.5 + Math.random() * 14;
    const theta = Math.random() * Math.PI * 2;
    const y = -1.5 + Math.random() * 11;
    dummy.position.set(Math.cos(theta) * r, y, Math.sin(theta) * r);
    const s = 0.6 + Math.random() * 1.1;
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    starMesh.setMatrixAt(i, dummy.matrix);
    cTmp.setHSL(0.58 + (Math.random() - 0.5) * 0.08, 0.55, 0.72);
    starMesh.setColorAt(i, cTmp);
  }
  starMesh.instanceMatrix.needsUpdate = true;
  if (starMesh.instanceColor) starMesh.instanceColor.needsUpdate = true;
  starMesh.computeBoundingSphere();
  root.add(starMesh);

  return {
    root,
    nodes,
    coreLayers,
    orbitRings,
    glassDomeMat,
    packetMesh,
    packetTracks,
    starMesh,
    disposables: { geometries, materials, textures },
  };
}
