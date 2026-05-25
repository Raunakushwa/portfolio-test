/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Project, Experience, ThemeConfig, FileSystemNode } from './types';

export const PERSONAL_INFO = {
  name: "Raunak Kushwaha",
  role: "MERN Stack Developer & CS Student",
  location: "K.T. Road, Kothapet, Vijayawada, Andhra Pradesh, 520001",
  email: "raunak@gmail.com",
  phone: "0000000000",
  github: "https://github.com/Raunakushwa",
  linkedin: "https://www.linkedin.com/in/raunak-kushwaha-1b22372a8/",
  resume: "https://resume.raunak.dev",
  titleDesc: "Building scalable web engines and sleek backend systems.",
  funnyIntro: `Raunak Kushwaha — Computer Science student, terminal enthusiast, and full-stack developer who spends more time fixing Linux issues than sleeping. Passionate about building interactive web applications, experimenting with backend systems, and turning weird ideas into functional projects. Usually found customizing terminals, exploring new developer tools, learning Golang, or optimizing code that already works perfectly fine.

Specializes in MERN stack development with a growing obsession for system design, CLI interfaces, and performance-focused applications. Believes every project should either solve a problem, teach something new, or look aesthetically cool in dark mode.

Built projects ranging from AI-powered Gmail summarizers to terminal-inspired portfolio websites because traditional portfolios felt too boring. Comfortable with JavaScript, React, Node.js, MongoDB, Java, Git, and Linux environments.

Current mission:
- Master DSA in Java
- Become a stronger backend engineer
- Contribute to open source
- Build developer tools people actually enjoy using

Status: online
Shell: /bin/zsh
Coffee Level: dangerously low`,
  systemInfo: {
    os: "Developer OS v2.1",
    host: "Terminal Portfolio",
    kernel: "MERN-LTS",
    uptime: "21 years",
    shell: "/bin/zsh",
    resolution: "1920x1080 (Responsive)",
    wm: "i3-gaps",
    terminal: "WezTerm",
    font: "JetBrains Mono (11pt)"
  }
};

export const ASCII_LOGO = `
 ██████╗  █████╗ ██╗   ██╗███╗   ██╗ █████╗ ██╗  ██╗
 ██╔══██╗██╔══██╗██║   ██║████╗  ██║██╔══██╗██║  ██║
 ██████╔╝███████║██║   ██║██╔██╗ ██║███████║███████║
 ██╔══██╗██╔══██║██║   ██║██║╚██╗██║██╔══██║██╔══██║
 ██║  ██║██║  ██║╚██████╔╝██║ ╚████║██║  ██║██║  ██║
 ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═══╝╚═╝  ╚═╝╚═╝  ╚═╝
     💻 M E R N   S T A C K   D E V E L O P E R 💻
`;

export const SKILLS = [
  { category: "Frontend Development", items: ["React.js", "Next.js", "HTML5", "CSS3", "Tailwind CSS", "JavaScript (ES6+)", "Responsive Web Design"] },
  { category: "Backend Development", items: ["Node.js", "Express.js", "REST APIs", "Authentication & Authorization", "Server-side Development"] },
  { category: "Database Control", items: ["MongoDB", "Mongoose", "Basic SQL Knowledge"] },
  { category: "Programming Languages", items: ["JavaScript", "Java", "Go (Learning)", "C"] },
  { category: "Tools & Platforms", items: ["Git", "GitHub", "Vercel", "Linux", "VS Code", "Postman"] },
  { category: "Core Computer Science", items: ["Data Structures & Algorithms", "Object-Oriented Programming", "DBMS", "Computer Networks", "Operating Systems"] },
  { category: "Development Interests", items: ["Full Stack Web Development", "Backend Systems", "Terminal & CLI Interfaces", "Open Source", "AI-powered Applications", "Linux Ecosystem"] },
  { category: "Currently Learning", items: ["Advanced DSA in Java", "Golang Backend Development", "System Design Fundamentals", "Linux Internals"] }
];

export const EDUCATION = {
  degree: "Bachelor of Technology in Computer Science & Engineering (B.Tech 2nd Year)",
  timeline: "2023 - 2027",
  notable: [
    "Location: K.T. Road, Kothapet, Vijayawada, Andhra Pradesh, 520001",
    "Current Academic Record: 4.0 CGPA (Actively working through backlog in 2 subjects)",
    "High Schooling Track:",
    "  ▸ Dragon Ball Z School, Vijayawada (10th Grade: 99%)",
    "  ▸ Dragon Ball Z School, Vijayawada (12th Grade: 95%)",
    "Core studies include DSA in Java, databases, web infrastructure, and operating system kernels."
  ]
};

