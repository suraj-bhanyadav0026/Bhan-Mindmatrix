'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Compass, 
  Target, 
  BarChart3, 
  UserCircle2, 
  LogOut,
  Sparkles
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { APP_NAME, APP_TAGLINE } from '@bhan-mindmatrix/shared';

interface StudentSidebarProps {
  displayName?: string;
  avatarEmoji?: string;
  xp?: number;
  level?: number;
}

export const StudentSidebar: React.FC<StudentSidebarProps> = ({
  displayName = 'Explorer',
  avatarEmoji = '🧑‍🚀',
  xp = 0,
  level = 1
}) => {
  const pathname = usePathname();
  const { logout } = useAuth();

  const navLinks = [
    { label: 'Command Deck', href: '/student/dashboard', icon: LayoutDashboard },
    { label: 'Explore Worlds', href: '/student/worlds', icon: Compass },
    { label: 'Mission Center', href: '/student/missions', icon: Target },
    { label: 'Learning Profile', href: '/student/progress', icon: BarChart3 },
    { label: 'My Explorer', href: '/student/avatar', icon: UserCircle2 },
  ];

  return (
    <aside className="w-full md:w-64 bg-white/95 backdrop-blur-md border-r border-slate-200 flex flex-col justify-between p-4 md:min-h-screen shadow-sm transition-all z-30">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-3 mb-4 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm tracking-tight text-slate-900">{APP_NAME}</h1>
            <span className="sr-only">BHAN MINDMATRIX</span>
            <p className="text-[10px] text-slate-500 font-medium tracking-wide">{APP_TAGLINE}</p>
          </div>
        </div>

        {/* Mini Student Passport */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100/80 rounded-2xl p-3 mb-6 flex items-center gap-3">
          <div className="text-3xl bg-white rounded-xl p-1.5 shadow-sm border border-blue-100">
            {avatarEmoji}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xs font-bold text-slate-800 truncate">{displayName}</h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">
                Lvl {level}
              </span>
              <span className="text-[10px] font-semibold text-slate-500">
                {xp} XP
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Section */}
        <nav className="flex flex-row md:flex-col gap-1.5 overflow-x-auto md:overflow-visible">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = pathname === link.href || (link.href !== '/student/dashboard' && pathname?.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20 translate-x-1'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span className="whitespace-nowrap">{link.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Logout / Exit */}
      <div className="pt-4 border-t border-slate-100 mt-6">
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-3.5 py-2 rounded-xl font-bold text-xs text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Exit Deck</span>
        </button>
      </div>
    </aside>
  );
};

export default StudentSidebar;
