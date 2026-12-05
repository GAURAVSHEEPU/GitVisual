import { CommandResult, CommitNode, GitState } from '@/types/git';
import { checkoutTarget, createBranch } from './branch';
import { createCommit, simulateModifyFile, stageAll } from './commit';
import { getHeadCommitId } from './helpers';
import { mergeBranch } from './merge';
import { ResetMode, resetToRef } from './reset';
import { revertCommit } from './revert';

function tokenize(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let quote: '"' | "'" | null = null;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i];
    if (quote) {
      if (ch === quote) {
        quote = null;
      } else {
        current += ch;
      }
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (/\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
    } else {
      current += ch;
    }
  }
  if (current) tokens.push(current);
  return tokens;
}

export function executeGitCommand(
  state: GitState,
  rawCommand: string
): CommandResult {
  const trimmed = rawCommand.trim();
  if (!trimmed) {
    return {
      state,
      output: '',
      explanation: state.lastExplanation,
      action: 'idle',
    };
  }

  const tokens = tokenize(trimmed);
  const cmd = tokens[0].toLowerCase();

  if (cmd === 'help') {
    const helpText = [
      'Supported commands:',
      '  git commit -m "msg"          Create a new commit',
      '  git add .                    Stage working directory changes',
      '  touch <file>                 Modify/create a file in working dir',
      '  git branch [name]            List or create branch',
      '  git checkout [-b] <target>   Switch branch or commit',
      '  git switch [-c] <branch>     Modern branch switch/create',
      '  git merge <branch>           Merge branch into current HEAD',
      '  git reset [--soft|--mixed|--hard] <ref>',
      '  git revert <ref>             Create inverse commit',
      '  git status | git log         Inspect repository state',
    ].join('\n');
    return {
      state: { ...state, lastAction: 'idle' },
      output: helpText,
      explanation: 'Displayed supported GitVisual terminal commands.',
      action: 'idle',
    };
  }

  if (cmd === 'touch') {
    const file = tokens[1] || `file_${state.nextIdCounter}.ts`;
    return simulateModifyFile(state, file);
  }

  if (cmd !== 'git') {
    return {
      state,
      output: `command not found: ${tokens[0]}. Type "help" to see supported commands.`,
      explanation: `Unknown command "${tokens[0]}". Prefix Git commands with "git" or type "help".`,
      action: 'error',
      isError: true,
    };
  }

  const sub = tokens[1]?.toLowerCase();
  const args = tokens.slice(2);

  switch (sub) {
    case 'add':
      return stageAll(state);

    case 'commit': {
      const mIndex = args.indexOf('-m');
      const message =
        mIndex !== -1 && args[mIndex + 1]
          ? args[mIndex + 1]
          : `Commit #${state.nextIdCounter}`;
      return createCommit(state, message, true);
    }

    case 'branch': {
      if (args.length === 0) {
        const list = Object.keys(state.branches)
          .map((b) =>
            state.head.type === 'branch' && state.head.ref === b
              ? `* ${b}`
              : `  ${b}`
          )
          .join('\n');
        return {
          state,
          output: list,
          explanation: 'Listed all local branches (* marks the active branch).',
          action: 'idle',
        };
      }
      return createBranch(state, args[0]);
    }

    case 'checkout': {
      if (args[0] === '-b') {
        return checkoutTarget(state, args[1] ?? '', true);
      }
      return checkoutTarget(state, args[0] ?? '', false);
    }

    case 'switch': {
      if (args[0] === '-c') {
        return checkoutTarget(state, args[1] ?? '', true);
      }
      return checkoutTarget(state, args[0] ?? '', false);
    }

    case 'merge':
      return mergeBranch(state, args[0] ?? '');

    case 'reset': {
      let mode: ResetMode = 'mixed';
      let target = 'HEAD~1';
      for (const a of args) {
        if (a === '--soft') mode = 'soft';
        else if (a === '--mixed') mode = 'mixed';
        else if (a === '--hard') mode = 'hard';
        else target = a;
      }
      return resetToRef(state, target, mode);
    }

    case 'revert':
      return revertCommit(state, args[0] ?? 'HEAD');

    case 'status': {
      const headLabel =
        state.head.type === 'branch'
          ? `On branch ${state.head.ref}`
          : `HEAD detached at ${state.head.commitId}`;
      const headCommit = state.commits[getHeadCommitId(state)];
      const workingCount = Object.keys(state.workingTree).length;
      const stagedCount = Object.keys(state.stagingArea).length;
      const committedCount = Object.keys(headCommit?.filesSnapshot ?? {}).length;
      const out = `${headLabel}\nCommitted files: ${committedCount} | Staged: ${stagedCount} | Working: ${workingCount}`;
      return {
        state,
        output: out,
        explanation: `Checked repository status: ${headLabel}.`,
        action: 'idle',
      };
    }

    case 'log': {
      const lines: string[] = [];
      let curr: string | undefined = getHeadCommitId(state);
      const seen = new Set<string>();
      while (curr && !seen.has(curr) && lines.length < 10) {
        seen.add(curr);
        const c: CommitNode | undefined = state.commits[curr];
        if (!c) break;
        lines.push(`${c.id} - ${c.message}`);
        curr = c.parents[0];
      }
      return {
        state,
        output: lines.join('\n'),
        explanation: 'Displayed commit history walking backward from HEAD.',
        action: 'idle',
      };
    }

    default:
      return {
        state,
        output: `git: '${sub ?? ''}' is not a supported command in GitVisual. Type "help".`,
        explanation: `Unsupported git subcommand "${sub ?? ''}".`,
        action: 'error',
        isError: true,
      };
  }
}