export const PROJECTS: Project[] = [
  {
    slug: "gmail-summarizer",
    name: "Gmail Auto-Summarizer & Inbox Categorizer",
    description: "An AI-fueled Gmail platform that fetches, maps, and summarizes heavy email threads instantly using Gemini API Pro.",
    tech: ["React.js", "Node.js", "Express.js", "Gemini API", "Gmail Webhooks", "OAuth 2.0", "Tailwind CSS"],
    github: "https://github.com/Raunakushwa/gmail-summarizer",
    link: "https://gmail-summarizer.raunak.dev",
    duration: "Jan 2026 - Mar 2026",
    details: [
      "Engineered real-time server-side secure proxies utilizing official Google API suites.",
      "Embedded Gemini Pro filters to structure bulky communications into high-level index summaries, action bullet-points, and immediate priority highlights."
    ]
  },
  {
    slug: "terminal-portfolio",
    name: "Interactive Retro Developer Terminal",
    description: "A fully operational keyboard-driven portfolio UI mimicking a responsive Linux tty terminal screen.",
    tech: ["React.js", "TypeScript", "Tailwind CSS", "Framer Motion", "Local Storage", "AudioContext"],
    github: "https://github.com/Raunakushwa/terminal-portfolio",
    link: "https://terminal.raunak.dev",
    duration: "Feb 2026 - Current",
    details: [
      "Designed manual CLI tokenizer and autocomplete matching algorithms using standard dynamic suggestions.",
      "Engineered a virtualized mock Directory-File tree with real recursive directory mapping."
    ]
  },
  {
    slug: "github",
    name: "Founder of GitHub Add (Codeberg Integration Project)",
    description: "Founder of github add: Specialized open source workspace connecting repository configurations to security architectures at Codeberg.",
    tech: ["Git", "Shell Scripts", "Codeberg Hooks", "Repository Automation"],
    github: "https://codeberg.org/",
    link: "https://codeberg.org/",
    duration: "Jul 2025 - Dec 2025",
    details: [
      "Founder of the github add integration system hosted on Codeberg: https://codeberg.org/.",
      "Configured robust webhook handlers translating repository updates to isolated containers.",
      "Pioneered secure alternative Git hosting and hosting replication pipelines."
    ]
  },
  {
    slug: "ecommerce",
    name: "MERN Stack E-Commerce Application",
    description: "this is a basic ecommerce application with add to cart functionality and payment integration using razorpay.",
    tech: ["MongoDB", "Express.js", "React.js", "Node.js", "Razorpay SDKs", "Tailwind CSS", "Redux Toolkit"],
    github: "https://github.com/RishiBakshii/mern-ecommerce",
    link: "https://github.com/RishiBakshii/mern-ecommerce",
    duration: "Oct 2025 - Jan 2026",
    details: [
      "Engineered clean stateful shopping carts using local and session state storage buffers.",
      "Integrated secure Razorpay transaction pipelines validating online payouts through backends safely.",
      "Collaborated on open source schemas at https://github.com/RishiBakshii/mern-ecommerce."
    ]
  }
];

export const EXPERIENCE: Experience[] = [
  {
    role: "Full Stack Developer",
    company: "Gnanalytica",
    duration: "May 2025 - Present",
    details: [
      "Pioneering cloud computing backends, web application architecture patterns, and MERN software layers.",
      "Developing resilient backend services and REST endpoints optimized for performance-focused production dashboards."
    ]
  },
  {
    role: "Full Stack Web Developer Intern",
    company: "Microsoft Learn Student Ambassadors (MLSA)",
    duration: "May 2025 - Dec 2025",
    details: [
      "Delivered live training modules and workshops in React, server endpoint testing, and Git version controllers to 200+ students.",
      "Pioneered the community's student-dashboard system using Express + React, shortening the manual entry and authorization backlog by 40%."
    ]
  }
];

