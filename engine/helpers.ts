import { CommitNode, GitState } from '@/types/git';

export function getHeadCommitId(state: GitState): string {
  if (state.head.type === 'branch') {
    return state.branches[state.head.ref];
  }
  return state.head.commitId;
}

export function resolveRef(state: GitState, ref: string): string | null {
  const clean = ref.trim();
  if (!clean) return null;

  // Handle HEAD~N or HEAD^
  if (clean === 'HEAD') {
    return getHeadCommitId(state);
  }
  const tildeMatch = clean.match(/^HEAD~(\d+)$/);
  if (tildeMatch) {
    let steps = parseInt(tildeMatch[1], 10);
    let current: string | undefined = getHeadCommitId(state);
    while (steps > 0 && current) {
      const node: CommitNode | undefined = state.commits[current];
      current = node?.parents[0];
      steps--;
    }
    return current ?? null;
  }
  if (clean.startsWith('HEAD^')) {
    let steps = clean.length - 4; // count '^'
    let current: string | undefined = getHeadCommitId(state);
    while (steps > 0 && current) {
      const node: CommitNode | undefined = state.commits[current];
      current = node?.parents[0];
      steps--;
    }
    return current ?? null;
  }

  // Branch name
  if (state.branches[clean]) {
    return state.branches[clean];
  }

  // Exact or prefix commit ID
  if (state.commits[clean]) {
    return clean;
  }
  const prefixMatch = Object.keys(state.commits).find((id) =>
    id.startsWith(clean)
  );
  return prefixMatch ?? null;
}

export function getReachableCommits(state: GitState): Set<string> {
  const reachable = new Set<string>();
  const queue: string[] = [
    ...Object.values(state.branches),
    getHeadCommitId(state),
  ];

  while (queue.length > 0) {
    const id = queue.shift()!;
    if (reachable.has(id) || !state.commits[id]) continue;
    reachable.add(id);
    for (const parent of state.commits[id].parents) {
      queue.push(parent);
    }
  }
  return reachable;
}

export function isAncestor(
  state: GitState,
  potentialAncestorId: string,
  descendantId: string
): boolean {
  const visited = new Set<string>();
  const queue = [descendantId];
  while (queue.length > 0) {
    const id = queue.shift()!;
    if (id === potentialAncestorId) return true;
    if (visited.has(id)) continue;
    visited.add(id);
    const node = state.commits[id];
    if (node) {
      for (const p of node.parents) queue.push(p);
    }
  }
  return false;
}

export function createCommitId(counter: number): string {
  const hex = (0xa1b2c0 + counter * 7919).toString(16).slice(-6);
  return `c${counter}-${hex}`;
}

export function createInitialState(): GitState {
  const c1 = 'c1-7a3f10';
  const c2 = 'c2-9d4e21';
  const initialFiles1 = { 'README.md': '# GitVisual\nInitial setup' };
  const initialFiles2 = {
    'README.md': '# GitVisual\nInitial setup',
    'app.ts': 'console.log("hello git");',
  };

  return {
    commits: {
      [c1]: {
        id: c1,
        message: 'Initial commit',
        parents: [],
        timestamp: 1,
        filesSnapshot: initialFiles1,
      },
      [c2]: {
        id: c2,
        message: 'Add app.ts entry',
        parents: [c1],
        timestamp: 2,
        filesSnapshot: initialFiles2,
      },
    },
    commitOrder: [c1, c2],
    branches: {
      main: c2,
    },
    head: { type: 'branch', ref: 'main' },
    workingTree: { ...initialFiles2 },
    stagingArea: { ...initialFiles2 },
    lastAction: 'idle',
    lastExplanation:
      'Repository initialized on branch "main" at commit c2-9d4e21. Try creating a branch, making a commit, or running a command in the terminal.',
    terminalHistory: [],
    nextIdCounter: 3,
  };
}
