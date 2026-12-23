import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import { CVLanguage } from '../types/cv';
import { INFRA_NODES, InfraNodeId } from '../data/infraNodes';
import { buildCloudScene, BuiltCloudScene } from './three/buildCloudCore';

interface CloudScene3DProps {
  language: CVLanguage;
  selectedNodeId: InfraNodeId;
  onSelectNode: (id: InfraNodeId) => void;
}

// Pre-allocated math helpers outside the render loop (zero per-frame GC)
const _tmpPos = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _tmpScale = new THREE.Vector3(1, 1, 1);
const _tmpMat4 = new THREE.Matrix4();
const _defaultCamPos = new THREE.Vector3(6.8, 4.4, 7.6);
const _defaultTarget = new THREE.Vector3(0, 1.05, 0);

function detectSoftwareWebGL(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export const CloudScene3D: React.FC<CloudScene3DProps> = ({
  language,
  selectedNodeId,
  onSelectNode,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [explode, setExplode] = useState(0);
  const [controlsOpen, setControlsOpen] = useState(true);
  const [contextLost, setContextLost] = useState(false);

  // Mutable refs so React state updates never tear down the WebGL context
  const explodeTargetRef = useRef(0);
  const selectedIdRef = useRef<InfraNodeId>(selectedNodeId);
  const onSelectNodeRef = useRef(onSelectNode);
  const focusGoalRef = useRef<{
    cam: THREE.Vector3;
    target: THREE.Vector3;
    active: boolean;
  }>({
    cam: _defaultCamPos.clone(),
    target: _defaultTarget.clone(),
    active: false,
  });

  useEffect(() => {
    explodeTargetRef.current = explode;
  }, [explode]);

  useEffect(() => {
    onSelectNodeRef.current = onSelectNode;
  }, [onSelectNode]);

  useEffect(() => {
    selectedIdRef.current = selectedNodeId;
    const nodeInfo = INFRA_NODES.find((n) => n.id === selectedNodeId);
    if (!nodeInfo) return;
    focusGoalRef.current.cam.set(...nodeInfo.cameraPos);
    if (nodeInfo.id === 'core') {
      focusGoalRef.current.target.copy(_defaultTarget);
    } else {
      const tx = Math.cos(nodeInfo.orbitAngle) * nodeInfo.orbitRadius;
      const tz = Math.sin(nodeInfo.orbitAngle) * nodeInfo.orbitRadius;
      focusGoalRef.current.target.set(tx * 0.62, nodeInfo.elevation * 0.65 + 0.55, tz * 0.62);
    }
    focusGoalRef.current.active = true;
  }, [selectedNodeId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(320, container.clientWidth);
    const height = Math.max(300, container.clientHeight);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setContextLost(true);
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const onLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onLost);
    renderer.domElement.addEventListener('webglcontextrestored', onRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x070b14);
    scene.fog = new THREE.FogExp2(0x070b14, 0.042);

    // Mandatory Studio Environment Reflections (PMREM + RoomEnvironment) on every device
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.copy(_defaultCamPos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(_defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.enablePan = false;
    controls.minDistance = 4.2;
    controls.maxDistance = 15.5;
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.minPolarAngle = 0.18;
    controls.autoRotate = !isSoftwareGl;
    controls.autoRotateSpeed = 0.45;
    controls.update();

    // Cancel scripted camera fly-to whenever the user grabs the orbit controls
    const onControlStart = () => {
      focusGoalRef.current.active = false;
      controls.autoRotate = false;
    };
    controls.addEventListener('start', onControlStart);

    // Balanced 3-point warm/cool studio lighting rig (identical intensities across devices)
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f172a, 0.95);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.1);
    keyLight.position.set(7.5, 11, 6.5);
    keyLight.castShadow = !isSoftwareGl;
    if (keyLight.castShadow) {
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -6;
      keyLight.shadow.camera.right = 6;
      keyLight.shadow.camera.top = 6;
      keyLight.shadow.camera.bottom = -6;
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 26;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x60a5fa, 1.15);
    rimLight.position.set(-7, 5.5, -6.5);
    scene.add(rimLight);

    const warmAccent = new THREE.PointLight(0xf59e0b, 1.4, 10, 2);
    warmAccent.position.set(3.5, 2.2, 2.5);
    scene.add(warmAccent);

    const built: BuiltCloudScene = buildCloudScene(
      isSoftwareGl,
      renderer.capabilities.getMaxAnisotropy()
    );
    scene.add(built.root);

    // Pre-warm shaders once on GPU
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Raycasting on dedicated Layer 1 proxy geometries (throttled pointermove)
    const raycaster = new THREE.Raycaster();
    raycaster.layers.set(1);
    const pointer = new THREE.Vector2();
    const hitProxies = built.nodes.map((n) => n.hitProxy);
    let hoveredId: InfraNodeId | null = null;
    let pointerDownPos = { x: 0, y: 0 };
    let lastHoverCheck = 0;

    const updatePointer = (ev: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
    };

    const onPointerDown = (ev: PointerEvent) => {
      pointerDownPos = { x: ev.clientX, y: ev.clientY };
    };

    const onPointerMove = (ev: PointerEvent) => {
      const now = performance.now();
      if (now - lastHoverCheck < 50) return;
      lastHoverCheck = now;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      const nextHover = (hits[0]?.object.userData.nodeId as InfraNodeId) || null;
      if (nextHover !== hoveredId) {
        hoveredId = nextHover;
        renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
      }
    };

    const onPointerUp = (ev: PointerEvent) => {
      const dist = Math.hypot(ev.clientX - pointerDownPos.x, ev.clientY - pointerDownPos.y);
      if (dist > 6) return;
      updatePointer(ev);
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(hitProxies, false);
      if (hits.length > 0) {
        const nodeId = hits[0].object.userData.nodeId as InfraNodeId;
        if (nodeId) {
          onSelectNodeRef.current(nodeId);
        }
      }
    };

    renderer.domElement.style.cursor = 'grab';
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    // ResizeObserver for crisp layout integrity
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(240, Math.floor(entry.contentRect.width));
        const h = Math.max(260, Math.floor(entry.contentRect.height));
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      }
    });
    ro.observe(container);

    // Animation loop (paced via afterDraw on software WebGL)
    let disposed = false;
    let frameId = 0;
    let explodeCurrent = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const now = performance.now();
      const delta = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += delta;

      // Smooth exponential damping for explode separation
      explodeCurrent = THREE.MathUtils.damp(explodeCurrent, explodeTargetRef.current, 6, delta);
      built.coreLayers.forEach((layer) => {
        layer.obj.position.y = layer.baseY + layer.offsetY * explodeCurrent;
      });

      // Subtle floating hover bob & selection emphasis for orbiting infrastructure nodes
      built.nodes.forEach((nh, i) => {
        const isSelected = nh.info.id === selectedIdRef.current;
        const isHovered = nh.info.id === hoveredId;

        if (i > 0) {
          const bob = Math.sin(elapsed * 1.15 + i * 1.05) * 0.045;
          nh.group.position.set(
            nh.basePos.x + nh.explodeDir.x * explodeCurrent,
            nh.basePos.y + nh.explodeDir.y * explodeCurrent + bob,
            nh.basePos.z + nh.explodeDir.z * explodeCurrent
          );
          nh.hitProxy.position.set(
            nh.group.position.x,
            nh.group.position.y + 0.45,
            nh.group.position.z
          );
        }

        const targetEmissive = isSelected ? 1.25 : isHovered ? 0.9 : 0.42;
        nh.accentMats.forEach((mat) => {
          mat.emissiveIntensity = THREE.MathUtils.damp(
            mat.emissiveIntensity,
            targetEmissive,
            8,
            delta
          );
        });
      });

      // Gentle orbital ring spin
      if (built.orbitRings[1]) {
        built.orbitRings[1].rotation.z = elapsed * 0.14;
      }

      // Data packets gliding along fiber-optic curves via InstancedMesh
      built.packetTracks.forEach((tr, i) => {
        const u = (elapsed * tr.speed + tr.phase) % 1;
        tr.curve.getPointAt(u, _tmpPos);
        _tmpPos.y += explodeCurrent * 0.15;
        _tmpScale.setScalar(0.8 + Math.sin(u * Math.PI) * 0.45);
        _tmpMat4.compose(_tmpPos, _tmpQuat, _tmpScale);
        built.packetMesh.setMatrixAt(i, _tmpMat4);
      });
      built.packetMesh.instanceMatrix.needsUpdate = true;

      // Subtle starfield drift
      built.starMesh.rotation.y = elapsed * 0.015;

      // Smooth damped camera preset transitions
      if (focusGoalRef.current.active) {
        camera.position.x = THREE.MathUtils.damp(
          camera.position.x,
          focusGoalRef.current.cam.x,
          4.5,
          delta
        );
        camera.position.y = THREE.MathUtils.damp(
          camera.position.y,
          focusGoalRef.current.cam.y,
          4.5,
          delta
        );
        camera.position.z = THREE.MathUtils.damp(
          camera.position.z,
          focusGoalRef.current.cam.z,
          4.5,
          delta
        );
        controls.target.x = THREE.MathUtils.damp(
          controls.target.x,
          focusGoalRef.current.target.x,
          4.5,
          delta
        );
        controls.target.y = THREE.MathUtils.damp(
          controls.target.y,
          focusGoalRef.current.target.y,
          4.5,
          delta
        );
        controls.target.z = THREE.MathUtils.damp(
          controls.target.z,
          focusGoalRef.current.target.z,
          4.5,
          delta
        );
        if (
          camera.position.distanceTo(focusGoalRef.current.cam) < 0.04 &&
          controls.target.distanceTo(focusGoalRef.current.target) < 0.04
        ) {
          focusGoalRef.current.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (isSoftwareGl) {
      frameId = window.setTimeout(tick, 16);
    } else {
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      ro.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.dispose();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onRestored);
      built.disposables.geometries.forEach((g) => g.dispose());
      built.disposables.materials.forEach((m) => m.dispose());
      built.disposables.textures.forEach((t) => t.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const activeInfo = INFRA_NODES.find((n) => n.id === selectedNodeId) ?? INFRA_NODES[0];

  const handleResetView = () => {
    setExplode(0);
    onSelectNode('core');
    focusGoalRef.current.cam.copy(_defaultCamPos);
    focusGoalRef.current.target.copy(_defaultTarget);
    focusGoalRef.current.active = true;
  };

  return (
    <div className="relative w-full h-full min-h-[420px] lg:min-h-[560px] rounded-xl overflow-hidden border border-slate-800 bg-[#070b14]">
      {/* Isolated WebGL canvas mount container */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Graceful fallback if WebGL context cannot initialize */}
      {contextLost && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#070b14] p-8 text-center">
          <p className="text-sm font-semibold text-slate-200 mb-1">
            Interactive 3D topology unavailable
          </p>
          <p className="text-xs text-slate-400 max-w-xs">
            Your browser suspended WebGL rendering. Select any infrastructure layer below to inspect the stack.
          </p>
        </div>
      )}

      {/* Minimal top-left active node readout (solid rgba surface, no backdrop-filter over WebGL) */}
      <div
        className="pointer-events-none absolute top-4 left-4 right-4 sm:right-auto sm:max-w-[300px] rounded-lg border border-slate-700/70 px-3.5 py-2.5"
        style={{ backgroundColor: 'rgba(10, 15, 28, 0.9)' }}
      >
        <div className="flex items-center justify-between gap-3">
          <span className="text-[12.5px] font-semibold text-slate-100">
            {activeInfo.title[language]}
          </span>
          <span
            className="w-2.5 h-2.5 rounded-[2px] shrink-0"
            style={{ backgroundColor: activeInfo.color }}
            aria-hidden="true"
          />
        </div>
        <p className="mt-1 text-[11.5px] leading-snug text-slate-300">
          {activeInfo.role[language]}
        </p>
        <p className="mt-1.5 text-[10.5px] font-mono text-slate-400">
          {activeInfo.tools}
        </p>
      </div>

      {/* Collapsible bottom-center control dock */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-[680px] flex flex-col items-center z-10">
        <button
          type="button"
          onClick={() => setControlsOpen((o) => !o)}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-t-md border border-b-0 border-slate-700/80 text-[11px] font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
          style={{ backgroundColor: 'rgba(10, 15, 28, 0.92)' }}
        >
          {controlsOpen ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          {controlsOpen
            ? language === 'fr'
              ? 'Masquer les contrôles'
              : 'Hide controls'
            : language === 'fr'
              ? 'Afficher les contrôles'
              : 'Show controls'}
        </button>

        {controlsOpen && (
          <div
            className="w-full rounded-lg rounded-tl-lg border border-slate-700/80 p-2.5 flex flex-col gap-2"
            style={{ backgroundColor: 'rgba(10, 15, 28, 0.94)' }}
          >
            {/* Node focus selector buttons */}
            <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
              {INFRA_NODES.map((node) => {
                const active = node.id === selectedNodeId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelectNode(node.id)}
                    className={`flex-1 min-w-[60px] px-2 py-1.5 rounded text-[11.5px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {node.shortLabel}
                  </button>
                );
              })}
            </div>

            {/* Explode slider & reset camera */}
            <div className="flex items-center justify-between gap-3 pt-1.5 border-t border-slate-800">
              <label className="flex items-center gap-2.5 flex-1 min-w-0">
                <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap shrink-0">
                  {language === 'fr' ? 'Vue éclatée' : 'Explode'}
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={explode}
                  onChange={(e) => setExplode(parseFloat(e.target.value))}
                  aria-label="Explode infrastructure layers"
                  className="w-full accent-blue-500 cursor-pointer"
                />
                <span className="text-[11px] font-mono tabular-nums text-slate-300 w-9 text-right shrink-0">
                  {Math.round(explode * 100)}%
                </span>
              </label>

              <button
                type="button"
                onClick={handleResetView}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-slate-700 text-[11px] font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                {language === 'fr' ? 'Réinitialiser' : 'Reset'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
