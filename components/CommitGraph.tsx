'use client';

import React, { useMemo } from 'react';
import {
  Background,
  BackgroundVariant,
  Controls,
  ReactFlow,
} from '@xyflow/react';
import { buildFlowGraph } from '@/engine/layout';
import { useGitStore } from '@/store/gitStore';
import { CommitNode } from './CommitNode';

const nodeTypes = {
  commitNode: CommitNode,
};

export function CommitGraph() {
  const state = useGitStore((s) => s.state);

  const { nodes, edges } = useMemo(() => buildFlowGraph(state), [state]);

  return (
    <div className="relative w-full h-[460px] lg:h-[520px] rounded-[1.75rem] bg-white border border-[#E5E1DA] overflow-hidden shadow-sm">
      {/* Legend Pill */}
      <div className="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-3 px-3.5 py-2 rounded-full bg-[#F6F4F0]/90 backdrop-blur border border-[#E5E1DA] text-[11px] font-medium text-[#57544F]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#111111]" />
          Active Commit
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#FF5200]" />
          HEAD / Stickman
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full border border-dashed border-[#9E9992]" />
          Unreachable
        </span>
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.45 }}
        minZoom={0.4}
        maxZoom={1.6}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={22}
          size={1.2}
          color="#D8D3CA"
        />
        <Controls className="!bg-white !border-[#E5E1DA] !rounded-xl !shadow-sm" />
      </ReactFlow>
    </div>
  );
}
