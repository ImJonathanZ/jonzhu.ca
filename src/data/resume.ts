/* Text version of the resume shown on /resume.html. The PDF lives in public/resume.pdf. */
export interface ResumeEntry {
  title: string;
  meta: string;
  points?: string[];
}

export const summary =
  "Data analyst and software developer finishing an MEng in Electrical and Computer Engineering at the University of Waterloo. Looking for data and software roles.";

export const experience: ResumeEntry[] = [
  {
    title: "Data Analyst (Co-op), City of Toronto",
    meta: "May 2026 to Sep 2026",
    points: [
      "Built Python and pandas scripts to process large scale Geotab telematics data (GPS and sensor readings) from the City's ferry fleet, computing on time performance, uptime and downtime, and wait time KPIs.",
      "Developed Power BI dashboards that translate raw telematics output into operational KPIs for ferry service performance and reliability.",
      "Standardized KPI calculations across multi month datasets into repeatable, script driven reporting workflows, replacing manual analysis."
    ]
  },
  {
    title: "Undergraduate Teaching Assistant, Computer Science, Ontario Tech University",
    meta: "Sep 2022 to Apr 2023",
    points: [
      "Led weekly Python and C++ lab sessions for 90+ students covering data structures, algorithms, OOP and memory management.",
      "Reviewed student code and gave written feedback on correctness, code quality and design."
    ]
  },
  {
    title: "Methods and Tools Support Analyst (Co-op), Safran Landing Systems",
    meta: "Jan 2022 to Aug 2022",
    points: [
      "Architected 10+ interactive dashboards in Osmos ERP tracking budget, resources and milestones across 200+ aerospace projects for 8 teams.",
      "Engineered data extraction queries in a proprietary tree structured database language, reducing manual reporting time by 60%.",
      "Automated Excel reporting pipelines with Python and VBA macros for engineering teams across time zones."
    ]
  },
  {
    title: "Junior Technical Analyst (Co-op), Ontario Ministry of Transportation",
    meta: "Sep 2021 to Dec 2021",
    points: [
      "Performed AODA accessibility testing with AXE, WAVE and NVDA, identifying 80+ violations.",
      "Executed acceptance and regression testing on Ontario Immigrant Nominee Program modules, documenting defects in Azure DevOps within Agile sprints."
    ]
  }
];

export const resumeProjects: ResumeEntry[] = [
  {
    title: "Coordinated Ratings Audit",
    meta: "Python, PyTorch",
    points: [
      "Measured how many coordinated accounts it takes to push an item into users' top 10 recommendations on MovieLens 1M (matrix factorization and SASRec), tested a low activity filter defense, and replicated on an anime ratings dataset."
    ]
  },
  {
    title: "Quantum ML for MLB Playoff Prediction",
    meta: "Python, Qiskit, scikit-learn",
    points: [
      "Built a pipeline over 2,400+ MLB games with rolling features to avoid look ahead bias, then benchmarked 48 variational quantum circuits and quantum SVMs against classical models on 47 playoff games (classical SVM 68.1%, best quantum circuit 66.0%)."
    ]
  },
  {
    title: "Orizuru, Full Stack Q&A Platform",
    meta: "SvelteKit, TypeScript, PostgreSQL, Docker, Playwright",
    points: [
      "Implemented RFC 6238 TOTP two factor authentication with QR provisioning, server side API validation, Drizzle migrations in Dockerized PostgreSQL, and Playwright end to end tests."
    ]
  },
  {
    title: "ZhuBot, Discord Bot",
    meta: "Node.js, discord.js, Spotify API",
    points: ["Moderation commands, reaction based voting on Spotify links, and a restaurant search backed by Google Places and SQLite."]
  }
];

export const education: ResumeEntry[] = [
  { title: "Master of Engineering, Electrical and Computer Engineering, University of Waterloo", meta: "Sep 2025 to Apr 2027" },
  { title: "BSc Computer Science (Honours), Highest Distinction, Ontario Tech University", meta: "Apr 2023" }
];

export const skills: [string, string][] = [
  ["Languages", "Python, JavaScript, TypeScript, C++, Java, C#, SQL"],
  ["Frameworks and libraries", "SvelteKit, Node.js, Express, pandas, NumPy, scikit-learn, PyTorch, Qiskit, Drizzle ORM"],
  ["Tools", "Git, Docker, GitHub Actions, CI/CD, Azure DevOps, Power BI, Linux, REST APIs"],
  ["Databases", "PostgreSQL, MySQL, SQLite"]
];
