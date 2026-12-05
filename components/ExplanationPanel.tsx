'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Layers, Sparkles } from 'lucide-react';
import { getHeadCommitId } from '@/engine/helpers';
import { useGitStore } from '@/store/gitStore';
import { StickmanActor } from './StickmanActor';
import { Tilt3DCard } from './Tilt3DCard';

export function ExplanationPanel() {
  const state = useGitStore((s) => s.state);
  const headCommitId = getHeadCommitId(state);
  const headCommit = state.commits[headCommitId];

  const workingFiles = Object.keys(state.workingTree);
  const stagedFiles = Object.keys(state.stagingArea);
  const committedFiles = Object.keys(headCommit?.filesSnapshot ?? {});

  return (
    <div className="space-y-4">
      {/* Live Stickman Explanation Card */}
      <Tilt3DCard
        intensity={6}
        className="rounded-[1.75rem] bg-white border border-[#E5E1DA] p-5 shadow-[0_16px_38px_-18px_rgba(17,17,17,0.16)]"
      >
        <motion.div
          key={state.lastExplanation}
          initial={{ opacity: 0.7, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-start gap-4"
        >
          <div
            style={{ transform: 'translateZ(20px)' }}
            className="w-16 h-16 rounded-2xl bg-[#F6F4F0] border border-[#E5E1DA] flex items-center justify-center shrink-0 shadow-inner"
          >
            <StickmanActor
              action={state.lastAction}
              variant="badge"
              className="w-14 h-14"
            />
          </div>
          <div style={{ transform: 'translateZ(14px)' }} className="space-y-1">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FF5200]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Step-by-Step Explanation</span>
            </div>
            <p className="text-sm text-[#111111] font-medium leading-relaxed">
              {state.lastExplanation}
            </p>
          </div>
        </motion.div>
      </Tilt3DCard>

      {/* 3-Tree Inspector (Working Dir / Staging Area / Repository) */}
      <Tilt3DCard
        intensity={6}
        className="rounded-[1.75rem] bg-white border border-[#E5E1DA] p-5 shadow-[0_16px_38px_-18px_rgba(17,17,17,0.16)] space-y-3"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-[#111111]">
            <Layers className="w-4 h-4 text-[#FF5200]" />
            <span>Three-Tree State Inspector</span>
          </div>
          <span className="text-[11px] font-mono text-[#66635E]">
            HEAD: {headCommitId}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="rounded-2xl bg-[#F6F4F0] p-3 border border-[#E5E1DA]">
            <div className="font-semibold text-[11px] text-[#66635E] mb-1.5">
              Working Dir
            </div>
            <div className="font-mono text-[11px] space-y-0.5 text-[#111111]">
              {workingFiles.map((f) => (
                <div key={f} className="truncate">
                  • {f}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#F6F4F0] p-3 border border-[#E5E1DA]">
            <div className="font-semibold text-[11px] text-[#66635E] mb-1.5">
              Staging Area
            </div>
            <div className="font-mono text-[11px] space-y-0.5 text-[#111111]">
              {stagedFiles.map((f) => (
                <div key={f} className="truncate">
                  • {f}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl bg-[#111111] text-white p-3">
            <div className="font-semibold text-[11px] text-[#FF8A3D] mb-1.5">
              Repository
            </div>
            <div className="font-mono text-[11px] space-y-0.5 text-white/85">
              {committedFiles.map((f) => (
                <div key={f} className="truncate">
                  • {f}
                </div>
              ))}
            </div>
          </div>
        </div>
      </Tilt3DCard>
    </div>
  );
}
