/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Terminal, Cpu, Info, ShieldCheck, Database, Sliders } from 'lucide-react';
import { playTerminalSound } from '../utils/audio';

interface BootScreenProps {
  onComplete: () => void;
  soundEnabled: boolean;
}

const BOOT_LOGS = [
  { text: "Initializing BIOS v3.55 (Raunak Systems Codebase)...", delay: 100, type: "system" },
  { text: "CPU Frequency: 4.20 GHz | Memory Capacity: 32 GB RAM...", delay: 200, type: "info" },
  { text: "Loading Linux kernel 6.9.1-raunak-portfolio-v2.0...", delay: 150, type: "system" },
  { text: "Mounting partition: rootfs (/dev/sda2) in Read-Write mode... [ OK ]", delay: 180, type: "success" },
  { text: "Validating filesystem structure...", delay: 150, type: "info" },
  { text: "Found Virtual File Nodes: 'about.txt', 'skills.txt', 'contact.txt', 'projects/'... [ CORRUPTED: NO ]", delay: 120, type: "success" },
  { text: "Setting up custom environmental theme engines...", delay: 200, type: "system" },
  { text: "Spawning sub-processes: TerminalSuggestions, ArrowCacheSystem, AutocompleteIndexer...", delay: 150, type: "info" },
  { text: "Checking network gateways for raunakush00@gmail.com...", delay: 120, type: "info" },
  { text: "Redirected to Secure Port: 3000.", delay: 100, type: "success" },
  { text: "Initializing interactive developer CLI dashboard v2.0...", delay: 250, type: "success" },
  { text: "Starting shell: /bin/zsh (Raunak Terminal). Ready.", delay: 300, type: "system" }
];

export default function BootScreen({ onComplete, soundEnabled }: BootScreenProps) {
  const [logs, setLogs] = useState<string[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'info' | 'loading' | 'completed'>('info');

  // Trigger boot chime
  useEffect(() => {
    if (soundEnabled) {
      setTimeout(() => {
        playTerminalSound('boot', soundEnabled);
      }, 300);
    }
  }, [soundEnabled]);

  // Handle line loading sequence
  useEffect(() => {
    if (currentIdx < BOOT_LOGS.length) {
      const log = BOOT_LOGS[currentIdx];
      const timer = setTimeout(() => {
        setLogs((prev) => [...prev, log.text]);
        if (soundEnabled) {
          playTerminalSound('keypress', soundEnabled);
        }
        setCurrentIdx((idx) => idx + 1);
      }, log.delay);
      return () => clearTimeout(timer);
    } else {
      setPhase('loading');
    }
  }, [currentIdx, soundEnabled]);

  // Handle progress bar tracker
  useEffect(() => {
    if (phase === 'loading') {
      const interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setPhase('completed');
            return 100;
          }
          return prev + Math.floor(Math.random() * 15) + 5;
        });
      }, 80);
      return () => clearInterval(interval);
    }
  }, [phase]);

  // Handle boot screen termination
  useEffect(() => {
    if (phase === 'completed') {
      const timer = setTimeout(() => {
        onComplete();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [phase, onComplete]);

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col items-center justify-center font-mono p-4 select-none crt-effect">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,40,20,0.15)_0%,transparent_100%)] scanline pointer-events-none" />
      
      <div className="w-full max-w-2xl bg-black border border-neutral-800 rounded-lg p-6 shadow-2xl relative overflow-hidden flex flex-col h-[480px]">
        {/* Terminal Header */}
        <div className="flex items-center justify-between border-b border-neutral-900 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-emerald-500 animate-pulse" />
            <span className="text-xs text-neutral-400 font-bold uppercase tracking-wider">RaunakCore v4.20 BIOS Setup</span>
          </div>
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-neutral-800" />
            <div className="w-2.5 h-2.5 rounded-full bg-neutral-800" />
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-700 animate-ping" />
          </div>
        </div>

        {/* Boot Terminal Logs Console */}
        <div className="flex-1 overflow-y-auto space-y-2 pr-2 text-xs md:text-sm text-emerald-400/90 leading-relaxed max-h-[320px] scrollbar-thin">
          {logs.map((log, index) => {
            let prefix = "● ";
            if (log.includes("[ OK ]")) prefix = "✔ ";
            if (log.includes("Initialized") || log.includes("Initializing")) prefix = "[★] ";

            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -5 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.15 }}
                className={`${
                  log.includes("[ OK ]") 
                    ? "text-emerald-400 font-medium" 
                    : log.includes("BIOS") 
                    ? "text-indigo-400 font-semibold" 
                    : log.includes("Linux kernel")
                    ? "text-sky-400"
                    : "text-emerald-500/80"
                } flex items-start gap-1`}
              >
                <span className="opacity-60">{prefix}</span>
                <span>{log}</span>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom Loading Progress Bar */}
        <div className="mt-auto pt-4 border-t border-neutral-900 flex flex-col gap-2">
          {phase === 'loading' && (
            <div className="space-y-1">
              <div className="flex justify-between text-xs text-neutral-400 font-mono">
                <span>LOADING ASSETS & GRAPHICS ENGINE...</span>
                <span>{Math.min(progress, 100)}%</span>
              </div>
              <div className="h-2 w-full bg-neutral-900 rounded-full overflow-hidden border border-neutral-800">
                <motion.div 
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${Math.min(progress, 100)}%` }}
                  layout
                />
              </div>
            </div>
          )}

          {phase === 'completed' && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center text-xs text-indigo-400 font-bold tracking-wider animate-pulse flex items-center justify-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4 text-indigo-400" />
              ENVIRONMENT READY. REDIRECTING...
            </motion.div>
          )}

          {phase === 'info' && (
            <div className="flex justify-between items-center text-[10px] text-neutral-500 font-mono">
              <span className="flex items-center gap-1">
                <Info className="w-3 h-3 text-neutral-600" /> Keyboard Bypass: [ESC]
              </span>
              <button 
                onClick={onComplete}
                className="hover:text-neutral-300 underline cursor-pointer hover:bg-neutral-800 px-1.5 py-0.5 rounded transition duration-150"
              >
                Skip Boot Configuration
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
