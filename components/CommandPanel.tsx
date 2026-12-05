'use client';

import React, { useState } from 'react';
import {
  GitBranch,
  GitCommit,
  GitMerge,
  History,
  Redo2,
  RotateCcw,
  Trash2,
  Undo2,
} from 'lucide-react';
import { useGitStore } from '@/store/gitStore';
import { Tilt3DCard } from './Tilt3DCard';

export function CommandPanel() {
  const state = useGitStore((s) => s.state);
  const past = useGitStore((s) => s.past);
  const future = useGitStore((s) => s.future);
  const runCommand = useGitStore((s) => s.runCommand);
  const undo = useGitStore((s) => s.undo);
  const redo = useGitStore((s) => s.redo);
  const resetRepository = useGitStore((s) => s.resetRepository);

  const [branchInput, setBranchInput] = useState('feature');
  const [commitMsg, setCommitMsg] = useState('Update module');

  const branchNames = Object.keys(state.branches);
  const currentBranch =
    state.head.type === 'branch' ? state.head.ref : null;
  const otherBranches = branchNames.filter((b) => b !== currentBranch);

  return (
    <Tilt3DCard
      intensity={5}
      className="rounded-[1.75rem] bg-white border border-[#E5E1DA] p-5 space-y-4 shadow-[0_16px_38px_-18px_rgba(17,17,17,0.16)]"
    >
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#66635E]">
            Quick Controls
          </span>
          <h3 className="text-base font-bold text-[#111111]">
            Trigger Stickman Actions
          </h3>
        </div>

        {/* Undo / Redo / Reset Repo */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={undo}
            disabled={past.length === 0}
            title="Undo"
            className="p-2 rounded-full border border-[#E2DFD9] hover:border-[#111111] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={redo}
            disabled={future.length === 0}
            title="Redo"
            className="p-2 rounded-full border border-[#E2DFD9] hover:border-[#111111] disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Redo2 className="w-4 h-4" />
          </button>
          <button
            onClick={resetRepository}
            title="Reset Playground"
            className="p-2 rounded-full border border-[#E2DFD9] hover:border-[#FF5200] hover:text-[#FF5200] transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Commit Row */}
      <div className="flex gap-2">
        <input
          type="text"
          value={commitMsg}
          onChange={(e) => setCommitMsg(e.target.value)}
          placeholder="Commit message..."
          className="flex-1 px-3.5 py-2 rounded-full bg-[#F6F4F0] border border-[#E2DFD9] text-xs font-medium outline-none focus:border-[#FF5200]"
        />
        <button
          onClick={() => runCommand(`git commit -m "${commitMsg || 'Update'}"`)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#FF5200] hover:bg-[#E04800] text-white text-xs font-semibold transition-all cursor-pointer shrink-0"
        >
          <GitCommit className="w-3.5 h-3.5" />
          <span>Commit</span>
        </button>
      </div>

      {/* Branch Row */}
      <div className="flex gap-2">
        <input
          type="text"
          value={branchInput}
          onChange={(e) => setBranchInput(e.target.value)}
          placeholder="Branch name..."
          className="flex-1 px-3.5 py-2 rounded-full bg-[#F6F4F0] border border-[#E2DFD9] text-xs font-medium outline-none focus:border-[#111111]"
        />
        <button
          onClick={() =>
            runCommand(`git checkout -b ${branchInput || 'feature'}`)
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] hover:bg-[#2A2A2A] text-white text-xs font-semibold transition-all cursor-pointer shrink-0"
        >
          <GitBranch className="w-3.5 h-3.5" />
          <span>Checkout -b</span>
        </button>
      </div>

      {/* Switch & Merge Pills */}
      {branchNames.length > 0 && (
        <div className="space-y-2 pt-1">
          <div className="text-[11px] font-semibold text-[#66635E]">
            Switch Branch:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {branchNames.map((b) => (
              <button
                key={b}
                onClick={() => runCommand(`git checkout ${b}`)}
                className={`px-3 py-1 rounded-full text-xs font-mono font-semibold transition-all cursor-pointer ${
                  currentBranch === b
                    ? 'bg-[#FF5200] text-white'
                    : 'bg-[#F6F4F0] border border-[#E2DFD9] text-[#111111] hover:border-[#111111]'
                }`}
              >
                {b}
              </button>
            ))}
          </div>
        </div>
      )}

      {otherBranches.length > 0 && (
        <div className="space-y-2">
          <div className="text-[11px] font-semibold text-[#66635E]">
            Merge into {currentBranch ?? 'HEAD'}:
          </div>
          <div className="flex flex-wrap gap-1.5">
            {otherBranches.map((b) => (
              <button
                key={b}
                onClick={() => runCommand(`git merge ${b}`)}
                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-[#111111]/20 hover:bg-[#111111] hover:text-white text-xs font-semibold transition-all cursor-pointer"
              >
                <GitMerge className="w-3 h-3 text-[#FF5200]" />
                <span>merge {b}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Reset & Revert Actions */}
      <div className="pt-2 border-t border-[#E5E1DA] flex flex-wrap gap-1.5">
        <button
          onClick={() => runCommand('touch patch.ts')}
          className="px-3 py-1.5 rounded-full bg-[#F6F4F0] hover:bg-[#EAE5DC] text-[11px] font-semibold transition-colors cursor-pointer"
        >
          + Modify File
        </button>
        <button
          onClick={() => runCommand('git add .')}
          className="px-3 py-1.5 rounded-full bg-[#F6F4F0] hover:bg-[#EAE5DC] text-[11px] font-semibold transition-colors cursor-pointer"
        >
          git add .
        </button>
        <button
          onClick={() => runCommand('git reset --soft HEAD~1')}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F6F4F0] hover:bg-[#EAE5DC] text-[11px] font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          reset --soft
        </button>
        <button
          onClick={() => runCommand('git reset --mixed HEAD~1')}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F6F4F0] hover:bg-[#EAE5DC] text-[11px] font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          reset --mixed
        </button>
        <button
          onClick={() => runCommand('git reset --hard HEAD~1')}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F6F4F0] hover:bg-red-50 hover:text-red-600 text-[11px] font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          reset --hard
        </button>
        <button
          onClick={() => runCommand('git revert HEAD')}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-[#F6F4F0] hover:bg-[#EAE5DC] text-[11px] font-semibold transition-colors cursor-pointer"
        >
          <History className="w-3 h-3" />
          revert HEAD
        </button>
      </div>
    </Tilt3DCard>
  );
}
