'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, CheckCircle2, Play } from 'lucide-react';
import { CommitGraph } from '@/components/CommitGraph';
import { ExplanationPanel } from '@/components/ExplanationPanel';
import { Navbar } from '@/components/Navbar';
import { useGitStore } from '@/store/gitStore';

interface Lesson {
  id: string;
  num: string;
  title: string;
  summary: string;
  setup: string[];
  steps: { label: string; command: string }[];
}

const LESSONS: Lesson[] = [
  {
    id: 'commits',
    num: '01',
    title: 'How Commits Move HEAD',
    summary:
      'Every commit creates a new immutable snapshot linked to its parent and advances the active branch pointer.',
    setup: [],
    steps: [
      { label: 'Modify a file', command: 'touch hero.ts' },
      { label: 'Stage changes', command: 'git add .' },
      { label: 'Create commit', command: 'git commit -m "Add hero section"' },
    ],
  },
  {
    id: 'branching',
    num: '02',
    title: 'Branching & Switching',
    summary:
      'Branches are lightweight movable pointers to commits. Switching moves HEAD to the target branch.',
    setup: [],
    steps: [
      { label: 'Create & switch to feature', command: 'git checkout -b feature' },
      { label: 'Commit on feature', command: 'git commit -m "Build feature"' },
      { label: 'Switch back to main', command: 'git checkout main' },
    ],
  },
  {
    id: 'merge',
    num: '03',
    title: '3-Way Merge Commit',
    summary:
      'When two branches diverge, merging combines both histories into a new merge commit with two parents.',
    setup: [
      'git checkout -b feature',
      'git commit -m "Feature work"',
      'git checkout main',
      'git commit -m "Main hotfix"',
    ],
    steps: [
      { label: 'Merge feature into main', command: 'git merge feature' },
    ],
  },
  {
    id: 'reset',
    num: '04',
    title: 'Soft, Mixed & Hard Reset',
    summary:
      'Reset moves the branch pointer backward and optionally resets the Staging Area and Working Directory.',
    setup: [
      'git commit -m "Experimental 1"',
      'touch draft.ts',
      'git add .',
    ],
    steps: [
      { label: 'Soft reset (keeps staged)', command: 'git reset --soft HEAD~1' },
      { label: 'Mixed reset (unstages)', command: 'git reset --mixed HEAD~1' },
      { label: 'Hard reset (clears working)', command: 'git reset --hard HEAD~1' },
    ],
  },
  {
    id: 'revert',
    num: '05',
    title: 'Safe Undo with Revert',
    summary:
      'Unlike reset, git revert creates a new inverse commit so shared history is never rewritten.',
    setup: ['git commit -m "Buggy change"'],
    steps: [
      { label: 'Revert last commit', command: 'git revert HEAD' },
    ],
  },
];

export default function LearnPage() {
  const router = useRouter();
  const loadScenario = useGitStore((s) => s.loadScenario);
  const runCommand = useGitStore((s) => s.runCommand);
  const [activeLessonId, setActiveLessonId] = useState(LESSONS[0].id);
  const [completedSteps, setCompletedSteps] = useState<Record<string, boolean>>({});

  const activeLesson =
    LESSONS.find((l) => l.id === activeLessonId) ?? LESSONS[0];

  const handleSelectLesson = (lesson: Lesson) => {
    setActiveLessonId(lesson.id);
    setCompletedSteps({});
    loadScenario(
      lesson.setup,
      `Lesson ${lesson.num}: ${lesson.title} — ${lesson.summary}`
    );
  };

  const handleRunStep = (idx: number, command: string) => {
    runCommand(command);
    setCompletedSteps((prev) => ({ ...prev, [`${activeLesson.id}-${idx}`]: true }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F4F0] text-[#111111] bg-editorial-grid">
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-6 py-8 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 text-xs font-semibold tracking-[0.2em] uppercase text-[#66635E]">
              <span className="w-6 h-[1.5px] bg-[#FF5200]" />
              <span>Learning Mode</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-1">
              Guided <span className="text-[#FF5200]">Git</span> Missions.
            </h1>
          </div>

          <button
            onClick={() => router.push('/simulator')}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#FF5200] text-white text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
          >
            <span>Open Full Simulator</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Lesson Selector & Steps */}
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-[1.75rem] bg-white border border-[#E5E1DA] p-4 space-y-2 shadow-sm">
              {LESSONS.map((lesson) => {
                const isActive = lesson.id === activeLesson.id;
                return (
                  <button
                    key={lesson.id}
                    onClick={() => handleSelectLesson(lesson)}
                    className={`w-full text-left px-4 py-3 rounded-2xl transition-all flex items-center gap-3 cursor-pointer ${
                      isActive
                        ? 'bg-[#111111] text-white'
                        : 'hover:bg-[#F6F4F0] text-[#111111]'
                    }`}
                  >
                    <span
                      className={`font-mono text-xs font-bold ${
                        isActive ? 'text-[#FF5200]' : 'text-[#66635E]'
                      }`}
                    >
                      {lesson.num}
                    </span>
                    <span className="text-sm font-semibold">{lesson.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Lesson Steps */}
            <div className="rounded-[1.75rem] bg-white border border-[#E5E1DA] p-5 space-y-4 shadow-sm">
              <div>
                <span className="text-[11px] font-mono font-bold text-[#FF5200]">
                  MISSION {activeLesson.num}
                </span>
                <h2 className="text-lg font-bold mt-0.5">{activeLesson.title}</h2>
                <p className="text-xs text-[#66635E] mt-1 leading-relaxed">
                  {activeLesson.summary}
                </p>
              </div>

              <div className="space-y-2.5">
                {activeLesson.steps.map((step, idx) => {
                  const done = completedSteps[`${activeLesson.id}-${idx}`];
                  return (
                    <button
                      key={step.command}
                      onClick={() => handleRunStep(idx, step.command)}
                      className={`w-full text-left p-3 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        done
                          ? 'bg-emerald-50/70 border-emerald-200'
                          : 'bg-[#F6F4F0] border-[#E2DFD9] hover:border-[#FF5200]'
                      }`}
                    >
                      <div>
                        <div className="text-xs font-bold text-[#111111]">
                          {step.label}
                        </div>
                        <div className="font-mono text-[11px] text-[#66635E] mt-0.5">
                          {step.command}
                        </div>
                      </div>
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <span className="w-7 h-7 rounded-full bg-[#FF5200] text-white flex items-center justify-center shrink-0">
                          <Play className="w-3 h-3 fill-current ml-0.5" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Graph & Explanation */}
          <div className="lg:col-span-8 space-y-6">
            <CommitGraph />
            <ExplanationPanel />
          </div>
        </div>
      </main>
    </div>
  );
}
