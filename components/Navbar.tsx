'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, GitBranch } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/simulator', label: 'Simulator' },
    { href: '/learn', label: 'Learn Mode' },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-[#F6F4F0]/85 border-b border-[#E5E1DA]">
      <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-[#111111] flex items-center justify-center text-white group-hover:bg-[#FF5200] transition-colors">
            <GitBranch className="w-4.5 h-4.5" />
          </div>
          <span className="font-extrabold text-lg tracking-tight text-[#111111]">
            Git<span className="text-[#FF5200]">Visual</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`text-sm font-medium transition-colors relative py-1 ${
                  active
                    ? 'text-[#111111] font-semibold'
                    : 'text-[#66635E] hover:text-[#111111]'
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-0.5 bg-[#FF5200] rounded-full" />
                )}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/simulator"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-[#111111]/20 bg-white/80 hover:bg-[#111111] hover:text-white text-sm font-semibold transition-all shadow-xs"
        >
          <span>Open Simulator</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </header>
  );
}
