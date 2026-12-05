import { create } from 'zustand';
import { createInitialState } from '@/engine/helpers';
import { executeGitCommand } from '@/engine/parser';
import { GitState, TerminalEntry } from '@/types/git';

interface GitStore {
  state: GitState;
  past: GitState[];
  future: GitState[];
  runCommand: (command: string) => void;
  undo: () => void;
  redo: () => void;
  resetRepository: () => void;
  loadScenario: (commands: string[], introExplanation?: string) => void;
}

export const useGitStore = create<GitStore>((set, get) => ({
  state: createInitialState(),
  past: [],
  future: [],

  runCommand: (command: string) => {
    const { state, past } = get();
    const result = executeGitCommand(state, command);
    const entry: TerminalEntry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      command,
      output: result.output,
      isError: result.isError,
    };

    const nextState: GitState = {
      ...result.state,
      terminalHistory: [...state.terminalHistory, entry],
    };

    // Only push to undo history if state structure changed (not on help/status/log/error)
    const didMutate = result.state !== state && !result.isError;
    set({
      state: nextState,
      past: didMutate ? [...past.slice(-24), state] : past,
      future: didMutate ? [] : get().future,
    });
  },

  undo: () => {
    const { past, future, state } = get();
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    set({
      state: {
        ...previous,
        lastAction: 'reset',
        lastExplanation: 'Undid the last repository step.',
      },
      past: past.slice(0, -1),
      future: [state, ...future],
    });
  },

  redo: () => {
    const { past, future, state } = get();
    if (future.length === 0) return;
    const next = future[0];
    set({
      state: {
        ...next,
        lastAction: 'commit',
        lastExplanation: 'Redid the repository step.',
      },
      past: [...past, state],
      future: future.slice(1),
    });
  },

  resetRepository: () => {
    set({
      state: createInitialState(),
      past: [],
      future: [],
    });
  },

  loadScenario: (commands: string[], introExplanation?: string) => {
    let curr = createInitialState();
    for (const cmd of commands) {
      const res = executeGitCommand(curr, cmd);
      curr = res.state;
    }
    if (introExplanation) {
      curr = {
        ...curr,
        lastAction: 'idle',
        lastExplanation: introExplanation,
      };
    }
    set({
      state: curr,
      past: [],
      future: [],
    });
  },
}));
