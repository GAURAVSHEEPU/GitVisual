import { CommandResult, GitState } from '@/types/git';
import { createCommitId, getHeadCommitId } from './helpers';

export function simulateModifyFile(
  state: GitState,
  filename = 'feature.ts',
  content?: string
): CommandResult {
  const nextContent =
    content ?? `// updated at step ${state.nextIdCounter}\nexport const v = ${state.nextIdCounter};`;
  const nextState: GitState = {
    ...state,
    workingTree: {
      ...state.workingTree,
      [filename]: nextContent,
    },
    lastAction: 'stage',
    lastExplanation: `Modified "${filename}" in your Working Directory. Run "git add ." to move changes to the Staging Area.`,
  };
  return {
    state: nextState,
    output: `Modified ${filename} in working directory.`,
    explanation: nextState.lastExplanation,
    action: 'stage',
  };
}

export function stageAll(state: GitState): CommandResult {
  const nextState: GitState = {
    ...state,
    stagingArea: { ...state.workingTree },
    lastAction: 'stage',
    lastExplanation:
      'Staged all working directory changes into the Staging Area (Index). They are now ready to be committed.',
  };
  return {
    state: nextState,
    output: 'Staged all changes (working directory -> staging area).',
    explanation: nextState.lastExplanation,
    action: 'stage',
  };
}

export function createCommit(
  state: GitState,
  message: string,
  autoStage = false
): CommandResult {
  const parentId = getHeadCommitId(state);
  const newId = createCommitId(state.nextIdCounter);
  const snapshot = autoStage
    ? {
        ...state.workingTree,
        [`change_${state.nextIdCounter}.ts`]: `// ${message}`,
      }
    : { ...state.stagingArea };

  const newCommit = {
    id: newId,
    message: message || `Commit #${state.nextIdCounter}`,
    parents: [parentId],
    timestamp: state.nextIdCounter,
    filesSnapshot: snapshot,
  };

  const nextBranches = { ...state.branches };
  if (state.head.type === 'branch') {
    nextBranches[state.head.ref] = newId;
  }

  const nextHead =
    state.head.type === 'branch'
      ? state.head
      : { type: 'detached' as const, commitId: newId };

  const targetDesc =
    state.head.type === 'branch'
      ? `Branch "${state.head.ref}" and HEAD moved forward`
      : 'Detached HEAD moved forward (no branch updated)';

  const explanation = `Created commit ${newId} ("${newCommit.message}") with parent ${parentId}. ${targetDesc}.`;

  const nextState: GitState = {
    ...state,
    commits: {
      ...state.commits,
      [newId]: newCommit,
    },
    commitOrder: [...state.commitOrder, newId],
    branches: nextBranches,
    head: nextHead,
    workingTree: { ...snapshot },
    stagingArea: { ...snapshot },
    lastAction: 'commit',
    lastExplanation: explanation,
    nextIdCounter: state.nextIdCounter + 1,
  };

  return {
    state: nextState,
    output: `[${state.head.type === 'branch' ? state.head.ref : 'detached HEAD'} ${newId}] ${newCommit.message}`,
    explanation,
    action: 'commit',
  };
}
