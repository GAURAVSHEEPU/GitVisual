import { CommandResult, GitState } from '@/types/git';
import { createCommitId, getHeadCommitId, isAncestor } from './helpers';

export function mergeBranch(state: GitState, sourceBranch: string): CommandResult {
  const source = sourceBranch.trim();
  if (!source) {
    return {
      state,
      output: 'error: specify a branch to merge',
      explanation: 'Usage: git merge <branch-name>',
      action: 'error',
      isError: true,
    };
  }

  const sourceCommitId = state.branches[source];
  if (!sourceCommitId) {
    return {
      state,
      output: `merge: ${source} - not something we can merge`,
      explanation: `Branch "${source}" does not exist.`,
      action: 'error',
      isError: true,
    };
  }

  const headCommitId = getHeadCommitId(state);

  if (headCommitId === sourceCommitId || isAncestor(state, sourceCommitId, headCommitId)) {
    const explanation = `"${source}" (${sourceCommitId}) is already an ancestor of HEAD (${headCommitId}). Already up to date!`;
    return {
      state: {
        ...state,
        lastAction: 'idle',
        lastExplanation: explanation,
      },
      output: 'Already up to date.',
      explanation,
      action: 'idle',
    };
  }

  // Fast-forward merge
  if (isAncestor(state, headCommitId, sourceCommitId)) {
    const nextBranches = { ...state.branches };
    if (state.head.type === 'branch') {
      nextBranches[state.head.ref] = sourceCommitId;
    }
    const nextHead =
      state.head.type === 'branch'
        ? state.head
        : { type: 'detached' as const, commitId: sourceCommitId };

    const snapshot = state.commits[sourceCommitId]?.filesSnapshot ?? {};
    const explanation = `Fast-forward merge! Because ${headCommitId} was a direct ancestor of ${sourceCommitId}, "${
      state.head.type === 'branch' ? state.head.ref : 'HEAD'
    }" simply jumped forward to ${sourceCommitId} with no new merge commit needed.`;

    return {
      state: {
        ...state,
        branches: nextBranches,
        head: nextHead,
        workingTree: { ...snapshot },
        stagingArea: { ...snapshot },
        lastAction: 'merge',
        lastExplanation: explanation,
      },
      output: `Updating ${headCommitId}..${sourceCommitId}\nFast-forward`,
      explanation,
      action: 'merge',
    };
  }

  // 3-way merge commit
  const mergeId = createCommitId(state.nextIdCounter);
  const currentName = state.head.type === 'branch' ? state.head.ref : 'HEAD';
  const mergedSnapshot = {
    ...(state.commits[headCommitId]?.filesSnapshot ?? {}),
    ...(state.commits[sourceCommitId]?.filesSnapshot ?? {}),
  };

  const mergeCommit = {
    id: mergeId,
    message: `Merge branch '${source}' into ${currentName}`,
    parents: [headCommitId, sourceCommitId],
    timestamp: state.nextIdCounter,
    filesSnapshot: mergedSnapshot,
  };

  const nextBranches = { ...state.branches };
  if (state.head.type === 'branch') {
    nextBranches[state.head.ref] = mergeId;
  }

  const nextHead =
    state.head.type === 'branch'
      ? state.head
      : { type: 'detached' as const, commitId: mergeId };

  const explanation = `3-way merge! Created merge commit ${mergeId} combining ${headCommitId} and ${sourceCommitId} (2 parents). "${currentName}" now points to ${mergeId}.`;

  return {
    state: {
      ...state,
      commits: {
        ...state.commits,
        [mergeId]: mergeCommit,
      },
      commitOrder: [...state.commitOrder, mergeId],
      branches: nextBranches,
      head: nextHead,
      workingTree: { ...mergedSnapshot },
      stagingArea: { ...mergedSnapshot },
      lastAction: 'merge',
      lastExplanation: explanation,
      nextIdCounter: state.nextIdCounter + 1,
    },
    output: `Merge made by the 'ort' strategy.\n[${currentName} ${mergeId}] ${mergeCommit.message}`,
    explanation,
    action: 'merge',
  };
}
