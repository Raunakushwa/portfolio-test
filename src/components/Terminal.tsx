/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Terminal as TermIcon, 
  Volume2, 
  VolumeX, 
  Palette, 
  RotateCcw, 
  Cpu, 
  Clock, 
  Layers, 
  ArrowRight,
  Sparkles,
  ExternalLink,
  ChevronRight,
  Folder,
  FileText
} from 'lucide-react';
import { 
  PERSONAL_INFO, 
  ASCII_LOGO, 
  SKILLS, 
  EDUCATION, 
  PROJECTS, 
  EXPERIENCE, 
  THEMES, 
  VIRTUAL_FILESYSTEM 
} from '../data';
import { TerminalLine, ThemeConfig, Directory, FileSystemNode } from '../types';
import { playTerminalSound } from '../utils/audio';

// Helper to resolve directory paths
function getDirByPath(path: string): Directory | null {
  if (path === '/') return VIRTUAL_FILESYSTEM as Directory;
  
  const segments = path.split('/').filter(Boolean);
  let current: FileSystemNode = VIRTUAL_FILESYSTEM;
  
  for (const seg of segments) {
    if (current.type === 'directory') {
      const dir = current as Directory;
      const nextNode = dir.children[seg];
      if (!nextNode) return null;
      current = nextNode;
    } else {
      return null;
    }
  }
  
  return current.type === 'directory' ? (current as Directory) : null;
}

