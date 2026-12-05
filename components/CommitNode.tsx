'use client';

import React from 'react';
import { Handle, NodeProps, Position } from '@xyflow/react';
import { motion } from 'framer-motion';
import { GitMerge } from 'lucide-react';
import { CommitFlowNodeData } from '@/engine/layout';
import { useGitStore } from '@/store/gitStore';
import { StickmanActor } from './StickmanActor';

export function CommitNode({ data }: NodeProps) {
  const nodeData = data as CommitFlowNodeData;
  const runCommand = useGitStore((s) => s.runCommand);
  const {
    commitId,
    message,
    branches,
    isHead,
    isDetachedHead,
    isReachable,
    isMerge,
    lastAction,
  } = nodeData;

  return (
    <div className="relative">
      {/* Animated Stickman HEAD Actor floating above the active commit */}
      {isHead && (
        <motion.div
          initial={{ y: -14, opacity: 0, scale: 0.8 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          className="absolute -top-24 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-20"
        >
          <div className="w-20 h-20">
            <StickmanActor action={lastAction} variant="badge" />
          </div>
          <span className="px-2.5 py-0.5 -mt-2 rounded-full bg-[#FF5200] text-white text-[10px] font-mono font-bold tracking-wider shadow-md">
            {isDetachedHead ? 'HEAD (detached)' : 'HEAD'}
          </span>
        </motion.div>
      )}

      {/* Commit Card — 3D tactile, click to checkout */}
      <motion.div
        initial={{ scale: 0.88, opacity: 0 }}
        animate={{ scale: 1, opacity: isReachable ? 1 : 0.45 }}
        whileHover={{ y: -4, scale: 1.04 }}
        whileTap={{ y: 1, scale: 0.97 }}
        onClick={() => runCommand(`git checkout ${commitId}`)}
        title={`Click to checkout ${commitId}`}
        transition={{ type: 'spring', stiffness: 320, damping: 22 }}
        className={`w-[176px] rounded-2xl px-3.5 py-2.5 border transition-all cursor-pointer ${
          isHead
            ? 'bg-[#111111] text-white border-[#FF5200] shadow-[0_14px_30px_-8px_rgba(255,82,0,0.5),0_4px_0_0_#C93F00]'
            : isReachable
              ? 'bg-white text-[#111111] border-[#E2DFD9] shadow-[0_10px_24px_-10px_rgba(17,17,17,0.18),0_4px_0_0_#E2DFD9]'
              : 'bg-[#F0EDE7] text-[#7A7670] border-dashed border-[#C8C3BC]'
        }`}
      >
        <Handle
          type="target"
          position={Position.Left}
          className="!w-2 !h-2 !bg-[#FF5200] !border-0"
        />

        <div className="flex items-center justify-between gap-1.5">
          <span
            className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${
              isHead
                ? 'bg-white/10 text-[#FF8A3D]'
                : 'bg-[#F6F4F0] text-[#57544F]'
            }`}
          >
            {commitId}
          </span>
          {isMerge && (
            <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-[#FF5200]">
              <GitMerge className="w-3 h-3" />
              merge
            </span>
          )}
        </div>

        <p className="text-xs font-semibold truncate mt-1.5" title={message}>
          {message}
        </p>

        {/* Branch Pointers */}
        {branches.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {branches.map((b) => (
              <span
                key={b}
                className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full ${
                  isHead
                    ? 'bg-[#FF5200] text-white'
                    : 'bg-[#111111] text-white'
                }`}
              >
                {b}
              </span>
            ))}
          </div>
        )}

        <Handle
          type="source"
          position={Position.Right}
          className="!w-2 !h-2 !bg-[#111111] !border-0"
        />
      </motion.div>
    </div>
  );
}
