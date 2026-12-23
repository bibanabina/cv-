import { CVData, CVLanguage, CVSettings } from '../types/cv';

export const DEFAULT_SETTINGS: CVSettings = {
  language: 'en',
  font: 'calibri',
  fontSize: 10,
  pageSize: 'a4',
  marginPreset: 'standard',
  highlightKeywords: false,
};

export const DEFAULT_CV_EN: CVData = {
  contact: {
    fullName: 'HADIL CHAMKHA',
    headline: 'FINAL-YEAR COMPUTER ENGINEERING STUDENT | CLOUD ENGINEERING & DEVOPS',
    location: 'Sousse, Tunisia',
    phone: '+216 53 169 471',
    email: 'hadylchamkha@gmail.com',
    linkedin: 'https://linkedin.com/in/hadil-chamkha-a583582a3',
  },
  summary: [
    'Final-year Computer Engineering student specializing in Cloud Computing and Networks at EPI SUP, with practical experience in Full-Stack Development, cloud-based application development, containerization, and DevOps practices.',
    'Experienced in developing SaaS platforms, RESTful APIs, and cloud-integrated applications using AWS services, Docker, Terraform, and CI/CD technologies. Knowledge of Linux system administration, networking fundamentals, infrastructure automation, and cloud application architectures.',
    'Interested in Cloud Engineering, AWS Infrastructure, DevOps, and Cloud Automation. Seeking a Final-Year Graduation Internship (PFE) to contribute to the design, implementation, deployment, and optimization of modern cloud infrastructures.',
  ],
  education: [
    {
      id: 'edu-epi',
      institution: 'EPI SUP – Higher School of Engineering and Technology',
      degree: 'National Engineering Degree in Computer Science – Cloud Computing and Networks',
      dateRange: '2024 – Present',
      location: 'Sousse, Tunisia',
    },
    {
      id: 'edu-iset',
      institution: 'Higher Institute of Technological Studies of Kébili (ISET Kébili)',
      degree: "Bachelor's Degree in Information Technology – Software Systems Development",
      dateRange: '2022 – 2024',
      location: 'Kébili, Tunisia',
    },
  ],
  experience: [
    {
      id: 'exp-teamdev',
      role: 'AI Engineering Intern',
      company: 'TeamDev',
      dateRange: 'July 2026 – September 2026',
      location: 'Sousse, Tunisia',
      projectLabel: 'AI Agent for Transport Management System (TMS) Optimization',
      bullets: [
        'Designed a decision-making engine to optimize transportation plans according to business constraints, including truck capacity, availability, delivery dates, product priorities, and destinations.',
        'Developed RESTful APIs using Python and FastAPI to orchestrate the optimization engine.',
        'Built an Angular dashboard for AI decision visualization, KPI monitoring, and GPS tracking.',
        'Implemented an explainability mechanism to justify AI decisions and identify rejection causes.',
        'Containerized application services using Docker and Docker Compose.',
        'Prepared a cloud deployment architecture and CI/CD pipeline, with AWS considered for the deployment phase.',
        'Explored the integration of Large Language Models (LLMs) and Retrieval-Augmented Generation (RAG) for intelligent logistics assistance.',
      ],
      technologies: 'Python, FastAPI, Angular, Docker, Docker Compose, REST APIs, Git, CI/CD, Leaflet, OpenStreetMap',
    },
    {
      id: 'exp-3s',
      role: 'Full-Stack Web Developer',
      company: '3S Software & Security Solutions',
      dateRange: 'January 2023 – March 2023',
      location: 'Gafsa, Tunisia',
      projectLabel: 'Web-Based CV Management Application',
      bullets: [
        'Developed a web application for creating, editing, and managing professional CVs.',
        'Implemented CRUD operations for data management.',
        'Developed dynamic user interfaces using React.js.',
        'Built backend services using Node.js and Express.js.',
        'Integrated MongoDB for application data storage.',
      ],
      technologies: 'React.js, Node.js, Express.js, MongoDB, JavaScript',
    },
    {
      id: 'exp-webexia',
      role: 'User Interface Developer',
      company: 'Webexia',
      dateRange: 'January 2022 – March 2022',
      location: 'Gafsa, Tunisia',
      bullets: [
        'Participated in IT maintenance and user interface improvement activities.',
        'Developed and improved web interfaces using HTML, CSS, and JavaScript.',
        'Collaborated with a multidisciplinary development team.',
        'Applied Agile Scrum practices to organize tasks and monitor project progress.',
      ],
      technologies: 'HTML5, CSS3, JavaScript, Scrum',
    },
  ],
  projects: [
    {
      id: 'proj-liveflow',
      name: 'LiveFlow',
      subtitle: 'Multi-Tenant Omnichannel SaaS Management Platform',
      dateRange: '2026 – Present',
      bullets: [
        'Designed and developed a multi-tenant SaaS platform for sales, inventory, purchasing, customer relationship, and financial management.',
        'Developed secure REST APIs using Django REST Framework.',
        'Implemented tenant-based data isolation and integrated PostgreSQL and Redis.',
        'Developed responsive web and mobile interfaces using Flutter.',
        'Integrated multilingual comment classification and automated order detection, stock reservation, and delivery tracking.',
        'Achieved 559 successful backend tests and 40 successful Flutter tests.',
        'Worked with cloud and infrastructure technologies including Docker, AWS, Terraform, and GitHub Actions.',
      ],
      technologies: 'Python, Django REST Framework, Flutter, Dart, PostgreSQL, Redis, Docker, AWS, Terraform, GitHub Actions',
    },
    {
      id: 'proj-skymanage',
      name: 'SkyManage',
      subtitle: 'Cloud-Based Project Management Platform',
      dateRange: '2025 – 2026',
      bullets: [
        'Designed and developed a collaborative web platform for managing projects, tasks, team members, and notifications.',
        'Integrated cloud services for authentication, file storage, and data management.',
        'Integrated AWS Lambda, Amazon API Gateway, and Amazon S3 into the application architecture.',
        'Implemented a DevOps environment using Docker and CI/CD.',
        'Deployed the frontend application on Netlify.',
        'Integrated Firebase Authentication and MongoDB Atlas.',
      ],
      technologies: 'React.js, Node.js, Express.js, AWS Lambda, Amazon API Gateway, Amazon S3, Firebase Authentication, MongoDB Atlas, Docker, CI/CD, Netlify',
    },
    {
      id: 'proj-medinova',
      name: 'Medinova',
      subtitle: 'Medical Services Platform',
      dateRange: '2024',
      bullets: [
        'Developed a web platform connecting patients, doctors, medical institutions, and administrators.',
        'Implemented user management, appointment scheduling, electronic medical records, and communication features.',
      ],
      technologies: 'Spring Boot, Angular, MySQL, Swagger, XAMPP, StarUML',
    },
    {
      id: 'proj-ecommerce',
      name: 'Traditional Products E-Commerce Platform',
      subtitle: '',
      dateRange: '2022',
      bullets: [
        'Developed an e-commerce platform supporting the sale of traditional products manufactured by women in rural communities.',
        'Designed and implemented RESTful APIs for business operations and data management.',
        'Integrated MongoDB for application data storage.',
      ],
      technologies: 'Node.js, Express.js, MongoDB, REST APIs',
    },
  ],
  skills: [
    {
      id: 'sk-cloud',
      category: 'Cloud Computing and AWS',
      items: 'AWS Lambda, Amazon API Gateway, Amazon S3, Firebase, Netlify, MongoDB Atlas',
    },
    {
      id: 'sk-devops',
      category: 'DevOps and Infrastructure Automation',
      items: 'Docker, Docker Compose, Kubernetes, Jenkins, Terraform, CI/CD, GitHub Actions',
    },
    {
      id: 'sk-os',
      category: 'Operating Systems and System Administration',
      items: 'Linux, Ubuntu, Windows Server, Active Directory, DNS, DHCP, SSH, user and permission management',
    },
    {
      id: 'sk-net',
      category: 'Networking',
      items: 'Network fundamentals, DNS, DHCP, SSH, network services administration',
    },
    {
      id: 'sk-lang',
      category: 'Programming Languages',
      items: 'Python, JavaScript, Java, Dart',
    },
    {
      id: 'sk-web',
      category: 'Web Development',
      items: 'React.js, Angular, Node.js, Express.js, Spring Boot, HTML5, CSS3',
    },
    {
      id: 'sk-db',
      category: 'Databases',
      items: 'PostgreSQL, MongoDB, MySQL, Redis, SQL, NoSQL',
    },
    {
      id: 'sk-tools',
      category: 'Tools and Methodologies',
      items: 'Git, GitHub, GitLab, Swagger, Visual Studio Code, StarUML, UML, Agile Scrum',
    },
  ],
  languages: [
    { id: 'lang-ar', name: 'Arabic', level: 'Native' },
    { id: 'lang-fr', name: 'French', level: 'Intermediate' },
    { id: 'lang-en', name: 'English', level: 'Intermediate' },
  ],
};

