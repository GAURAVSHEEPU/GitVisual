'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  GitBranch,
  GitCommit,
  GitMerge,
  Play,
  RotateCcw,
  Terminal,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { StickmanActor } from '@/components/StickmanActor';
import { Tilt3DCard } from '@/components/Tilt3DCard';
import { StickmanAction } from '@/types/git';

const HERO_POSES: { label: string; action: StickmanAction; index: string }[] = [
  { label: 'Commit Leap', action: 'commit', index: '01' },
  { label: 'Branch Sprint', action: 'branch', index: '02' },
  { label: 'Merge Pull', action: 'merge', index: '03' },
  { label: 'Reset Rewind', action: 'reset', index: '04' },
];

export default function HomePage() {
  const [heroPoseIdx, setHeroPoseIdx] = useState(0);
  const currentPose = HERO_POSES[heroPoseIdx];

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4F0] text-[#111111] bg-editorial-grid">
      <Navbar />

      <main className="flex-1">
        {/* HERO SECTION */}
        <section className="max-w-7xl mx-auto px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-6 space-y-6"
            >
              <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#66635E]">
                <span className="w-6 h-[1.5px] bg-[#FF5200]" />
                <span>Interactive Git Studio</span>
              </div>

              <h1 className="text-6xl sm:text-7xl xl:text-[5.25rem] font-extrabold tracking-[-0.04em] leading-[0.94] text-[#111111]">
                MAKE
                <br />
                GIT
                <br />
                <span className="text-[#FF5200]">MOVE.</span>
              </h1>

              <p className="text-base sm:text-lg text-[#57544F] max-w-md leading-relaxed">
                An interactive visual playground where an animated Stickman
                brings commits, branches, merges, and resets to life—step by
                step.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  href="/simulator"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#FF5200] hover:bg-[#E04800] text-white font-semibold text-sm shadow-[0_12px_30px_-8px_rgba(255,82,0,0.55)] transition-all hover:scale-[1.02]"
                >
                  <span>Launch Simulator</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  href="/learn"
                  className="inline-flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-white border border-[#E2DFD9] hover:border-[#111111] text-sm font-semibold text-[#111111] transition-all"
                >
                  <span className="w-6 h-6 rounded-full bg-[#111111] text-white flex items-center justify-center">
                    <Play className="w-3 h-3 fill-current ml-0.5" />
                  </span>
                  <span>Learning Mode</span>
                </Link>
              </div>
            </motion.div>

            {/* HERO RIGHT: 3D-feel Stickman in Motion Stage */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="lg:col-span-6 relative"
            >
              <Tilt3DCard
                intensity={11}
                className="relative rounded-[2.25rem] bg-gradient-to-br from-white via-[#FAF8F5] to-[#EFECE6] border border-[#E5E1DA] p-6 sm:p-8 shadow-[0_30px_80px_-25px_rgba(17,17,17,0.18)] overflow-hidden"
              >
                {/* Editorial index marker */}
                <div
                  style={{ transform: 'translateZ(24px)' }}
                  className="absolute right-6 top-7 flex flex-col items-center gap-2 text-xs font-mono text-[#66635E]"
                >
                  <span className="font-bold text-[#111111]">
                    {currentPose.index}
                  </span>
                  <span className="w-px h-10 bg-[#D6D2CA]" />
                  <span>04</span>
                </div>

                {/* Status pill */}
                <div
                  style={{ transform: 'translateZ(30px)' }}
                  className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#111111] text-white text-xs font-medium shadow-md"
                >
                  <span className="w-2 h-2 rounded-full bg-[#FF5200] animate-pulse" />
                  <span>HEAD Actor · {currentPose.label}</span>
                </div>

                <div
                  style={{ transform: 'translateZ(45px)' }}
                  onClick={() =>
                    setHeroPoseIdx((prev) => (prev + 1) % HERO_POSES.length)
                  }
                  title="Click Stickman to cycle motion pose"
                  className="h-72 sm:h-84 flex items-center justify-center my-2 cursor-pointer"
                >
                  <StickmanActor
                    action={currentPose.action}
                    variant="hero"
                    className="w-68 h-68 sm:w-76 sm:h-76"
                  />
                </div>

                {/* Interactive pose switcher */}
                <div
                  style={{ transform: 'translateZ(28px)' }}
                  className="relative z-20 flex flex-wrap items-center justify-center gap-2 pt-2"
                >
                  {HERO_POSES.map((pose, idx) => (
                    <motion.button
                      key={pose.action}
                      whileHover={{ y: -2, scale: 1.04 }}
                      whileTap={{ y: 1, scale: 0.96 }}
                      onClick={() => setHeroPoseIdx(idx)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                        heroPoseIdx === idx
                          ? 'bg-[#FF5200] text-white shadow-[0_6px_16px_rgba(255,82,0,0.4)]'
                          : 'bg-white/95 border border-[#E2DFD9] text-[#57544F] hover:border-[#111111] hover:text-[#111111]'
                      }`}
                    >
                      {pose.label}
                    </motion.button>
                  ))}
                </div>
              </Tilt3DCard>
            </motion.div>
          </div>
        </section>

        {/* ABOUT / CONCEPT SECTION */}
        <section className="max-w-7xl mx-auto px-6 py-16 border-t border-[#E5E1DA]">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left obsidian card with glowing orange sun & stickman silhouette */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-5"
            >
              <div className="relative h-80 rounded-[2rem] bg-[#141414] overflow-hidden p-6 flex flex-col justify-between shadow-xl">
                <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-white text-xs font-medium z-10">
                  <span className="w-2 h-2 rounded-full bg-[#FF5200]" />
                  <span>Visual Engine</span>
                </div>

                {/* Glowing orange sun circle */}
                <motion.div
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute right-8 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-gradient-to-br from-[#FF6A1A] to-[#FF3D00] shadow-[0_0_80px_rgba(255,82,0,0.65)]"
                />

                <div className="relative z-10 flex items-end justify-between">
                  <div className="w-32 h-32 -mb-2">
                    <StickmanActor action="checkout" variant="badge" />
                  </div>
                  <p className="text-xs font-mono text-white/70 max-w-[170px] text-right">
                    git checkout -b feature
                    <br />
                    <span className="text-[#FF8A3D]">HEAD → feature</span>
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Right editorial copy & stats */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="lg:col-span-7 space-y-6"
            >
              <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#66635E]">
                <span className="w-6 h-[1.5px] bg-[#FF5200]" />
                <span>About GitVisual</span>
              </div>

              <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-[1.12]">
                We believe Git is learned through{' '}
                <span className="text-[#FF5200]">motion,</span> not memorization.
              </h2>

              <p className="text-[#57544F] text-base leading-relaxed max-w-xl">
                Instead of guessing what happens when you run{' '}
                <code className="font-mono text-xs bg-white px-2 py-0.5 rounded border border-[#E2DFD9]">
                  git reset --mixed
                </code>{' '}
                or{' '}
                <code className="font-mono text-xs bg-white px-2 py-0.5 rounded border border-[#E2DFD9]">
                  git merge
                </code>
                , watch your Stickman actor leap across commits, move branch
                pointers, and update the three Git trees live.
              </p>

              <div className="grid grid-cols-3 gap-6 pt-4 border-t border-[#E5E1DA]">
                <div>
                  <div className="text-3xl font-extrabold tracking-tight">
                    10+
                  </div>
                  <div className="text-xs text-[#66635E] mt-1">
                    Git Commands
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold tracking-tight">
                    3 Trees
                  </div>
                  <div className="text-xs text-[#66635E] mt-1">
                    Live State Sync
                  </div>
                </div>
                <div>
                  <div className="text-3xl font-extrabold tracking-tight text-[#FF5200]">
                    100%
                  </div>
                  <div className="text-xs text-[#66635E] mt-1">
                    Visual & Interactive
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* STAGGERED FEATURES SECTION */}
        <section className="max-w-7xl mx-auto px-6 py-20 border-t border-[#E5E1DA]">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4 space-y-5">
              <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#66635E]">
                <span className="w-6 h-[1.5px] bg-[#FF5200]" />
                <span>Core Capabilities</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
                From commit to merge —{' '}
                <span className="text-[#FF5200]">see it all.</span>
              </h2>
              <Link
                href="/simulator"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#111111]/20 bg-white hover:bg-[#111111] hover:text-white text-sm font-semibold transition-all"
              >
                <span>Explore Simulator</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="lg:col-span-8 grid sm:grid-cols-3 gap-5">
              {/* Card 1 */}
              <Tilt3DCard
                intensity={12}
                className="rounded-3xl bg-white border border-[#E5E1DA] p-6 flex flex-col justify-between min-h-[270px] shadow-[0_14px_35px_-15px_rgba(17,17,17,0.12)] sm:mt-8"
              >
                <div style={{ transform: 'translateZ(20px)' }}>
                  <div className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center mb-4 shadow-md">
                    <GitCommit className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-lg">Commit &amp; DAG Graph</h3>
                  <p className="text-xs text-[#66635E] mt-2 leading-relaxed">
                    Every commit creates an immutable node with parent links and
                    an animated Stickman stamp.
                  </p>
                </div>
                <div
                  style={{ transform: 'translateZ(14px)' }}
                  className="mt-6 h-16 rounded-2xl bg-gradient-to-r from-[#141414] via-[#2B2B2B] to-[#FF5200] opacity-90 shadow-inner"
                />
              </Tilt3DCard>

              {/* Card 2 */}
              <Tilt3DCard
                intensity={12}
                className="rounded-3xl bg-white border border-[#E5E1DA] p-6 flex flex-col justify-between min-h-[270px] shadow-[0_14px_35px_-15px_rgba(17,17,17,0.12)]"
              >
                <div style={{ transform: 'translateZ(20px)' }}>
                  <div className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center mb-4 shadow-md">
                    <GitBranch className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-lg">Branch &amp; Merge</h3>
                  <p className="text-xs text-[#66635E] mt-2 leading-relaxed">
                    See fast-forward vs 3-way merge commits and watch HEAD
                    sprint across branches.
                  </p>
                </div>
                <div
                  style={{ transform: 'translateZ(14px)' }}
                  className="mt-6 h-16 rounded-2xl bg-gradient-to-tr from-[#0D0D0D] to-[#4A4742] flex items-center justify-end px-4 shadow-inner"
                >
                  <GitMerge className="w-7 h-7 text-[#FF5200]" />
                </div>
              </Tilt3DCard>

              {/* Card 3 */}
              <Tilt3DCard
                intensity={12}
                className="rounded-3xl bg-white border border-[#E5E1DA] p-6 flex flex-col justify-between min-h-[270px] shadow-[0_14px_35px_-15px_rgba(17,17,17,0.12)] sm:mt-4"
              >
                <div style={{ transform: 'translateZ(20px)' }}>
                  <div className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center mb-4 shadow-md">
                    <RotateCcw className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-lg">Reset &amp; Revert</h3>
                  <p className="text-xs text-[#66635E] mt-2 leading-relaxed">
                    Compare --soft, --mixed, and --hard reset across all 3 trees
                    plus safe history-preserving revert.
                  </p>
                </div>
                <div
                  style={{ transform: 'translateZ(14px)' }}
                  className="mt-6 h-16 rounded-2xl bg-[radial-gradient(circle_at_70%_30%,#FF5200,#141414)] shadow-inner"
                />
              </Tilt3DCard>
            </div>
          </div>
        </section>

        {/* SIMPLE PROCESS 01 / 02 / 03 */}
        <section className="max-w-7xl mx-auto px-6 py-20 border-t border-[#E5E1DA]">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-4 flex justify-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                className="w-48 h-48 rounded-full border-[18px] border-[#141414] shadow-[0_0_50px_rgba(255,82,0,0.35)] relative flex items-center justify-center"
              >
                <div className="w-36 h-36 rounded-full border-4 border-[#FF5200]/70" />
              </motion.div>
            </div>

            <div className="lg:col-span-4 space-y-2">
              <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#66635E]">
                <span className="w-6 h-[1.5px] bg-[#FF5200]" />
                <span>How It Works</span>
              </div>
              <h2 className="text-3xl font-bold tracking-tight">
                A Simple Loop.
                <br />
                A Big <span className="text-[#FF5200]">Insight.</span>
              </h2>
            </div>

            <div className="lg:col-span-4 space-y-5">
              {[
                {
                  num: '01',
                  title: 'Run a Command',
                  desc: 'Type in the simulated Git terminal or click a quick action.',
                },
                {
                  num: '02',
                  title: 'Watch Stickman Move',
                  desc: 'The HEAD actor leaps, branches, merges, or rewinds live.',
                },
                {
                  num: '03',
                  title: 'Read the Breakdown',
                  desc: 'Inspect pointer updates and Working / Staging / Repo trees.',
                },
              ].map((step) => (
                <div key={step.num} className="flex items-start gap-4">
                  <span className="w-8 h-8 rounded-full border border-[#D6D2CA] bg-white flex items-center justify-center text-xs font-mono font-bold shrink-0">
                    {step.num}
                  </span>
                  <div>
                    <h4 className="font-bold text-sm">{step.title}</h4>
                    <p className="text-xs text-[#66635E] mt-0.5">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* DARK OBSIDIAN CTA BANNER */}
        <section className="max-w-7xl mx-auto px-6 pb-20">
          <div className="rounded-[2rem] bg-[#0D0D0D] text-white p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 relative overflow-hidden">
            <div className="absolute right-1/4 top-1/2 -translate-y-1/2 w-56 h-56 rounded-full bg-[#FF5200]/20 blur-3xl pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                Let&apos;s Master Git{' '}
                <span className="text-[#FF5200]">Visually</span> Together.
              </h2>
              <p className="text-sm text-white/65 mt-2">
                Jump into the interactive terminal &amp; Stickman commit graph
                now.
              </p>
            </div>
            <Link
              href="/simulator"
              className="relative z-10 inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#FF5200] hover:bg-[#E04800] text-white font-semibold text-sm transition-all shrink-0"
            >
              <Terminal className="w-4 h-4" />
              <span>Open Simulator</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E5E1DA] bg-[#F6F4F0]">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#66635E]">
          <div className="flex items-center gap-2 font-bold text-[#111111]">
            <GitBranch className="w-4 h-4 text-[#FF5200]" />
            <span>GitVisual</span>
          </div>
          <div className="flex items-center gap-6">
            <Link href="/" className="hover:text-[#111111]">
              Home
            </Link>
            <Link href="/simulator" className="hover:text-[#111111]">
              Simulator
            </Link>
            <Link href="/learn" className="hover:text-[#111111]">
              Learn Mode
            </Link>
          </div>
          <span>Learn Git by Visualizing It</span>
        </div>
      </footer>
    </div>
  );
}
