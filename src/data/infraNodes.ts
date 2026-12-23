import { CVLanguage } from '../types/cv';

export type InfraNodeId =
  | 'core'
  | 'aws'
  | 'docker'
  | 'kubernetes'
  | 'terraform'
  | 'cicd'
  | 'linux';

export interface InfraNodeInfo {
  id: InfraNodeId;
  shortLabel: string;
  color: string;
  title: Record<CVLanguage, string>;
  role: Record<CVLanguage, string>;
  tools: string;
  usedIn: Record<CVLanguage, string>;
  skillCategoryId: string;
  cameraPos: [number, number, number];
  orbitRadius: number;
  orbitAngle: number;
  elevation: number;
}

export const INFRA_NODES: InfraNodeInfo[] = [
  {
    id: 'core',
    shortLabel: 'Core',
    color: '#3b82f6',
    title: {
      en: 'Cloud Compute Core',
      fr: 'Cœur Cloud Compute',
    },
    role: {
      en: 'Multi-tenant SaaS architectures, RESTful APIs, and distributed cloud services.',
      fr: 'Architectures SaaS multi-tenant, APIs RESTful et services cloud distribués.',
    },
    tools: 'Python · FastAPI · Django REST · Node.js · PostgreSQL · Redis',
    usedIn: {
      en: 'LiveFlow · SkyManage · TeamDev TMS',
      fr: 'LiveFlow · SkyManage · TeamDev TMS',
    },
    skillCategoryId: 'sk-cloud',
    cameraPos: [6.8, 4.4, 7.6],
    orbitRadius: 0,
    orbitAngle: 0,
    elevation: 0,
  },
  {
    id: 'aws',
    shortLabel: 'AWS',
    color: '#f59e0b',
    title: {
      en: 'AWS Serverless & Storage',
      fr: 'AWS Serverless & Stockage',
    },
    role: {
      en: 'Serverless compute, managed API routing, and object storage integration.',
      fr: 'Calcul serverless, routage API managé et intégration de stockage objet.',
    },
    tools: 'AWS Lambda · Amazon API Gateway · Amazon S3 · MongoDB Atlas · Firebase',
    usedIn: {
      en: 'SkyManage · LiveFlow · TeamDev Deployment Plan',
      fr: 'SkyManage · LiveFlow · Plan Déploiement TeamDev',
    },
    skillCategoryId: 'sk-cloud',
    cameraPos: [4.6, 2.7, 5.2],
    orbitRadius: 3.15,
    orbitAngle: 0.35,
    elevation: 1.05,
  },
  {
    id: 'docker',
    shortLabel: 'Docker',
    color: '#38bdf8',
    title: {
      en: 'Containerization',
      fr: 'Conteneurisation',
    },
    role: {
      en: 'Reproducible multi-service application packaging for dev, test, and cloud runs.',
      fr: 'Empaquetage multi-services reproductible pour dev, test et déploiement cloud.',
    },
    tools: 'Docker · Docker Compose · Multi-Service Stacks',
    usedIn: {
      en: 'TeamDev TMS · LiveFlow · SkyManage',
      fr: 'TeamDev TMS · LiveFlow · SkyManage',
    },
    skillCategoryId: 'sk-devops',
    cameraPos: [-3.2, 2.4, 5.6],
    orbitRadius: 3.15,
    orbitAngle: 1.4,
    elevation: 0.72,
  },
  {
    id: 'kubernetes',
    shortLabel: 'K8s',
    color: '#60a5fa',
    title: {
      en: 'Kubernetes Orchestration',
      fr: 'Orchestration Kubernetes',
    },
    role: {
      en: 'Container orchestration fundamentals for resilient, scalable cloud workloads.',
      fr: "Fondamentaux d'orchestration de conteneurs pour charges cloud résilientes et scalables.",
    },
    tools: 'Kubernetes · Container Scheduling · Scaling',
    usedIn: {
      en: 'Cloud & DevOps Stack · EPI SUP Specialization',
      fr: 'Stack Cloud & DevOps · Spécialité EPI SUP',
    },
    skillCategoryId: 'sk-devops',
    cameraPos: [-5.8, 3.0, 2.2],
    orbitRadius: 3.15,
    orbitAngle: 2.45,
    elevation: 1.25,
  },
  {
    id: 'terraform',
    shortLabel: 'Terraform',
    color: '#818cf8',
    title: {
      en: 'Infrastructure as Code',
      fr: 'Infrastructure as Code',
    },
    role: {
      en: 'Declarative provisioning of cloud environments with repeatable state automation.',
      fr: "Provisionnement déclaratif d'environnements cloud avec automatisation reproductible.",
    },
    tools: 'Terraform · Declarative Cloud Provisioning · IaC',
    usedIn: {
      en: 'LiveFlow Infrastructure · Cloud Automation',
      fr: 'Infrastructure LiveFlow · Automatisation Cloud',
    },
    skillCategoryId: 'sk-devops',
    cameraPos: [-4.6, 2.5, -4.6],
    orbitRadius: 3.15,
    orbitAngle: 3.5,
    elevation: 0.85,
  },
  {
    id: 'cicd',
    shortLabel: 'CI/CD',
    color: '#10b981',
    title: {
      en: 'CI/CD Pipelines',
      fr: 'Pipelines CI/CD',
    },
    role: {
      en: 'Automated build, test verification (599 passing tests), and deployment pipelines.',
      fr: 'Automatisation build, validation par tests (599 tests réussis) et déploiement continu.',
    },
    tools: 'GitHub Actions · Jenkins · Git · GitLab · Automated Testing',
    usedIn: {
      en: 'LiveFlow (559 + 40 tests) · SkyManage · TeamDev',
      fr: 'LiveFlow (559 + 40 tests) · SkyManage · TeamDev',
    },
    skillCategoryId: 'sk-devops',
    cameraPos: [1.8, 2.7, -5.8],
    orbitRadius: 3.15,
    orbitAngle: 4.55,
    elevation: 1.15,
  },
  {
    id: 'linux',
    shortLabel: 'Linux',
    color: '#cbd5e1',
    title: {
      en: 'Systems & Networking',
      fr: 'Systèmes & Réseaux',
    },
    role: {
      en: 'Linux/Windows server administration, directory services, and core network protocols.',
      fr: 'Administration serveurs Linux/Windows, annuaires et protocoles réseau fondamentaux.',
    },
    tools: 'Linux · Ubuntu · Windows Server · Active Directory · DNS · DHCP · SSH',
    usedIn: {
      en: 'EPI SUP Cloud & Networks · Infrastructure Admin',
      fr: 'EPI SUP Cloud & Réseaux · Admin Infrastructure',
    },
    skillCategoryId: 'sk-os',
    cameraPos: [5.6, 2.6, -2.5],
    orbitRadius: 3.15,
    orbitAngle: 5.55,
    elevation: 0.78,
  },
];