export const DEFAULT_CV_FR: CVData = {
  contact: {
    fullName: 'HADIL CHAMKHA',
    headline: 'ÉTUDIANTE EN DERNIÈRE ANNÉE INGÉNIERIE INFORMATIQUE | CLOUD ENGINEERING & DEVOPS',
    location: 'Sousse, Tunisie',
    phone: '+216 53 169 471',
    email: 'hadylchamkha@gmail.com',
    linkedin: 'https://linkedin.com/in/hadil-chamkha-a583582a3',
  },
  summary: [
    "Étudiante en dernière année de cycle ingénieur en informatique, spécialité Cloud Computing et Réseaux à EPI SUP, avec une expérience pratique en développement Full-Stack, conception d'applications cloud, conteneurisation et pratiques DevOps.",
    "Expérimentée dans le développement de plateformes SaaS, d'APIs RESTful et d'applications intégrées au Cloud avec AWS, Docker, Terraform et des pipelines CI/CD. Solides bases en administration système Linux, réseaux, automatisation d'infrastructure et architectures cloud.",
    "Passionnée par le Cloud Engineering, l'infrastructure AWS, le DevOps et l'automatisation Cloud. À la recherche d'un stage de fin d'études (PFE) pour contribuer à la conception, la mise en œuvre, le déploiement et l'optimisation d'infrastructures cloud modernes.",
  ],
  education: [
    {
      id: 'edu-epi',
      institution: "EPI SUP – École Supérieure d'Ingénierie et de Technologie",
      degree: "Diplôme National d'Ingénieur en Informatique – Cloud Computing et Réseaux",
      dateRange: '2024 – Présent',
      location: 'Sousse, Tunisie',
    },
    {
      id: 'edu-iset',
      institution: 'Institut Supérieur des Études Technologiques de Kébili (ISET Kébili)',
      degree: "Licence en Technologies de l'Information – Développement des Systèmes d'Information",
      dateRange: '2022 – 2024',
      location: 'Kébili, Tunisie',
    },
  ],
  experience: [
    {
      id: 'exp-teamdev',
      role: 'Stagiaire Ingénieure IA',
      company: 'TeamDev',
      dateRange: 'Juillet 2026 – Septembre 2026',
      location: 'Sousse, Tunisie',
      projectLabel: "Agent IA pour l'optimisation d'un système de gestion des transports (TMS)",
      bullets: [
        "Conception d'un moteur de décision pour optimiser les plans de transport selon les contraintes métier (capacité des camions, disponibilité, dates de livraison, priorités produits et destinations).",
        "Développement d'APIs RESTful avec Python et FastAPI pour orchestrer le moteur d'optimisation.",
        "Réalisation d'un tableau de bord Angular pour la visualisation des décisions IA, le suivi des KPI et la géolocalisation GPS.",
        "Implémentation d'un mécanisme d'explicabilité pour justifier les décisions IA et identifier les causes de rejet.",
        'Conteneurisation des services applicatifs avec Docker et Docker Compose.',
        "Préparation d'une architecture de déploiement Cloud et d'un pipeline CI/CD, avec AWS envisagé pour la phase de déploiement.",
        "Exploration de l'intégration de modèles de langage (LLM) et du RAG pour l'assistance logistique intelligente.",
      ],
      technologies: 'Python, FastAPI, Angular, Docker, Docker Compose, APIs REST, Git, CI/CD, Leaflet, OpenStreetMap',
    },
    {
      id: 'exp-3s',
      role: 'Développeuse Web Full-Stack',
      company: '3S Software & Security Solutions',
      dateRange: 'Janvier 2023 – Mars 2023',
      location: 'Gafsa, Tunisie',
      projectLabel: 'Application Web de Gestion de CV',
      bullets: [
        "Développement d'une application web de création, édition et gestion de CV professionnels.",
        'Implémentation des opérations CRUD pour la gestion des données.',
        "Conception d'interfaces utilisateur dynamiques avec React.js.",
        'Développement des services backend avec Node.js et Express.js.',
        'Intégration de MongoDB pour le stockage des données applicatives.',
      ],
      technologies: 'React.js, Node.js, Express.js, MongoDB, JavaScript',
    },
    {
      id: 'exp-webexia',
      role: 'Développeuse Interface Utilisateur',
      company: 'Webexia',
      dateRange: 'Janvier 2022 – Mars 2022',
      location: 'Gafsa, Tunisie',
      bullets: [
        "Participation aux activités de maintenance informatique et d'amélioration des interfaces utilisateur.",
        "Développement et optimisation d'interfaces web avec HTML, CSS et JavaScript.",
        'Collaboration au sein d’une équipe de développement pluridisciplinaire.',
        'Application des pratiques Agile Scrum pour organiser les tâches et suivre l’avancement des projets.',
      ],
      technologies: 'HTML5, CSS3, JavaScript, Scrum',
    },
  ],
  projects: [
    {
      id: 'proj-liveflow',
      name: 'LiveFlow',
      subtitle: 'Plateforme SaaS Omnicanale Multi-Tenant de Gestion',
      dateRange: '2026 – Présent',
      bullets: [
        "Conception et développement d'une plateforme SaaS multi-tenant pour la gestion des ventes, des stocks, des achats, de la relation client et de la finance.",
        "Développement d'APIs REST sécurisées avec Django REST Framework.",
        "Mise en place de l'isolation des données par tenant et intégration de PostgreSQL et Redis.",
        "Développement d'interfaces web et mobiles responsives avec Flutter.",
        'Intégration de la classification multilingue de commentaires, détection automatisée de commandes, réservation de stock et suivi de livraison.',
        'Validation avec 559 tests backend réussis et 40 tests Flutter réussis.',
        'Utilisation de technologies Cloud et infrastructure : Docker, AWS, Terraform et GitHub Actions.',
      ],
      technologies: 'Python, Django REST Framework, Flutter, Dart, PostgreSQL, Redis, Docker, AWS, Terraform, GitHub Actions',
    },
    {
      id: 'proj-skymanage',
      name: 'SkyManage',
      subtitle: 'Plateforme Cloud de Gestion de Projets',
      dateRange: '2025 – 2026',
      bullets: [
        "Conception et développement d'une plateforme web collaborative pour gérer les projets, tâches, membres et notifications.",
        "Intégration de services Cloud pour l'authentification, le stockage de fichiers et la gestion des données.",
        "Intégration d'AWS Lambda, Amazon API Gateway et Amazon S3 dans l'architecture applicative.",
        "Mise en place d'un environnement DevOps avec Docker et CI/CD.",
        'Déploiement de l’application frontend sur Netlify.',
        'Intégration de Firebase Authentication et MongoDB Atlas.',
      ],
      technologies: 'React.js, Node.js, Express.js, AWS Lambda, Amazon API Gateway, Amazon S3, Firebase Authentication, MongoDB Atlas, Docker, CI/CD, Netlify',
    },
    {
      id: 'proj-medinova',
      name: 'Medinova',
      subtitle: 'Plateforme de Services Médicaux',
      dateRange: '2024',
      bullets: [
        "Développement d'une plateforme web reliant patients, médecins, établissements médicaux et administrateurs.",
        'Implémentation de la gestion des utilisateurs, prise de rendez-vous, dossiers médicaux électroniques et messagerie.',
      ],
      technologies: 'Spring Boot, Angular, MySQL, Swagger, XAMPP, StarUML',
    },
    {
      id: 'proj-ecommerce',
      name: 'Plateforme E-Commerce de Produits Traditionnels',
      subtitle: '',
      dateRange: '2022',
      bullets: [
        "Développement d'une plateforme e-commerce soutenant la vente de produits artisanaux fabriqués par des femmes en milieu rural.",
        "Conception et implémentation d'APIs RESTful pour les opérations métier et la gestion des données.",
        'Intégration de MongoDB pour le stockage des données applicatives.',
      ],
      technologies: 'Node.js, Express.js, MongoDB, APIs REST',
    },
  ],
  skills: [
    {
      id: 'sk-cloud',
      category: 'Cloud Computing et AWS',
      items: 'AWS Lambda, Amazon API Gateway, Amazon S3, Firebase, Netlify, MongoDB Atlas',
    },
    {
      id: 'sk-devops',
      category: "DevOps et Automatisation d'Infrastructure",
      items: 'Docker, Docker Compose, Kubernetes, Jenkins, Terraform, CI/CD, GitHub Actions',
    },
    {
      id: 'sk-os',
      category: "Systèmes d'Exploitation et Administration Système",
      items: 'Linux, Ubuntu, Windows Server, Active Directory, DNS, DHCP, SSH, gestion des utilisateurs et des droits',
    },
    {
      id: 'sk-net',
      category: 'Réseaux',
      items: 'Fondamentaux réseau, DNS, DHCP, SSH, administration des services réseau',
    },
    {
      id: 'sk-lang',
      category: 'Langages de Programmation',
      items: 'Python, JavaScript, Java, Dart',
    },
    {
      id: 'sk-web',
      category: 'Développement Web',
      items: 'React.js, Angular, Node.js, Express.js, Spring Boot, HTML5, CSS3',
    },
    {
      id: 'sk-db',
      category: 'Bases de Données',
      items: 'PostgreSQL, MongoDB, MySQL, Redis, SQL, NoSQL',
    },
    {
      id: 'sk-tools',
      category: 'Outils et Méthodologies',
      items: 'Git, GitHub, GitLab, Swagger, Visual Studio Code, StarUML, UML, Agile Scrum',
    },
  ],
  languages: [
    { id: 'lang-ar', name: 'Arabe', level: 'Langue maternelle' },
    { id: 'lang-fr', name: 'Français', level: 'Intermédiaire' },
    { id: 'lang-en', name: 'Anglais', level: 'Intermédiaire' },
  ],
};

export function getDefaultCV(language: CVLanguage): CVData {
  return structuredClone(language === 'fr' ? DEFAULT_CV_FR : DEFAULT_CV_EN);
}