export default function TerminalComponent() {
  // Sound controls
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('term_sound');
    return saved !== null ? saved === 'true' : true;
  });

  // Theme control states
  const [currentTheme, setCurrentTheme] = useState<ThemeConfig>(() => {
    const saved = localStorage.getItem('term_theme');
    const matched = THEMES.find(t => t.id === saved);
    return matched || THEMES[0];
  });

  // Directory shell tracker
  const [currentPath, setCurrentPath] = useState('/');

  // Shell history buffer (retains across refreshes)
  const [history, setHistory] = useState<string[]>(() => {
    const saved = localStorage.getItem('term_history');
    return saved ? JSON.parse(saved) : [];
  });
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Command input elements
  const [inputValue, setInputValue] = useState('');
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([]);
  const [matrixActive, setMatrixActive] = useState(false);
  const [currentTimeStr, setCurrentTimeStr] = useState('');

  const terminalEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync sounds
  useEffect(() => {
    localStorage.setItem('term_sound', String(soundEnabled));
  }, [soundEnabled]);

  // Sync themes
  useEffect(() => {
    localStorage.setItem('term_theme', currentTheme.id);
  }, [currentTheme]);

  // Sync local clock ticking
  useEffect(() => {
    const updateTime = () => {
      const date = new Date();
      setCurrentTimeStr(date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Initialize line greeting banners
  useEffect(() => {
    const defaultGreetings: TerminalLine[] = [
      { id: 'logo', type: 'ascii', text: ASCII_LOGO },
      { id: 'greet-1', type: 'system', text: `Welcome to Raunak Kushwaha's Interactive Terminal CLI [v2.4.0]` },
      { id: 'greet-2', type: 'info', text: `* SYSTEM PRE-CHECK: Sound Synthesizer Node [${soundEnabled ? 'ONLINE' : 'OFFLINE'}], Current Theme Node [${currentTheme.name}]` },
      { id: 'greet-3', type: 'info', text: `* CLUE: Virtual UNIX directories detected in filesystem. Try 'ls', 'cd projects', 'cat about.txt'.` },
      { id: 'greet-4', type: 'system', text: `Type 'help' to print the full CLI operations index or trigger 'neofetch' to telemetry current device status.` },
      { id: 'divider', type: 'info', text: `---------------------------------------------------------------------------------------------------------` }
    ];
    setTerminalLines(defaultGreetings);
  }, []);

  // Guarantee auto scrolling
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalLines, matrixActive]);

  // Recalibrate window focus on container clicks
  const handleTerminalClick = () => {
    inputRef.current?.focus();
  };

  // Keyboard autocomplete selector via tab index matching
  const handleTabCompletion = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      
      const words = inputValue.trim().split(' ');
      if (words.length === 0) return;

      const lastWord = words[words.length - 1].toLowerCase();
      const isCdArg = words[0]?.toLowerCase() === 'cd' && words.length > 1;
      const isCatArg = words[0]?.toLowerCase() === 'cat' && words.length > 1;

      // Pool matching sets
      const commandNames = [
        'help', 'about', 'skills', 'projects', 'project', 'education', 
        'experience', 'github', 'linkedin', 'resume', 'contact', 
        'techstack', 'clear', 'whoami', 'sudo hire-me', 'theme', 
        'date', 'neofetch', 'ls', 'cd', 'cat'
      ];

      // Retrieve available local contents matching current dir
      const dirNode = getDirByPath(currentPath);
      const filesystemNames: string[] = [];
      if (dirNode && dirNode.children) {
        Object.keys(dirNode.children).forEach(k => {
          filesystemNames.push(k);
        });
      }

      const activeMatchPool = (isCdArg || isCatArg) ? filesystemNames : [...commandNames, ...filesystemNames];
      const matches = activeMatchPool.filter(c => c.toLowerCase().startsWith(lastWord));

      if (matches.length === 1) {
        // Safe singular autofill replace
        words[words.length - 1] = matches[0];
        setInputValue(words.join(' '));
        playTerminalSound('keypress', soundEnabled);
      } else if (matches.length > 1) {
        // Print overlapping candidates
        setTerminalLines(prev => [
          ...prev,
          { id: `tab-prompt-${Date.now()}`, type: 'input', text: `${getPromptPrefix()}${inputValue}` },
          { id: `tab-candidates-${Date.now()}`, type: 'system', text: matches.join('    ') }
        ]);
        playTerminalSound('error', soundEnabled);
      }
    }
  };

  // Up & Down Command Cache History navigators
  const handleArrowKeys = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length === 0) return;
      const nextIdx = historyIndex + 1;
      if (nextIdx < history.length) {
        setHistoryIndex(nextIdx);
        setInputValue(history[history.length - 1 - nextIdx]);
        playTerminalSound('keypress', soundEnabled);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIdx = historyIndex - 1;
      if (nextIdx >= 0) {
        setHistoryIndex(nextIdx);
        setInputValue(history[history.length - 1 - nextIdx]);
        playTerminalSound('keypress', soundEnabled);
      } else {
        setHistoryIndex(-1);
        setInputValue('');
      }
    }
  };

  // Interactive core tokenizer parser
  const parseCommand = (cmdStr: string) => {
    const trimmed = cmdStr.trim();
    if (!trimmed) return;

    // Cache updated history list
    const updatedHistory = [...history, trimmed].slice(-40);
    setHistory(updatedHistory);
    localStorage.setItem('term_history', JSON.stringify(updatedHistory));
    setHistoryIndex(-1);

    const parts = trimmed.split(' ');
    const command = parts[0].toLowerCase();
    const arg = parts.slice(1).join(' ').trim();

    // Log the written command first
    const inputLine: TerminalLine = {
      id: `input-${Date.now()}`,
      type: 'input',
      text: `${getPromptPrefix()}${trimmed}`
    };

    let outputLines: TerminalLine[] = [];
    playTerminalSound('enter', soundEnabled);

    switch (command) {
      case 'clear':
        setTerminalLines([]);
        setInputValue('');
        return;

      case 'help':
        outputLines = [
          { id: `h0`, type: 'info', text: `==== AVAILABLE COMMANDS ====` },
          { id: `h1`, type: 'system', text: `help             -> List all valid interactive CLI commands` },
          { id: `h2`, type: 'system', text: `about            -> General overview and telemetry bio` },
          { id: `h3`, type: 'system', text: `skills           -> Detailed technical core languages and database filters` },
          { id: `h4`, type: 'system', text: `projects         -> Catalog index on active web applications` },
          { id: `h5`, type: 'system', text: `project <name>   -> Comprehensive specifications on a targeted project` },
          { id: `h6`, type: 'system', text: `education        -> University track, timeline, and academic records` },
          { id: `h7`, type: 'system', text: `experience       -> Professional internships and engineering history` },
          { id: `h8`, type: 'system', text: `github           -> Open GitHub developer credentials in a secure browser tab` },
          { id: `h9`, type: 'system', text: `linkedin         -> Open LinkedIn network pipeline` },
          { id: `ha`, type: 'system', text: `resume           -> Display resume link for downloads` },
          { id: `hb`, type: 'system', text: `contact          -> Display direct email link` },
          { id: `hc`, type: 'system', text: `techstack        -> Discover technologies configuring this portfolio codebase` },
          { id: `hd`, type: 'system', text: `whoami           -> Read a humorous, geeky programmer summary` },
          { id: `he`, type: 'system', text: `neofetch         -> Custom developer console diagnostic specs` },
          { id: `hf`, type: 'system', text: `date             -> Fetch timezone client date-stamp` },
          { id: `hg`, type: 'system', text: `theme <name>     -> Switch layout color settings (or type 'theme' to show skins)` },
          { id: `hh`, type: 'system', text: `sudo hire-me     -> Trigger deep system optimization and employment certificate` },
          { id: `h_fs`, type: 'info', text: `=== VIRTUAL FILE UTILITIES ===` },
          { id: `h_ls`, type: 'system', text: `ls               -> Index available file nodes within current directory` },
          { id: `h_cd`, type: 'system', text: `cd <dir>         -> Navigate inside a partition (e.g. 'cd projects', 'cd ..')` },
          { id: `h_cat`, type: 'system', text: `cat <file>       -> Render text-block contents of matching document` },
        ];
        break;

      case 'about':
        outputLines = [
          { id: `ab1`, type: 'info', text: `=== INTRODUCING RAUNAK KUSHWAHA ===` },
          { id: `ab2`, type: 'system', text: PERSONAL_INFO.titleDesc },
          { id: `ab3`, type: 'system', text: `Based inside: ${PERSONAL_INFO.location}` },
          { id: `ab4`, type: 'system', text: `Current Status: Actively compiling web servers, REST API networks, and responsive layouts.` },
          { id: `ab5`, type: 'info', text: `Use commands 'skills', 'experience', 'projects' to review deeper qualifications.` }
        ];
        break;

      case 'whoami':
        outputLines = [
          { id: `wa1`, type: 'ascii', text: `  _  _  _ _  _    ___ _  _ ` },
          { id: `wa2`, type: 'ascii', text: `  |_/  | | |\\/|    |  |\\/| ` },
          { id: `wa3`, type: 'ascii', text: `  | \\_ | |_| |  |    |  |  | ` },
          { id: `wa4`, type: 'system', text: PERSONAL_INFO.funnyIntro }
        ];
        break;

      case 'skills':
        outputLines = [
          { id: `s0`, type: 'info', text: `=== TECHNICAL ARSENAL SYSTEMS ===` },
          ...SKILLS.map((s, i) => ({
            id: `sk-${i}`,
            type: 'system' as const,
            text: `${(s.category + ":").padEnd(20)} ${s.items.join(', ')}`
          }))
        ];
        break;

      case 'education':
        outputLines = [
          { id: `ed0`, type: 'info', text: `=== EDUCATION TRACK ===` },
          { id: `ed1`, type: 'system', text: `Degree:   ${EDUCATION.degree}` },
          { id: `ed2`, type: 'system', text: `Timeline: ${EDUCATION.timeline}` },
          { id: `ed3`, type: 'info', text: `Notable Modules:` },
          ...EDUCATION.notable.map((b, i) => ({ id: `ed-b-${i}`, type: 'system' as const, text: `  - ${b}` }))
        ];
        break;

      case 'experience':
        outputLines = [
          { id: `ex0`, type: 'info', text: `=== PROFESSIONAL EXPERIENCES ===` },
          ...EXPERIENCE.flatMap((e, idx) => [
            { id: `ex-h-${idx}`, type: 'system' as const, text: `Role:     ${e.role} @ ${e.company} (${e.duration})` },
            ...e.details.map((bullet, bidx) => ({
              id: `ex-d-${idx}-${bidx}`,
              type: 'system' as const,
              text: `  - ${bullet}`
            }))
          ])
        ];
        break;

      case 'projects':
        outputLines = [
          { id: `p0`, type: 'info', text: `=== CORE FEATURED PROJECTS ===` },
          ...PROJECTS.flatMap((p, idx) => [
            { id: `p-name-${idx}`, type: 'system' as const, text: `✨ [${p.slug}] - ${p.name}` },
            { id: `p-desc-${idx}`, type: 'system' as const, text: `  Description: ${p.description}` },
            { id: `p-tech-${idx}`, type: 'system' as const, text: `  Stack:       ${p.tech.join(', ')}` },
            { id: `p-cmd-${idx}`, type: 'accent-text' as any, text: `  Type: 'project ${p.slug}' for exhaustive specifications` },
            { id: `p-div-${idx}`, type: 'system' as const, text: ` ` }
          ])
        ];
        break;

      case 'project':
        if (!arg) {
          outputLines = [{ id: `pr-err`, type: 'error', text: `Error: 'project' command requires a slug. Syntax: 'project <gmail-summarizer | terminal-portfolio | mern-projects>'` }];
        } else {
          const matchedProject = PROJECTS.find(p => p.slug === arg.toLowerCase());
          if (matchedProject) {
            outputLines = [
              { id: `pr-h`, type: 'info', text: `=== PROJECT OUTLINE: ${matchedProject.name.toUpperCase()} ===` },
              { id: `pr-dur`, type: 'system', text: `Duration:    ${matchedProject.duration || 'N/A'}` },
              { id: `pr-tech`, type: 'system', text: `Tech Stack:  ${matchedProject.tech.join(', ')}` },
              { id: `pr-desc`, type: 'system', text: `Summary:     ${matchedProject.description}` },
              { id: `pr-subh`, type: 'info', text: `Architectural Specifications:` },
              ...matchedProject.details.map((det, di) => ({ id: `pr-det-${di}`, type: 'system' as const, text: `  ▸ ${det}` })),
              { id: `pr-links`, type: 'system', text: `Code Repositories:` },
              { id: `pr-git`, type: 'info', text: `  GitHub URL: ${matchedProject.github || 'Confidential'}` }
            ];

            // Auto spawn link if requested
            if (matchedProject.github) {
              outputLines.push({
                id: `pr-ext`, 
                type: 'success', 
                text: `💡 System Trigger: To load original code repositories immediately within separate tabs, run 'github'.`
              });
            }
          } else {
            outputLines = [{ id: `pr-nf`, type: 'error', text: `Error: No matching project named '${arg}'. Type 'projects' to list valid slugs.` }];
          }
        }
        break;

      case 'github':
        outputLines = [
          { id: `git-out`, type: 'success', text: `✔ System routing secured! Opening GitHub repositories now...` },
          { id: `git-lnk`, type: 'success', text: `🔗 REPOSITORY PIPELINE: <a href="${PERSONAL_INFO.github}" target="_blank" rel="noopener noreferrer" class="underline hover:text-white flex items-center gap-1 inline-flex font-bold">Raunakushwa GitHub (Click to Open) <span class="text-[10px]/none font-normal">↗</span></a>`, isHtml: true }
        ];
        setTimeout(() => {
          try { window.open(PERSONAL_INFO.github, '_blank'); } catch(e) {}
        }, 300);
        break;

      case 'linkedin':
        outputLines = [
          { id: `lnk-out`, type: 'success', text: `✔ Connection handshake successful! Teleporting to LinkedIn Network...` },
          { id: `lnk-val`, type: 'success', text: `🔗 DIRECT NETWORK PLUG: <a href="${PERSONAL_INFO.linkedin}" target="_blank" rel="noopener noreferrer" class="underline hover:text-white flex items-center gap-1 inline-flex font-bold">Raunak Kushwaha LinkedIn (Click to Open) <span class="text-[10px]/none font-normal">↗</span></a>`, isHtml: true }
        ];
        setTimeout(() => {
          try { window.open(PERSONAL_INFO.linkedin, '_blank'); } catch(e) {}
        }, 300);
        break;

      case 'resume':
        outputLines = [
          { id: `res-out`, type: 'success', text: `✔ Compiling CV packets in high fidelity format...` },
          { id: `res-val`, type: 'success', text: `📄 VIEW CURRICULUM VITAE: <a href="${PERSONAL_INFO.resume}" target="_blank" rel="noopener noreferrer" class="underline hover:text-white flex items-center gap-1 inline-flex font-bold">View/Download Resume PDF <span class="text-[10px]/none font-normal">↗</span></a>`, isHtml: true }
        ];
        setTimeout(() => {
          try { window.open(PERSONAL_INFO.resume, '_blank'); } catch(e) {}
        }, 300);
        break;

      case 'contact':
        outputLines = [
          { id: `con-out`, type: 'success', text: `✔ Encrypting communication tunnels direct to primary server...` },
          { id: `con-phone`, type: 'info', text: `📞 Phone direct: ${PERSONAL_INFO.phone}` },
          { id: `con-lnk`, type: 'info', text: `📧 SECURED SMTP link: <a href="mailto:${PERSONAL_INFO.email}" class="underline hover:text-white font-bold flex items-center gap-1 inline-flex">${PERSONAL_INFO.email} (Open Default Mail Client)</a>`, isHtml: true },
          { id: `con-det`, type: 'system', text: `Feel free to trigger direct inquiries. Handshake is online.` }
        ];
        break;

      case 'techstack':
        outputLines = [
          { id: `ts0`, type: 'info', text: `=== PORTFOLIO TECHNICAL CORE SPECS ===` },
          { id: `ts1`, type: 'system', text: `Frontend:` },
          { id: `ts2`, type: 'system', text: `  - React.js\n  - Next.js\n  - Tailwind CSS\n  - Framer Motion` },
          { id: `ts3`, type: 'system', text: `Terminal Engine:` },
          { id: `ts4`, type: 'system', text: `  - Custom Command Parser\n  - Keyboard Event Handling\n  - Command History System\n  - Dynamic Terminal Rendering` },
          { id: `ts5`, type: 'system', text: `Styling & UI:` },
          { id: `ts6`, type: 'system', text: `  - Tailwind CSS\n  - CSS Animations\n  - Neon Glow Effects\n  - Responsive Layout System\n  - Terminal-inspired Design` },
          { id: `ts7`, type: 'system', text: `Features & Functionality:` },
          { id: `ts8`, type: 'system', text: `  - Interactive CLI Commands\n  - Fake Filesystem Navigation\n  - Theme Switching\n  - Typing Animations\n  - Boot Sequence Animation\n  - Command Autocomplete\n  - Mobile Responsive Terminal` },
          { id: `ts9`, type: 'system', text: `Data Management:` },
          { id: `ts10`, type: 'system', text: `  - JSON-based Data Architecture\n  - Modular Command System\n  - Dynamic Component Rendering` },
          { id: `ts11`, type: 'system', text: `Developer Tools:` },
          { id: `ts12`, type: 'system', text: `  - Git\n  - GitHub\n  - VS Code\n  - Vercel Deployment` },
          { id: `ts13`, type: 'system', text: `Performance & Optimization:` },
          { id: `ts14`, type: 'system', text: `  - Next.js Optimization\n  - Lazy Loading\n  - SEO Optimization\n  - Fast Client-side Rendering` },
          { id: `ts15`, type: 'system', text: `Design Inspiration:` },
          { id: `ts16`, type: 'system', text: `  - Linux Shell\n  - Bash Terminal\n  - Cyberpunk UI\n  - Hacker-style Interfaces\n  - Retro CRT Terminal Aesthetics` }
        ];
        break;

      case 'date':
        outputLines = [{ id: `date-1`, type: 'system', text: `${new Date().toString()}` }];
        break;

      case 'theme':
        if (!arg) {
          outputLines = [
            { id: `th-list-h`, type: 'info', text: `=== SCHEME MANAGEMENT UTILITY ===` },
            { id: `th-list-i`, type: 'system', text: `Usage: 'theme <name>' to swap visual core skins. Registered layouts:` },
            ...THEMES.map(t => ({
              id: `th-${t.id}`,
              type: 'system' as const,
              text: `  ▸ ${t.id.padEnd(12)} -> ${t.description}`
            }))
          ];
        } else {
          const matched = THEMES.find(t => t.id === arg.toLowerCase());
          if (matched) {
            setCurrentTheme(matched);
            outputLines = [{
              id: `th-ch`,
              type: 'success',
              text: `✔ Visual terminal skin successfully switched to [${matched.name}]. Repainting UI core node graphics...`
            }];
          } else {
            outputLines = [{
              id: `th-err`,
              type: 'error',
              text: `Error: Terminal skin '${arg}' unrecognized. Run 'theme' to review a comprehensive list.`
            }];
            playTerminalSound('error', soundEnabled);
          }
        }
        break;

      case 'neofetch':
        outputLines = [
          {
            id: `neof`,
            type: 'ascii',
            text: `
       .--.              raunak@portfolio
      |o_o |             -------------------------
      |:_/ |             OS: Developer OS v2.1
     //   \\ \\            Host: Terminal Portfolio
    (|     | )           Kernel: MERN-LTS
   /'\\_   _/'\`\\          Uptime: 21 years
   \\___)=(___/           Shell: /bin/zsh
            `
          },
          {
            id: `neof-user-info`,
            type: 'info',
            text: `
User Information
-------------------------
Name: Raunak Kushwaha
Role: MERN Stack Developer
Education: B.Tech CSE Student
Focus: Full Stack Development
Location: India`
          },
          {
            id: `neof-specs`,
            type: 'system',
            text: `
System Specs
-------------------------
Frontend: React.js + Next.js
Backend: Node.js + Express.js
Database: MongoDB
Languages: JavaScript, Java, Go
Tools: Git, GitHub, Linux, VS Code
Deployment: Vercel`
          },
          {
            id: `neof-stats`,
            type: 'success',
            text: `
Developer Stats
-------------------------
Coding Mode: Active
Bug Fix Rate: 90%
Stack Overflow Usage: Moderate
Dark Mode Dependency: Critical
Coffee Consumption: High
Sleep Cycle: Undefined`
          },
          {
            id: `neof-objs`,
            type: 'info',
            text: `
Current Objectives
-------------------------
- Master DSA in Java
- Learn Advanced Backend Systems
- Improve System Design Skills
- Build Open Source Projects
- Explore Golang Development`
          },
          {
            id: `neof-env`,
            type: 'system',
            text: `
Favorite Environment
-------------------------
Editor: VS Code
Terminal: Warp / Bash / Zsh
OS Preference: Linux
Theme: Cyberpunk Dark`
          },
          {
            id: `neof-status-sub`,
            type: 'success',
            text: `
Status
-------------------------
Portfolio Status: Online
Learning Status: In Progress
Motivation: Stable
sudo hire-me: Enabled`
          },
          {
            id: `colors-sw`,
            type: 'isHtml' as any,
            isHtml: true,
            text: `
<div class="flex gap-2.5 mt-3">
  <div class="h-4 w-10 bg-slate-800 border border-neutral-700"></div>
  <div class="h-4 w-10 bg-emerald-500 border border-emerald-400"></div>
  <div class="h-4 w-10 bg-indigo-500 border border-indigo-400"></div>
  <div class="h-4 w-10 bg-cyan-500 border border-cyan-400"></div>
  <div class="h-4 w-10 bg-pink-500 border border-pink-400"></div>
  <div class="h-4 w-10 bg-amber-500 border border-amber-400"></div>
</div>
            `
          }
        ];
        break;

      case 'sudo':
        if (arg === 'hire-me') {
          setMatrixActive(true);
          setInputValue('');
          // Play special hack confirmation sounds
          if (soundEnabled) playTerminalSound('boot', soundEnabled);
          setTimeout(() => {
            setMatrixActive(false);
            setTerminalLines(prev => [
              ...prev,
              { id: `sudo-in-${Date.now()}`, type: 'input', text: `${getPromptPrefix()}sudo hire-me` },
              { id: `sudo-1`, type: 'success', text: `===============================================================` },
              { id: `sudo-2`, type: 'success', text: `🔑 SECURITY PARADIGM DECRYPTED! OPTIMIZING WORKSPACE... [ 100% ]` },
              { id: `sudo-3`, type: 'info', text: `📜 OFFICIALLY ISSUING OFFER LETTER CODE BLOCK:` },
              { id: `sudo-4`, type: 'system', text: `Congratulations! Raunak Kushwaha has been successfully onboarded.` },
              { id: `sudo-5`, type: 'system', text: `Squad Capability unlocked: MERN Full Stack, REST APIs, and Responsive UI Design.` },
              { id: `sudo-6`, type: 'success', text: `To complete final authorization, write standard telemetry packets to:` },
              { id: `sudo-7`, type: 'success', text: `📧 Direct pipeline mailto: <a href="mailto:${PERSONAL_INFO.email}" class="font-bold underline">${PERSONAL_INFO.email}</a>`, isHtml: true },
              { id: `sudo-8`, type: 'success', text: `===============================================================` }
            ]);
          }, 3500);
          return;
        } else {
          outputLines = [{ id: `sudo-err`, type: 'error', text: `[sudo] password for raunak: \nPermission denied. Hint: type 'sudo hire-me' to gain core credentials.` }];
          playTerminalSound('error', soundEnabled);
        }
        break;

      // File system utilities
      case 'ls':
        const currentDirectory = getDirByPath(currentPath);
        if (currentDirectory && currentDirectory.children) {
          const contents = Object.entries(currentDirectory.children).map(([name, node]) => {
            if (node.type === 'directory') {
              return `<span class="text-sky-400 font-bold font-mono">${name}/</span>`;
            }
            return `<span class="term-text font-mono">${name}</span>`;
          });
          
          outputLines = [
            { id: `ls-${Date.now()}`, type: 'success', text: `Directory: ${currentPath}` },
            { id: `ls-cnt-${Date.now()}`, type: 'isHtml' as any, isHtml: true, text: `<div class="grid grid-cols-2 sm:grid-cols-4 gap-2 py-1">${contents.join('')}</div>` }
          ];
        } else {
          outputLines = [{ id: `ls-err`, type: 'error', text: `ls: current directory mapping error` }];
        }
        break;

      case 'cd':
        if (!arg) {
          // cd without arguments points back to root
          setCurrentPath('/');
          outputLines = [{ id: `cd-rt`, type: 'system', text: `Navigated back to system '/' root.` }];
        } else if (arg === '..') {
          if (currentPath === '/') {
            // Already at root
            outputLines = [{ id: `cd-noop`, type: 'system', text: `Already at system '/' root partition.` }];
          } else {
            const segments = currentPath.split('/').filter(Boolean);
            segments.pop();
            const parent = '/' + segments.join('/');
            setCurrentPath(parent);
            outputLines = [{ id: `cd-up`, type: 'system', text: `Navigated to directory '${parent || '/'}'` }];
          }
        } else if (arg === '.') {
          // No-op
          outputLines = [];
        } else {
          const currentDir = getDirByPath(currentPath);
          if (currentDir && currentDir.children) {
            const targetNode = currentDir.children[arg];
            if (!targetNode) {
              outputLines = [{ id: `cd-nf`, type: 'error', text: `-bash: cd: ${arg}: No such subdirectory file found.` }];
              playTerminalSound('error', soundEnabled);
            } else if (targetNode.type === 'file') {
              outputLines = [{ id: `cd-f`, type: 'error', text: `-bash: cd: ${arg}: It is a readable text document, not a directory. Use 'cat ${arg}' to review.` }];
              playTerminalSound('error', soundEnabled);
            } else {
              const fullNewPath = (currentPath === '/' ? '' : currentPath) + '/' + arg;
              setCurrentPath(fullNewPath);
              outputLines = [{ id: `cd-suc`, type: 'system', text: `Navigated inside [${fullNewPath}] directory.` }];
            }
          }
        }
        break;

      case 'cat':
        if (!arg) {
          outputLines = [{ id: `cat-err1`, type: 'error', text: `cat: missing argument. Syntax: 'cat <filename>'` }];
          playTerminalSound('error', soundEnabled);
        } else {
          const activeDir = getDirByPath(currentPath);
          if (activeDir && activeDir.children) {
            const fileObj = activeDir.children[arg];
            if (!fileObj) {
              outputLines = [{ id: `cat-err2`, type: 'error', text: `cat: ${arg}: No such text file within current partition path directory.` }];
              playTerminalSound('error', soundEnabled);
            } else if (fileObj.type === 'directory') {
              outputLines = [{ id: `cat-err3`, type: 'error', text: `cat: ${arg}: Is a relative subdirectory path. Use 'cd ${arg}' to explore.` }];
              playTerminalSound('error', soundEnabled);
            } else {
              outputLines = [
                { id: `cat-hd-${Date.now()}`, type: 'info', text: `▸ RENDER_FILE: ~${currentPath === '/' ? '' : currentPath}/${arg}` },
                { id: `cat-cn-${Date.now()}`, type: 'system', text: fileObj.content }
              ];
            }
          }
        }
        break;

      default:
        outputLines = [
          { id: `err-${Date.now()}`, type: 'error', text: `-bash: command not found: '${command}'. Type 'help' to review valid interactive instructions.` }
        ];
        playTerminalSound('error', soundEnabled);
        break;
    }

    setTerminalLines(prev => [...prev, inputLine, ...outputLines]);
    setInputValue('');
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    parseCommand(inputValue);
  };

  const getPromptPrefix = () => {
    const formattedDir = currentPath === '/' ? '~' : `~${currentPath}`;
    return `raunak@portfolio:${formattedDir}$ `;
  };

  // Quick helper chip clicker
  const handleChipClick = (cmd: string) => {
    setInputValue(cmd);
    parseCommand(cmd);
  };

  // Matrix waterfall animation screen
  if (matrixActive) {
    return <MatrixCodeWaterfalls onComplete={() => setMatrixActive(false)} />;
  }

  return (
    <div 
      onClick={handleTerminalClick}
      className={`min-h-screen ${currentTheme.className} text-sm font-mono flex flex-col items-center justify-center p-3 select-none crt-effect`}
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.1)_0%,rgba(0,0,0,0.92)_100%)] pointer-events-none z-0" />
      <div className="absolute inset-0 bg-neutral-950/25 pointer-events-none z-0 scanline" />

      {/* Main Terminal Window Frame Container */}
      <div 
        className="w-full max-w-5xl h-[88vh] flex flex-col border border-neutral-800 rounded-lg term-bg term-box-glow overflow-hidden relative z-10 flicker"
      >
        {/* Terminal Header Chrome Border */}
        <div className="flex items-center justify-between bg-neutral-900 border-b border-neutral-800 px-4 py-3 select-none">
          {/* Linux window buttons */}
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded-full bg-[#ff5f56] flex items-center justify-center text-[8px] text-neutral-900 text-opacity-0 hover:text-opacity-100 font-bold transition">×</span>
            <span className="w-3.5 h-3.5 rounded-full bg-[#ffbd2e] flex items-center justify-center text-[8px] text-neutral-900 text-opacity-0 hover:text-opacity-100 font-bold transition">−</span>
            <span className="w-3.5 h-3.5 rounded-full bg-[#27c93f] flex items-center justify-center text-[8px] text-neutral-900 text-opacity-0 hover:text-opacity-100 font-bold transition">+</span>
            <div className="flex items-center gap-1.5 ml-3">
              <span className="text-[11px] text-neutral-500 max-sm:hidden">Active Path:</span>
              <span className="text-[11px] term-accent-text font-bold bg-neutral-950 px-2 py-0.5 rounded border border-neutral-800">{currentPath}</span>
            </div>
          </div>

          <div className="text-xs text-neutral-400 font-bold tracking-wider text-center flex items-center gap-1.5 select-none font-mono">
            <TermIcon className="w-4 h-4 term-text" />
            <span className="max-sm:hidden">raunak@portfolio:</span>
            <span className="term-accent-text">{currentPath}</span>
          </div>

          {/* Quick utility controllers */}
          <div className="flex items-center gap-3">
            {/* Clock */}
            <div className="flex items-center gap-1.5 text-xs text-neutral-500 max-md:hidden">
              <Clock className="w-3.5 h-3.5" />
              <span>{currentTimeStr}</span>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setSoundEnabled(!soundEnabled);
                playTerminalSound('keypress', !soundEnabled);
              }}
              title="Toggle Keyboard sounds synth"
              className="text-neutral-400 hover:text-white transition bg-neutral-950 p-1.5 rounded border border-neutral-800 flex items-center justify-center cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 term-text" /> : <VolumeX className="w-3.5 h-3.5 text-neutral-600" />}
            </button>

            {/* Clear shortcut */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setTerminalLines([]);
                playTerminalSound('keypress', soundEnabled);
              }}
              title="Clear Terminal outputs"
              className="text-neutral-400 hover:text-white transition bg-neutral-950 p-1.5 rounded border border-neutral-800 flex items-center justify-center cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-orange-400" />
            </button>
          </div>
        </div>

        {/* Floating Quick Action Dashboard / Header */}
        <div className="bg-neutral-950/60 border-b border-neutral-900/45 px-4 py-2 flex flex-wrap justify-between items-center gap-2 select-none z-10 text-xs">
          <div className="flex items-center gap-2 text-neutral-400">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span className="font-bold text-neutral-500">Telemetry:</span>
            <span className="text-neutral-300 max-sm:hidden">MERN Core Node Online</span>
          </div>
          <div className="flex items-center gap-2">
            <Palette className="w-3.5 h-3.5 text-indigo-400" />
            <div className="flex gap-1.5">
              {THEMES.map((th) => (
                <button
                  key={th.id}
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentTheme(th);
                    playTerminalSound('keypress', soundEnabled);
                  }}
                  title={th.description}
                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold uppercase transition scale-90 ${
                    currentTheme.id === th.id 
                      ? 'bg-neutral-800 text-white border border-neutral-700' 
                      : 'bg-neutral-950 text-neutral-600 border border-transparent hover:text-neutral-300'
                  }`}
                >
                  {th.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Scrollable Output Screen Layer */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4 max-h-[calc(100%-110px)] select-text relative z-10">
          <AnimatePresence>
            {terminalLines.map((line) => {
              if (line.type === 'ascii') {
                return (
                  <pre 
                    key={line.id} 
                    className="term-text font-bold whitespace-pre overflow-x-auto text-[10px] sm:text-xs leading-none select-none term-glow font-mono py-2 opacity-90"
                  >
                    {line.text}
                  </pre>
                );
              }

              if (line.isHtml && line.text) {
                return (
                  <div 
                    key={line.id} 
                    className="term-text font-mono leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: line.text }}
                  />
                );
              }

              // Normal text types
              let colorClass = "term-text opacity-95";
              let prefix = "";

              if (line.type === 'input') {
                colorClass = "text-white font-semibold";
              } else if (line.type === 'error') {
                colorClass = "text-rose-500 font-bold font-mono";
                prefix = "[ERROR] ";
              } else if (line.type === 'success') {
                colorClass = "text-emerald-400 font-semibold font-mono";
              } else if (line.type === 'info') {
                colorClass = "text-indigo-400 font-bold font-mono";
              } else if (line.type === 'system') {
                colorClass = "term-accent-text font-medium opacity-90";
              }

              return (
                <motion.div
                  key={line.id}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15 }}
                  className={`whitespace-pre-wrap font-mono leading-relaxed leading-6 tracking-wide text-xs sm:text-sm ${colorClass}`}
                >
                  {prefix}{line.text}
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div ref={terminalEndRef} />
        </div>

        {/* Suggestion Quick Chips (Highly responsive on mobile architectures) */}
        <div className="mx-4 mb-2 pt-2 border-t border-neutral-900/60 flex items-center gap-2 overflow-x-auto select-none no-scrollbar scroll-smooth">
          <span className="text-[10px] text-neutral-500 font-bold uppercase shrink-0">Chips:</span>
          {['help', 'neofetch', 'projects', 'about', 'skills', 'experience', 'ls', 'sudo hire-me'].map((chip) => (
            <button
              key={chip}
              onClick={(e) => {
                e.stopPropagation();
                handleChipClick(chip);
              }}
              className="px-2 py-1 bg-neutral-950/70 border border-neutral-900 hover:border-neutral-700 term-accent-text hover:text-white rounded text-[10px] cursor-pointer whitespace-nowrap shrink-0 transition"
            >
              {chip === 'ls' ? '📁 ls' : chip === 'sudo hire-me' ? '🔑 sudo hire-me' : `▸ ${chip}`}
            </button>
          ))}
        </div>

        {/* Interactive Shell Prompt Line */}
        <form 
          onSubmit={handleFormSubmit}
          className="bg-neutral-950 border-t border-neutral-900 px-4 py-3 pb-4 select-none flex items-center gap-1 relative z-20"
        >
          <div className="flex items-center shrink-0">
            <span className="text-emerald-400 shrink-0 select-none font-bold">raunak@portfolio:</span>
            <span className="text-cyan-400 shrink-0 select-none font-bold ml-1">{currentPath === '/' ? '~' : `~${currentPath}`}</span>
            <span className="text-neutral-400 shrink-0 select-none font-bold ml-1">$</span>
          </div>
          
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              // Keyboard physical clicker feedback sound triggers
              if (inputValue.length < e.target.value.length) {
                playTerminalSound('keypress', soundEnabled);
              }
            }}
            onKeyDown={(e) => {
              handleTabCompletion(e);
              handleArrowKeys(e);
            }}
            placeholder="Type 'help' and press [ENTER] to execute..."
            className="flex-1 bg-transparent border-none outline-none ring-0 placeholder-neutral-700 text-white font-mono text-sm ml-2 font-medium"
            autoFocus
            autoComplete="off"
            autoCorrect="off"
            autoCapitalize="off"
            spellCheck="false"
          />

          {/* Trigger action indicators */}
          <button 
            type="submit"
            className="shrink-0 p-1.5 rounded hover:bg-neutral-900 text-neutral-400 hover:text-white transition flex items-center justify-center cursor-pointer"
            title="Execute line"
          >
            <ChevronRight className="w-4 h-4 text-emerald-500 animate-pulse" />
          </button>
        </form>
      </div>

      <div className="mt-4 text-[10px] text-neutral-600 font-mono select-none text-center">
        raunak-portfolio v2.4.0 • Designed with pixel integrity • Standard Port: 3000
      </div>
    </div>
  );
}

// Custom full-screen binary matrix rainfall animation for easter egg triggers
interface MatrixCodeWaterfallsProps {
  onComplete: () => void;
}

const MatrixCodeWaterfalls = ({ onComplete }: MatrixCodeWaterfallsProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&*+-/\\%=[]{}";
    const fontSize = 16;
    const columns = canvas.width / fontSize;

    const rainDrops: number[] = [];
    for (let x = 0; x < columns; x++) {
      rainDrops[x] = 1;
    }

    const draw = () => {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.fillStyle = '#00ff88';
      ctx.font = fontSize + 'px monospace';

      for (let i = 0; i < rainDrops.length; i++) {
        const text = alphabet.charAt(Math.floor(Math.random() * alphabet.length));
        ctx.fillText(text, i * fontSize, rainDrops[i] * fontSize);

        if (rainDrops[i] * fontSize > canvas.height && Math.random() > 0.975) {
          rainDrops[i] = 0;
        }
        rainDrops[i]++;
      }
    };

    const interval = setInterval(draw, 30);

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', handleResize);

    return () => {
      clearInterval(interval);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center font-mono select-none">
      <canvas ref={canvasRef} className="absolute inset-0 z-0" />
      <div className="relative z-10 text-center space-y-4 max-w-lg p-6 bg-black/80 rounded-xl border border-emerald-500/30 shadow-[0_0_50px_rgba(0,255,136,0.2)]">
        <h2 className="text-xl sm:text-2xl font-black text-emerald-400 animate-pulse tracking-widest flex items-center justify-center gap-2">
          <Sparkles className="w-6 h-6 animate-spin text-emerald-400" />
          DECRYPTING HIRED ENGINE
        </h2>
        <p className="text-xs text-emerald-500/90 leading-relaxed font-mono">
          Handshaking secured pipeline block protocols...<br />
          Authorizing Raunak Kushwaha as primary engineer...<br />
          Injecting developer talent schemas into squad profiles...
        </p>

        <div className="flex justify-center py-2">
          <div className="h-2 w-48 bg-emerald-950/50 rounded-full overflow-hidden border border-emerald-500/20">
            <motion.div 
              className="h-full bg-emerald-400 rounded-full"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: 3.2 }}
            />
          </div>
        </div>
        
        <p className="text-[10px] text-neutral-500">Wait for terminal encryption alignment sequence...</p>
      </div>
    </div>
  );
};
