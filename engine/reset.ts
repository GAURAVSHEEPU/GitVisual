import { CommandResult, GitState } from '@/types/git';
import { resolveRef } from './helpers';

export type ResetMode = 'soft' | 'mixed' | 'hard';

export function resetToRef(
  state: GitState,
  targetRef: string,
  mode: ResetMode = 'mixed'
): CommandResult {
  const targetId = resolveRef(state, targetRef);
  if (!targetId || !state.commits[targetId]) {
    return {
      state,
      output: `fatal: ambiguous argument '${targetRef}': unknown revision`,
      explanation: `Could not resolve "${targetRef}" to a commit.`,
      action: 'error',
      isError: true,
    };
  }

  const targetSnapshot = state.commits[targetId].filesSnapshot;
  const nextBranches = { ...state.branches };
  if (state.head.type === 'branch') {
    nextBranches[state.head.ref] = targetId;
  }

  const nextHead =
    state.head.type === 'branch'
      ? state.head
      : { type: 'detached' as const, commitId: targetId };

  let nextStaging = state.stagingArea;
  let nextWorking = state.workingTree;
  let modeDesc = '';

  if (mode === 'soft') {
    modeDesc =
      '--soft moved the branch pointer only. Staging Area and Working Directory kept their current changes.';
  } else if (mode === 'mixed') {
    nextStaging = { ...targetSnapshot };
    modeDesc =
      '--mixed moved the branch pointer and reset the Staging Area to match the target commit, while keeping your Working Directory untouched.';
  } else if (mode === 'hard') {
    nextStaging = { ...targetSnapshot };
    nextWorking = { ...targetSnapshot };
    modeDesc =
      '--hard moved the branch pointer AND overwrote both the Staging Area and Working Directory to match the target commit.';
  }

  const explanation = `Reset (${mode}) to ${targetId}. ${modeDesc} Any commits no longer reachable by a branch are shown dimmed.`;

  return {
    state: {
      ...state,
      branches: nextBranches,
      head: nextHead,
      stagingArea: nextStaging,
      workingTree: nextWorking,
      lastAction: 'reset',
      lastExplanation: explanation,
    },
    output: `HEAD is now at ${targetId} ${state.commits[targetId].message}`,
    explanation,
    action: 'reset',
  };
}
