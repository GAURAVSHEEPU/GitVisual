import dagre from '@dagrejs/dagre';
import { Edge, MarkerType, Node } from '@xyflow/react';
import { GitState, StickmanAction } from '@/types/git';
import { getHeadCommitId, getReachableCommits } from './helpers';

export interface CommitFlowNodeData extends Record<string, unknown> {
  commitId: string;
  message: string;
  branches: string[];
  isHead: boolean;
  isDetachedHead: boolean;
  isReachable: boolean;
  isMerge: boolean;
  lastAction: StickmanAction;
}

const NODE_WIDTH = 176;
const NODE_HEIGHT = 76;

export function buildFlowGraph(state: GitState): {
  nodes: Node<CommitFlowNodeData>[];
  edges: Edge[];
} {
  const g = new dagre.graphlib.Graph();
  g.setDefaultEdgeLabel(() => ({}));
  g.setGraph({
    rankdir: 'LR',
    nodesep: 55,
    ranksep: 95,
    marginx: 40,
    marginy: 40,
  });

  const headCommitId = getHeadCommitId(state);
  const reachable = getReachableCommits(state);

  // Map commitId -> branch names pointing to it
  const branchMap: Record<string, string[]> = {};
  for (const [branchName, cid] of Object.entries(state.branches)) {
    if (!branchMap[cid]) branchMap[cid] = [];
    branchMap[cid].push(branchName);
  }

  for (const id of state.commitOrder) {
    if (state.commits[id]) {
      g.setNode(id, { width: NODE_WIDTH, height: NODE_HEIGHT });
    }
  }

  const edges: Edge[] = [];
  for (const id of state.commitOrder) {
    const commit = state.commits[id];
    if (!commit) continue;
    commit.parents.forEach((parentId, idx) => {
      if (!state.commits[parentId]) return;
      g.setEdge(parentId, id);
      const isBothReachable = reachable.has(id) && reachable.has(parentId);
      const isActiveLine = id === headCommitId || parentId === headCommitId;
      edges.push({
        id: `e-${parentId}-${id}`,
        source: parentId,
        target: id,
        type: 'smoothstep',
        animated: isActiveLine && isBothReachable,
        style: {
          stroke: !isBothReachable
            ? '#C8C3BC'
            : idx === 1
              ? '#FF5200'
              : '#141414',
          strokeWidth: isBothReachable ? 2.5 : 1.5,
          strokeDasharray: !isBothReachable ? '5 5' : undefined,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: !isBothReachable
            ? '#C8C3BC'
            : idx === 1
              ? '#FF5200'
              : '#141414',
        },
      });
    });
  }

  dagre.layout(g);

  const nodes: Node<CommitFlowNodeData>[] = state.commitOrder
    .filter((id) => Boolean(state.commits[id]))
    .map((id) => {
      const commit = state.commits[id];
      const pos = g.node(id);
      const isHead = id === headCommitId;
      return {
        id,
        type: 'commitNode',
        position: {
          x: pos.x - NODE_WIDTH / 2,
          y: pos.y - NODE_HEIGHT / 2,
        },
        data: {
          commitId: commit.id,
          message: commit.message,
          branches: branchMap[id] ?? [],
          isHead,
          isDetachedHead: isHead && state.head.type === 'detached',
          isReachable: reachable.has(id),
          isMerge: commit.parents.length > 1,
          lastAction: isHead ? state.lastAction : 'idle',
        },
      };
    });

  return { nodes, edges };
}
