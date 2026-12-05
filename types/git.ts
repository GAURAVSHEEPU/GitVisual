export type StickmanAction =
  | 'idle'
  | 'commit'
  | 'branch'
  | 'checkout'
  | 'merge'
  | 'reset'
  | 'revert'
  | 'stage'
  | 'error';

export interface CommitNode {
  id: string;
  message: string;
  parents: string[];
  timestamp: number;
  filesSnapshot: Record<string, string>;
}

export type HeadState =
  | { type: 'branch'; ref: string }
  | { type: 'detached'; commitId: string };

export interface TerminalEntry {
  id: string;
  command: string;
  output: string;
  isError?: boolean;
}

export interface GitState {
  commits: Record<string, CommitNode>;
  commitOrder: string[];
  branches: Record<string, string>;
  head: HeadState;
  workingTree: Record<string, string>;
  stagingArea: Record<string, string>;
  lastAction: StickmanAction;
  lastExplanation: string;
  terminalHistory: TerminalEntry[];
  nextIdCounter: number;
}

export interface CommandResult {
  state: GitState;
  output: string;
  explanation: string;
  action: StickmanAction;
  isError?: boolean;
}
