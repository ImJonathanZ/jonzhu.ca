/* Text version of the resume shown on /resume. The PDF lives in public/resume.pdf. */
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
      "Built Python and pandas scripts to process large-scale Geotab telematics data (GPS and sensor readings) from the City's ferry fleet, computing on-time performance, uptime and downtime, and wait-time KPIs.",
      "Developed Power BI dashboards that translated raw telematics output into operational KPIs, giving stakeholders clear visibility into ferry service performance and reliability.",
      "Standardized KPI calculations across multi-month datasets into repeatable, script-driven reporting workflows, replacing manual analysis and delivering recurring reports to operational stakeholders."
    ]
  },
  {
    title: "Undergraduate Teaching Assistant, Computer Science, Ontario Tech University",
    meta: "Sep 2022 to Apr 2023",
    points: [
      "Led weekly Python and C++ lab sessions for 90+ students covering data structures, algorithms, OOP, and memory management; designed exercises and mentored students during office hours.",
      "Reviewed student code submissions and gave written feedback on correctness, code quality, and design."
    ]
  },
  {
    title: "Methods and Tools Support Analyst (Co-op), Safran Landing Systems",
    meta: "Jan 2022 to Aug 2022",
    points: [
      "Architected 10+ interactive dashboards in Osmos ERP tracking budget utilization, resource allocation, and milestones across 200+ aerospace projects, giving real-time PMO visibility to 8 teams.",
      "Wrote custom data extraction queries in a proprietary tree-structured database language, reducing manual reporting time by 60% through automated workflows.",
      "Automated Excel-based reporting pipelines with Python and VBA macros, eliminating repetitive data validation steps for engineering teams across multiple time zones.",
      "Collaborated with project managers to gather requirements, iterating on dashboard layouts and metrics to meet reporting standards across teams."
    ]
  },
  {
    title: "Junior Technical Analyst (Co-op), Ontario Ministry of Transportation",
    meta: "Sep 2021 to Dec 2021",
    points: [
      "Performed web accessibility testing for AODA compliance using AXE, WAVE, and NVDA, identifying 80+ violations including missing ARIA labels and keyboard navigation issues.",
      "Executed acceptance and regression testing on Ontario Immigrant Nominee Program modules serving 500K+ daily users, documenting defects in Azure DevOps within Agile/Scrum sprints."
    ]
  }
];

export const resumeProjects: ResumeEntry[] = [
  {
    title: "Coordinated Fan Attacks on Recommender Systems",
    meta: "Python, PyTorch, pandas, NumPy",
    points: [
      "Designed a study of how many coordinated fake accounts it takes to push a movie into users' top 10 recommendations on MovieLens 1M, for matrix factorization and SASRec models, and replicated it on an anime ratings dataset.",
      "Ran all experiments on a local GPU, with resumable sweeps, per-seed logging, and 95% confidence interval analysis, totalling 525 runs per MF configuration across 5 seeds.",
      "Reran an invalid SASRec sweep with a leave-last-out split after a code review, so reported results reflect a sound evaluation setup."
    ]
  },
  {
    title: "Quantum Machine Learning for MLB Playoff Prediction",
    meta: "Python, Qiskit, scikit-learn, pandas",
    points: [
      "Built an end-to-end Python pipeline that ingested 2,430 games from the MLB Stats API and engineered 9 home-minus-away features from 40-game rolling averages, avoiding look-ahead bias.",
      "Trained on 2,084 samples and benchmarked 48 variational quantum circuits, quantum-kernel SVMs, classical SVMs, and MLPs on 47 held-out playoff games.",
      "Best VQC reached 65.96% accuracy vs. 68.09% for the best classical SVM (RBF)."
    ]
  },
  {
    title: "Personal Portfolio Site (jonzhu.ca)",
    meta: "React, TypeScript, Vite, Vitest, GitHub Actions",
    points: [
      "Built a React and TypeScript site with a canvas-based interactive town; pathfinding and map logic are covered by Vitest unit tests, and pages are prerendered to static HTML.",
      "Set up GitHub Actions CI/CD that runs tests and a type-checked build on every pull request and deploys to GitHub Pages from main with least-privilege permissions."
    ]
  },
  {
    title: "ZhuBot: Discord Moderation Bot",
    meta: "JavaScript, Node.js, Discord.js, Spotify API",
    points: [
      "Engineered a Discord bot with moderation features including bulk message deletion, content filtering, and keyword detection.",
      "Integrated the Spotify API with a reaction-based voting system, using event-driven handling in Discord.js."
    ]
  }
];

export const education: ResumeEntry[] = [
  { title: "Master of Engineering, Electrical and Computer Engineering, University of Waterloo", meta: "Sep 2025 to Apr 2027 (expected)" },
  { title: "Bachelor of Science, Computer Science (Honours), Highest Distinction, Ontario Tech University", meta: "Apr 2023" }
];

export const skills: [string, string][] = [
  ["Languages", "Python, JavaScript, TypeScript, C++, Java, C#, SQL"],
  ["ML & Data", "PyTorch, scikit-learn, Qiskit, pandas, NumPy, Power BI"],
  ["Web & Tools", "SvelteKit, React, Node.js, Express, Drizzle ORM, PostgreSQL, MySQL, SQLite, Docker, Git, GitHub Actions, CI/CD, Linux/Unix, Azure DevOps"]
];
