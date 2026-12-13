import type { Rect } from "../components/PixelArt";

export interface ProjectLink {
  label: string;
  href: string;
}

export interface Project {
  /** Used for the URL hash, e.g. /projects.html#quantum */
  id: string;
  /** Short label on the shelf item */
  shelfName: string;
  shelfKind: string;
  icon: Rect[];
  kind: string;
  title: string;
  /** Paragraphs; may contain plain text only */
  body: string[];
  /** Highlighted result line */
  result?: string;
  /** Muted note, e.g. private code */
  note?: string;
  youtubeId?: string;
  videoTitle?: string;
  stack: string[];
  links?: ProjectLink[];
  /** What the shopkeeper says when this item is picked */
  keeper: string;
}

export const projects: Project[] = [
  {
    id: "ratings",
    shelfName: "RATINGS AUDIT",
    shelfKind: "Research",
    icon: [[2,9,3,5,"#9cc5a1"], [6,6,3,8,"#d9a65c"], [10,3,3,11,"#c97b8a"], [1,14,14,1,"#e9e4d4"], [10,1,3,1,"#e9e4d4"]],
    kind: "RESPONSIBLE AI RESEARCH",
    title: "Coordinated Ratings Audit",
    body: [
      "How many coordinated fan accounts does it take to push a movie into regular users' top 10 recommendations? I measured it on MovieLens 1M for matrix factorization and SASRec, tested whether a low activity filter stops the attack, and replicated the results on an anime ratings dataset."
    ],
    note: "Code is private for now. Happy to walk through it in an interview.",
    stack: ["Python", "PyTorch", "Recommender systems"],
    keeper: "This one's the newest thing on the shelf. Recommender systems are easier to game than you'd think."
  },
  {
    id: "quantum",
    shelfName: "QUANTUM ML",
    shelfKind: "Data science",
    icon: [[6,6,4,4,"#d9a65c"], [2,7,12,2,"#9cc5a1"], [7,2,2,12,"#9cc5a1"], [3,3,2,2,"#c97b8a"], [11,11,2,2,"#c97b8a"], [11,3,2,2,"#e9e4d4"], [3,11,2,2,"#e9e4d4"]],
    kind: "QUANTUM ML",
    title: "Quantum ML for MLB Playoffs",
    body: [
      "With Danesh Morales: a pipeline over 2,400+ games from the MLB Stats API with rolling features to avoid look ahead bias, then 48 variational quantum circuits and quantum SVMs benchmarked against classical models on 47 playoff games."
    ],
    result: "Classical SVM 68.1% accuracy · best quantum circuit 66.0%",
    stack: ["Python", "Qiskit", "scikit-learn"],
    links: [{ label: "VIEW CODE ►", href: "https://github.com/DaneshMorales/QML_project" }],
    keeper: "Plot twist: the classical model won. Still a fun way to learn quantum kernels."
  },
  {
    id: "orizuru",
    shelfName: "ORIZURU",
    shelfKind: "Full stack",
    icon: [[7,2,2,3,"#e9e4d4"], [3,5,10,2,"#e9e4d4"], [1,7,6,2,"#c97b8a"], [9,7,6,2,"#c97b8a"], [5,9,6,2,"#e9e4d4"], [7,11,2,3,"#d9a65c"]],
    kind: "FULL STACK",
    title: "Orizuru",
    body: [
      "A team built Q&A platform. I implemented RFC 6238 TOTP two factor authentication with QR provisioning, hardened the API with server side validation so malformed OTP submissions stopped causing 500s, managed Drizzle migrations in Dockerized PostgreSQL, and wrote Playwright end to end tests."
    ],
    stack: ["SvelteKit", "TypeScript", "PostgreSQL", "Docker", "Playwright"],
    keeper: "Two factor auth, tested end to end. Nothing gets past this crane."
  },
  {
    id: "zhubot",
    shelfName: "ZHUBOT",
    shelfKind: "Discord bot",
    icon: [[3,4,10,9,"#5c3f5a"], [5,7,2,2,"#d9a65c"], [9,7,2,2,"#d9a65c"], [6,10,4,1,"#e9e4d4"], [7,1,2,3,"#9cc5a1"], [1,6,2,4,"#5c3f5a"], [13,6,2,4,"#5c3f5a"]],
    kind: "DISCORD BOT",
    title: "ZhuBot",
    body: [
      "Named after Zubat, as a play on Zhu. Moderation commands, reaction voting on Spotify links, and an Instagram food post parser that pulls restaurant details from Google Places into SQLite for a /food search."
    ],
    stack: ["Node.js", "discord.js", "Spotify API", "SQLite"],
    links: [{ label: "VIEW CODE ►", href: "https://github.com/ImJonathanZ/ZhuBot" }],
    keeper: "It moderates, it rates songs, and it finds you somewhere to eat."
  },
  {
    id: "titan",
    shelfName: "TITAN TD",
    shelfKind: "3D game",
    icon: [[5,3,6,10,"#4f5a6b"], [4,1,2,3,"#4f5a6b"], [7,1,2,3,"#4f5a6b"], [10,1,2,3,"#4f5a6b"], [7,6,2,3,"#d9a65c"], [3,13,10,2,"#6b4f3a"]],
    kind: "3D GAME",
    title: "Titan Tower Defense",
    body: ["A Unity tower defense game built with Peter Regas, trailer and all."],
    youtubeId: "GWPO7aeoGss",
    videoTitle: "Titan Tower Defense trailer",
    stack: ["Unity", "C#"],
    links: [
      { label: "VIEW CODE ►", href: "https://github.com/ImJonathanZ/Titan-Tower-Defense" },
      { label: "WATCH TRAILER ►", href: "https://www.youtube.com/watch?v=GWPO7aeoGss" }
    ],
    keeper: "Grab some popcorn, the trailer is right there."
  },
  {
    id: "tophat",
    shelfName: "TOPHAT",
    shelfKind: "2D game",
    icon: [[4,2,8,8,"#1c1f30"], [4,2,8,8,"#2b2f40"], [4,8,8,2,"#8b3a3a"], [1,10,14,2,"#2b2f40"], [6,13,1,1,"#d9a65c"], [9,13,1,1,"#d9a65c"], [12,14,1,1,"#d9a65c"]],
    kind: "2D GAME",
    title: "TopHat Survivor",
    body: ["A top down survivor shooter in Unity with enemy waves, experience orbs, scoring, and save and load."],
    stack: ["Unity", "C#"],
    links: [{ label: "VIEW CODE ►", href: "https://github.com/ImJonathanZ/TopHat-Survivor" }],
    keeper: "Small game, lots of enemies. Don't lose the hat."
  }
];
