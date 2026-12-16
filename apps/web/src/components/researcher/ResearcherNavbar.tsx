'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Microscope,
  LayoutDashboard,
  BarChart2,
  Brain,
  Compass,
  LineChart,
  FileSpreadsheet,
  ShieldAlert,
  LogOut
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';

export interface ResearcherNavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const ResearcherNavbar: React.FC<ResearcherNavbarProps> = ({
  activeTab,
  setActiveTab
}) => {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logout();
      router.push('/login');
    } catch {
      router.push('/login');
    }
  };

  const navItems = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'cohort', label: 'Cohort Analytics', icon: BarChart2 },
    { id: 'cognitive', label: 'Cognitive Research', icon: Brain },
    { id: 'exploration', label: 'Subject Worlds', icon: Compass },
    { id: 'longitudinal', label: 'Longitudinal Trajectory', icon: LineChart },
    { id: 'reports', label: 'Reports & Export', icon: FileSpreadsheet },
    { id: 'governance', label: 'Governance & Audit', icon: ShieldAlert }
  ];

  return (
    <header className="bg-slate-900/90 border-b border-slate-800 backdrop-blur sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Portal Badge */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-purple-400 flex items-center justify-center text-slate-950 font-black shadow-lg shadow-indigo-500/20">
                MM
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-black tracking-tight text-white group-hover:text-indigo-400 transition-colors">
                  BHAN MINDMATRIX
                </span>
                <span className="text-[10px] text-slate-400 font-medium">
                  Explore. Think. Discover. Grow.
                </span>
              </div>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              <Microscope className="w-3.5 h-3.5" />
              Researcher Workspace
            </span>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40 shadow-sm shadow-indigo-500/10'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* User Profile & Actions */}
          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-slate-200">
                {user?.email || 'Principal Investigator'}
              </span>
              <span className="text-[10px] text-indigo-400 font-mono">
                IRB-Approved Researcher
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 border border-transparent hover:border-rose-500/20 transition-all"
              title="Sign Out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Mobile / Compact Navigation */}
        <div className="lg:hidden flex items-center gap-1 overflow-x-auto py-2 border-t border-slate-800/80 no-scrollbar">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  isActive
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
