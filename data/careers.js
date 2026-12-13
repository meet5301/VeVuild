export const CAREERS_HERO = {
  kicker: "Careers",
  title: "Build intelligent systems alongside ambitious engineers.",
  lead:
    "We offer both full-time engineering roles and hands-on internships for builders who care about clean architecture and real-world software.",
};

export const CAREERS_TRACKS = {
  kicker: "Tracks",
  title: "Two ways to join VeVuild.",
  items: [
    {
      kicker: "Full-Time Opportunities",
      title: "Core engineering and product roles.",
      description:
        "For experienced engineers, AI practitioners, and system builders ready to own architecture, production software delivery, and client-facing technical execution.",
    },
    {
      kicker: "Internship Opportunities",
      title: "Structured mentorship on live builds.",
      description:
        "For final-year students and early-career builders eager to ship production code, explore AI automation workflows, and learn enterprise engineering habits.",
    },
  ],
};

export const CAREER_ROLES = [
  {
    id: "ai-ml-engineer",
    type: "Full-Time",
    department: "AI & Engineering",
    title: "[PLACEHOLDER: Full-Time Role — AI & Machine Learning Engineer]",
    location: "[PLACEHOLDER: Remote / Hybrid Location]",
    summary:
      "Design, evaluate, and ship applied machine learning systems and production inference pipelines.",
    responsibilities: [
      "Build and evaluate LLM, retrieval, and predictive ML workflows for enterprise deployments.",
      "Collaborate with software architects to enforce latency, privacy, and reliability targets.",
      "Maintain automated evaluation harnesses and model monitoring.",
    ],
    requirements: [
      "[PLACEHOLDER: confirmed experience level & core Python / ML stack requirements]",
      "Strong foundation in software engineering, data pipelines, and API integration.",
      "Clear technical communication across engineering and stakeholder teams.",
    ],
  },
  {
    id: "fullstack-software-engineer",
    type: "Full-Time",
    department: "Core Software",
    title: "[PLACEHOLDER: Full-Time Role — Full-Stack Software Engineer]",
    location: "[PLACEHOLDER: Remote / Hybrid Location]",
    summary:
      "Architect scalable web platforms, backend services, and enterprise system integrations.",
    responsibilities: [
      "Deliver modular backend APIs, clean data models, and accessible user interfaces.",
      "Integrate third-party enterprise tools and cloud infrastructure cleanly.",
      "Contribute to code reviews, automated testing, and deployment reliability.",
    ],
    requirements: [
      "[PLACEHOLDER: confirmed experience level & primary backend/frontend stack]",
      "Experience designing relational databases, REST/GraphQL APIs, and cloud deployments.",
      "Commitment to maintainable, well-documented engineering.",
    ],
  },
  {
    id: "automation-cloud-engineer",
    type: "Full-Time",
    department: "Automation & Cloud",
    title: "[PLACEHOLDER: Full-Time Role — AI Automation & Cloud Engineer]",
    location: "[PLACEHOLDER: Remote / Hybrid Location]",
    summary:
      "Automate business operations and manage resilient cloud infrastructure for global clients.",
    responsibilities: [
      "Build deterministic workflow automations connecting enterprise systems and AI services.",
      "Provision reproducible cloud environments using infrastructure-as-code.",
      "Implement observability, alerting, and security best practices.",
    ],
    requirements: [
      "[PLACEHOLDER: confirmed cloud provider & automation tooling requirements]",
      "Strong grasp of networking, IAM, containers, and CI/CD pipelines.",
      "Analytical approach to debugging distributed systems.",
    ],
  },
  {
    id: "software-engineering-intern",
    type: "Internship",
    department: "Engineering",
    title: "[PLACEHOLDER: Internship — Software & AI Engineering Intern]",
    location: "[PLACEHOLDER: Remote / Hybrid Location]",
    summary:
      "Work alongside senior engineers on live software modules, automation prototypes, and testing.",
    responsibilities: [
      "Contribute to production web/mobile features, API connectors, and test suites.",
      "Assist with applied AI workflow experimentation and documentation.",
      "Participate in architecture reviews and weekly engineering sprints.",
    ],
    requirements: [
      "[PLACEHOLDER: confirmed internship duration, stipend, and eligibility criteria]",
      "Solid fundamentals in programming, web technologies, or machine learning.",
      "Curiosity, ownership, and willingness to learn production standards.",
    ],
  },
];

export const CAREERS_OPENINGS = {
  kicker: "Open Roles",
  title: "Current opportunities.",
  filters: [
    { value: "All", label: "All Roles" },
    { value: "Full-Time", label: "Full-Time" },
    { value: "Internship", label: "Internship" },
  ],
  placeholderNote:
    "[PLACEHOLDER: Job titles, locations, and specific stack requirements in site.js (CAREER_ROLES) to be finalized by the Founder.]",
};

export const CAREERS_PROCESS = {
  kicker: "Application Process",
  title: "Four clear steps from application to offer.",
  steps: [
    {
      num: "STEP 01",
      title: "Application Review",
      description:
        "Submit your CV or portfolio link below. Every submission is reviewed directly by our engineering team.",
    },
    {
      num: "STEP 02",
      title: "Introductory Call",
      description:
        "A focused conversation about your past work, engineering interests, and how you approach technical problems.",
    },
    {
      num: "STEP 03",
      title: "Practical Assessment",
      description:
        "A realistic architecture discussion or scoped coding exercise aligned with the day-to-day role.",
    },
    {
      num: "STEP 04",
      title: "Final Discussion & Offer",
      description:
        "Meet leadership, align on expectations, and receive a clear, transparent offer to join VeVuild.",
    },
  ],
};
