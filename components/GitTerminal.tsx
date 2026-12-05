'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Terminal as TerminalIcon } from 'lucide-react';
import { useGitStore } from '@/store/gitStore';

export function GitTerminal() {
  const [input, setInput] = useState('');
  const [cmdHistoryIdx, setCmdHistoryIdx] = useState<number | null>(null);
  const terminalHistory = useGitStore((s) => s.state.terminalHistory);
  const head = useGitStore((s) => s.state.head);
  const runCommand = useGitStore((s) => s.runCommand);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [terminalHistory]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    runCommand(input);
    setInput('');
    setCmdHistoryIdx(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (terminalHistory.length === 0) return;
      const nextIdx =
        cmdHistoryIdx === null
          ? terminalHistory.length - 1
          : Math.max(0, cmdHistoryIdx - 1);
      setCmdHistoryIdx(nextIdx);
      setInput(terminalHistory[nextIdx].command);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdHistoryIdx === null) return;
      if (cmdHistoryIdx >= terminalHistory.length - 1) {
        setCmdHistoryIdx(null);
        setInput('');
      } else {
        const nextIdx = cmdHistoryIdx + 1;
        setCmdHistoryIdx(nextIdx);
        setInput(terminalHistory[nextIdx].command);
      }
    }
  };

  const branchLabel =
    head.type === 'branch' ? head.ref : `detached:${head.commitId.slice(0, 6)}`;

  return (
    <div className="rounded-[1.75rem] bg-[#0D0D0D] text-white border border-[#242424] overflow-hidden shadow-lg flex flex-col h-[310px]">
      {/* Terminal Top Bar */}
      <div className="px-5 py-3 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#FF5200]" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
            <span className="w-2.5 h-2.5 rounded-full bg-white/25" />
          </div>
          <span className="text-xs font-mono text-white/70 flex items-center gap-1.5 ml-2">
            <TerminalIcon className="w-3.5 h-3.5 text-[#FF5200]" />
            gitvisual-shell
          </span>
        </div>
        <span className="text-[11px] font-mono text-white/45">
          type &quot;help&quot; for commands
        </span>
      </div>

      {/* Output Log */}
      <div className="flex-1 overflow-y-auto px-5 py-3 font-mono text-xs space-y-3">
        <div className="text-white/50">
          GitVisual Interactive Shell ready. Try{' '}
          <span className="text-[#FF8A3D]">git checkout -b feature</span> or{' '}
          <span className="text-[#FF8A3D]">git commit -m &quot;feat&quot;</span>.
        </div>

        {terminalHistory.map((entry) => (
          <div key={entry.id} className="space-y-1">
            <div className="flex items-center gap-2 text-white/90">
              <span className="text-[#FF5200] font-semibold">➜</span>
              <span className="text-white/50">({branchLabel})</span>
              <span>{entry.command}</span>
            </div>
            {entry.output && (
              <pre
                className={`whitespace-pre-wrap pl-4 leading-relaxed ${
                  entry.isError ? 'text-red-400' : 'text-emerald-300/90'
                }`}
              >
                {entry.output}
              </pre>
            )}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input Prompt */}
      <form
        onSubmit={handleSubmit}
        className="px-5 py-3 border-t border-white/10 flex items-center gap-2 font-mono text-xs bg-white/[0.02]"
      >
        <span className="text-[#FF5200] font-bold">➜</span>
        <span className="text-white/50 shrink-0">({branchLabel})</span>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='git commit -m "Add login"'
          className="flex-1 bg-transparent outline-none text-white placeholder:text-white/30"
          autoComplete="off"
          spellCheck={false}
        />
      </form>
    </div>
  );
}
