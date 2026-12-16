import type { ReactNode } from "react";
import { hrefOf } from "./site";

/* The Library shelf: every job and degree is a book. Newest first. */
export interface Book {
  vol: number;
  year: string;
  title: string;
  where: string;
  points: ReactNode[];
}

export const books: Book[] = [
  {
    vol: 5,
    year: "Now",
    title: "Master of Engineering, Electrical and Computer Engineering",
    where: "University of Waterloo · Sep 2025 to Apr 2027",
    points: [
      <>Graduate studies in Electrical and Computer Engineering, with a focus on data and machine learning. Some of what I build there is in the <a href={hrefOf("workshop")}>Workshop</a>.</>
    ]
  },
  {
    vol: 4,
    year: "2026",
    title: "Data Analyst (Co-op)",
    where: "City of Toronto · May 2026 to Sep 2026",
    points: [
      "Built Python and pandas pipelines over Geotab telematics (GPS and sensor data) from the City's ferry fleet, computing on time performance, uptime and wait time KPIs.",
      "Developed Power BI dashboards that turn raw telematics into clear service reliability metrics for operations.",
      "Replaced manual analysis with repeatable, script driven reporting delivered on a recurring schedule."
    ]
  },
  {
    vol: 3,
    year: "2023",
    title: "BSc Computer Science (Honours), Highest Distinction",
    where: "Ontario Tech University · graduated Apr 2023",
    points: [
      "Undergraduate Teaching Assistant, Sep 2022 to Apr 2023: led weekly Python and C++ labs for 90+ students on data structures, algorithms, OOP and memory management, and reviewed their code."
    ]
  },
  {
    vol: 2,
    year: "2022",
    title: "Methods and Tools Support Analyst (Co-op)",
    where: "Safran Landing Systems · Jan 2022 to Aug 2022",
    points: [
      "Built 10+ interactive ERP dashboards tracking budget, resources and milestones across 200+ aerospace projects for 8 teams.",
      "Wrote custom extraction queries in a proprietary tree structured database language, cutting manual reporting time by 60%.",
      "Automated Excel reporting with Python and VBA for engineering teams across time zones."
    ]
  },
  {
    vol: 1,
    year: "2021",
    title: "Junior Technical Analyst (Co-op)",
    where: "Ontario Ministry of Transportation · Sep 2021 to Dec 2021",
    points: [
      "Accessibility testing for AODA compliance with AXE, WAVE and NVDA, finding 80+ violations.",
      "Acceptance and regression testing on Ontario Immigrant Nominee Program modules, tracked in Azure DevOps within Agile sprints."
    ]
  }
];

export interface Tile {
  label: string;
  text: ReactNode;
}

export const skillScrolls: Tile[] = [
  { label: "Languages", text: "Python, SQL, JavaScript, TypeScript, C++, Java, C#" },
  { label: "Data and ML", text: "pandas, NumPy, scikit-learn, PyTorch, Qiskit, Power BI" },
  { label: "Web and backend", text: "SvelteKit, Node.js, Express, Drizzle ORM, REST APIs" },
  { label: "Tools and databases", text: "Git, Docker, GitHub Actions, Azure DevOps, Linux, PostgreSQL, MySQL, SQLite" }
];

export const offDuty: Tile[] = [
  { label: "Gym", text: "Weight training. Show up, track everything, add a little load each week. Same mindset as a good pipeline." },
  { label: "Volleyball", text: "Middle and outside hitter. I like the fast reads at the net and a team that talks." },
  { label: "Music and games", text: <>Something is always playing. More in the <a href={hrefOf("music")}>Music Hall</a>.</> }
];
