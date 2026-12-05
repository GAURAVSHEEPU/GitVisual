'use client';

import React from 'react';
import Link from 'next/link';
import { BookOpen } from 'lucide-react';
import { CommandPanel } from '@/components/CommandPanel';
import { CommitGraph } from '@/components/CommitGraph';
import { ExplanationPanel } from '@/components/ExplanationPanel';
import { GitTerminal } from '@/components/GitTerminal';
import { Navbar } from '@/components/Navbar';

export default function SimulatorPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4F0] text-[#111111] bg-editorial-grid">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-6">
        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#66635E]">
              <span className="w-6 h-[1.5px] bg-[#FF5200]" />
              <span>Interactive Git Simulator</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
              Watch <span className="text-[#FF5200]">HEAD</span> in Motion.
            </h1>
          </div>

          <Link
            href="/learn"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E2DFD9] hover:border-[#111111] text-xs font-semibold transition-all self-start sm:self-auto"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#FF5200]" />
            <span>Guided Lessons</span>
          </Link>
        </div>

        {/* Main Workspace Grid */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 cols: Graph + Terminal */}
          <div className="lg:col-span-8 space-y-6">
            <CommitGraph />
            <GitTerminal />
          </div>

          {/* Right 4 cols: Explanation + Quick Controls */}
          <div className="lg:col-span-4 space-y-6">
            <ExplanationPanel />
            <CommandPanel />
          </div>
        </div>
      </main>
    </div>
  );
}