export const THEMES: ThemeConfig[] = [
  {
    id: "hacker",
    name: "Hacker Classic",
    className: "theme-hacker",
    primaryColor: "#00ff88",
    description: "Classic neon green on deep obsidian core"
  },
  {
    id: "dracula",
    name: "Dracula Goth",
    className: "theme-dracula",
    primaryColor: "#ff79c6",
    description: "Legendary vampire deep pink & purple palette"
  },
  {
    id: "nord",
    name: "Arctic Nord",
    className: "theme-nord",
    primaryColor: "#88c0d0",
    description: "Cold arctic ice-blue development studio"
  },
  {
    id: "matrix",
    name: "Digital Matrix",
    className: "theme-matrix",
    primaryColor: "#00ff00",
    description: "Original pure neon green flowing code stream"
  },
  {
    id: "cyberpunk",
    name: "Cyberpunk Alley",
    className: "theme-cyberpunk",
    primaryColor: "#ff007f",
    description: "Synthwave electric neon yellow on deep violet"
  },
  {
    id: "slate",
    name: "Slate Studio",
    className: "theme-slate",
    primaryColor: "#38bdf8",
    description: "Smooth slate charcoal layout with deep sky blue"
  }
];

// Re-compile file-tree nodes
export const VIRTUAL_FILESYSTEM: FileSystemNode = {
  name: "root",
  type: "directory",
  children: {
    "about.txt": {
      name: "about.txt",
      type: "file",
      content: `=== ABOUT RAUNAK KUSHWAHA ===
I’m Raunak Kushwaha, a Computer Science student and passionate MERN Stack Developer who enjoys building interactive, user-focused web applications and experimenting with modern technologies. My journey in development started with curiosity about how websites and software work behind the scenes, and over time it evolved into a strong interest in full-stack development, problem solving, and system design.

I have experience working with technologies like React, Next.js, Node.js, Express.js, MongoDB, JavaScript, Java, Go, Git, and Tailwind CSS. I’ve also completed an MLSA Full Stack Web Development Internship, where I gained practical exposure to modern web development workflows and collaborative development practices.`
    },
    "skills.txt": {
      name: "skills.txt",
      type: "file",
      content: `=== TECHNICAL ARSENAL ===
- Frontend Dev: React.js, Next.js, HTML5, CSS3, Tailwind CSS, JavaScript (ES6+), Responsive Web Design
- Backend Dev: Node.js, Express.js, REST APIs, Authentication, Server-side Development
- Database Control: MongoDB, Mongoose, Basic SQL Knowledge
- Programming Languages: JavaScript, Java, Go (Learning), C
- Tools & Platforms: Git, GitHub, Vercel, Linux, VS Code, Postman
- Core CS Modules: DSA, OOP, DBMS, Computer Networks, Operating Systems`
    },
    "contact.txt": {
      name: "contact.txt",
      type: "file",
      content: `=== CONTACT DIRECTIONS ===
- Phone: 0000000000
- Email: raunak@gmail.com
- GitHub: https://github.com/Raunakushwa
- LinkedIn: https://www.linkedin.com/in/raunak-kushwaha-1b22372a8/

Simply click on links or run commands 'github' or 'linkedin' to access directly.`
    },
    "projects": {
      name: "projects",
      type: "directory",
      children: {
        "gmail-summarizer.txt": {
          name: "gmail-summarizer.txt",
          type: "file",
          content: `PROJECT: Gmail Auto-Summarizer & Inbox Categorizer
Summary: Leverages Gemini Pro LLMs to turn overflowing gmail threads into brief summaries, priority tags, and immediate actionable steps. Uses real-time Express endpoints.`
        },
        "terminal-portfolio.txt": {
          name: "terminal-portfolio.txt",
          type: "file",
          content: `PROJECT: Interactive Retro Terminal Portfolio
Summary: Fully responsive CLI developer profile with a simulated UNIX file shell, up/down history caches, clean customizable theme engines, and physical synthesizer sound clickers.`
        },
        "github.txt": {
          name: "github.txt",
          type: "file",
          content: `PROJECT: Founder of GitHub Add (on Codeberg)
Summary: Specialized open source workspace founder system connecting repositories to alternative hosting nodes at https://codeberg.org/.`
        },
        "ecommerce.txt": {
          name: "ecommerce.txt",
          type: "file",
          content: `PROJECT: MERN Stack E-Commerce Application
Summary: Functional ecommerce shopping application fitted with robust cart behaviors and Razorpay SDK secure transactional gateways. Source: https://github.com/RishiBakshii/mern-ecommerce.`
        }
      }
    }
  }
};
