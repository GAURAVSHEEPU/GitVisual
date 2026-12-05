import { CommandResult, GitState } from '@/types/git';
import { createCommitId, getHeadCommitId, resolveRef } from './helpers';

export function revertCommit(state: GitState, targetRef: string): CommandResult {
  const targetId = resolveRef(state, targetRef);
  if (!targetId || !state.commits[targetId]) {
    return {
      state,
      output: `fatal: bad revision '${targetRef}'`,
      explanation: `Could not resolve "${targetRef}" to a commit to revert.`,
      action: 'error',
      isError: true,
    };
  }

  const targetCommit = state.commits[targetId];
  const parentId = getHeadCommitId(state);
  const newId = createCommitId(state.nextIdCounter);

  // Restore files from target's parent if available, otherwise keep current snapshot with revert marker
  const revertedSnapshot = {
    ...state.commits[parentId]?.filesSnapshot,
    [`reverted_${targetId}.txt`]: `Reverted "${targetCommit.message}" (${targetId})`,
  };

  const revertNode = {
    id: newId,
    message: `Revert "${targetCommit.message}"`,
    parents: [parentId],
    timestamp: state.nextIdCounter,
    filesSnapshot: revertedSnapshot,
  };

  const nextBranches = { ...state.branches };
  if (state.head.type === 'branch') {
    nextBranches[state.head.ref] = newId;
  }

  const nextHead =
    state.head.type === 'branch'
      ? state.head
      : { type: 'detached' as const, commitId: newId };

  const explanation = `Reverted commit ${targetId} by creating a brand-new inverse commit ${newId} on top of ${parentId}. Unlike reset, history is preserved safely!`;

  return {
    state: {
      ...state,
      commits: {
        ...state.commits,
        [newId]: revertNode,
      },
      commitOrder: [...state.commitOrder, newId],
      branches: nextBranches,
      head: nextHead,
      workingTree: { ...revertedSnapshot },
      stagingArea: { ...revertedSnapshot },
      lastAction: 'revert',
      lastExplanation: explanation,
      nextIdCounter: state.nextIdCounter + 1,
    },
    output: `[${state.head.type === 'branch' ? state.head.ref : 'HEAD'} ${newId}] ${revertNode.message}`,
    explanation,
    action: 'revert',
  };
}
