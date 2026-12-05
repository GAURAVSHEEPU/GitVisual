import { CommandResult, GitState } from '@/types/git';
import { getHeadCommitId, resolveRef } from './helpers';

export function createBranch(state: GitState, branchName: string): CommandResult {
  const name = branchName.trim();
  if (!name) {
    return {
      state,
      output: 'error: branch name cannot be empty',
      explanation: 'Provide a branch name, e.g. "git branch feature".',
      action: 'error',
      isError: true,
    };
  }
  if (state.branches[name]) {
    return {
      state,
      output: `fatal: a branch named '${name}' already exists`,
      explanation: `Branch "${name}" already exists pointing to ${state.branches[name]}.`,
      action: 'error',
      isError: true,
    };
  }

  const headCommit = getHeadCommitId(state);
  const explanation = `Created branch "${name}" pointing to ${headCommit}. HEAD remains on ${
    state.head.type === 'branch' ? `"${state.head.ref}"` : 'detached HEAD'
  }.`;

  return {
    state: {
      ...state,
      branches: {
        ...state.branches,
        [name]: headCommit,
      },
      lastAction: 'branch',
      lastExplanation: explanation,
    },
    output: `Created branch '${name}' at ${headCommit}.`,
    explanation,
    action: 'branch',
  };
}

export function checkoutTarget(
  state: GitState,
  target: string,
  createNew = false
): CommandResult {
  const clean = target.trim();
  if (!clean) {
    return {
      state,
      output: 'error: missing branch or commit target',
      explanation: 'Specify a branch name or commit ID to switch to.',
      action: 'error',
      isError: true,
    };
  }

  if (createNew) {
    if (state.branches[clean]) {
      return {
        state,
        output: `fatal: a branch named '${clean}' already exists`,
        explanation: `Branch "${clean}" already exists.`,
        action: 'error',
        isError: true,
      };
    }
    const headCommit = getHeadCommitId(state);
    const explanation = `Created branch "${clean}" at ${headCommit} and switched HEAD to "${clean}".`;
    return {
      state: {
        ...state,
        branches: {
          ...state.branches,
          [clean]: headCommit,
        },
        head: { type: 'branch', ref: clean },
        lastAction: 'branch',
        lastExplanation: explanation,
      },
      output: `Switched to a new branch '${clean}'`,
      explanation,
      action: 'branch',
    };
  }

  // Switching to existing branch
  if (state.branches[clean]) {
    const targetCommitId = state.branches[clean];
    const snapshot = state.commits[targetCommitId]?.filesSnapshot ?? {};
    const explanation = `Moved HEAD to branch "${clean}" (at commit ${targetCommitId}). Working directory and staging area updated to match.`;
    return {
      state: {
        ...state,
        head: { type: 'branch', ref: clean },
        workingTree: { ...snapshot },
        stagingArea: { ...snapshot },
        lastAction: 'checkout',
        lastExplanation: explanation,
      },
      output: `Switched to branch '${clean}'`,
      explanation,
      action: 'checkout',
    };
  }

  // Detached HEAD checkout by commit ID or ref
  const resolvedId = resolveRef(state, clean);
  if (resolvedId && state.commits[resolvedId]) {
    const snapshot = state.commits[resolvedId].filesSnapshot;
    const explanation = `Detached HEAD! HEAD now points directly to commit ${resolvedId} instead of a branch.`;
    return {
      state: {
        ...state,
        head: { type: 'detached', commitId: resolvedId },
        workingTree: { ...snapshot },
        stagingArea: { ...snapshot },
        lastAction: 'checkout',
        lastExplanation: explanation,
      },
      output: `Note: switching to '${resolvedId}'. You are in 'detached HEAD' state.`,
      explanation,
      action: 'checkout',
    };
  }

  return {
    state,
    output: `error: pathspec '${clean}' did not match any branch or commit`,
    explanation: `Could not find branch or commit "${clean}".`,
    action: 'error',
    isError: true,
  };
}
