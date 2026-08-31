import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Plus,
  LogOut,
  Shield,
  Database,
  ChevronDown,
  User,
  CheckCircle2,
} from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  entryCount: number;
  isSaving: boolean;
  onNewEntry: () => void;
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  entryCount,
  isSaving,
  onNewEntry,
  onSignOut,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="border-b border-neutral-800 bg-neutral-950/80 backdrop-blur-md sticky top-0 z-40 px-4 md:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Left: Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-neutral-100 text-sm md:text-base tracking-tight">
                Gemini Journal
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                <Database className="w-3 h-3" />
                Firestore Isolated
              </span>
            </div>
          </div>
        </div>

        {/* Right: Actions & Profile */}
        <div className="flex items-center gap-3">
          {/* Real-time sync status */}
          <div className="hidden md:flex items-center gap-1.5 text-xs text-neutral-400 mr-2">
            {isSaving ? (
              <>
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span>Saving to Firestore...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-neutral-400">Cloud Synced</span>
              </>
            )}
          </div>

          {/* New Entry Button */}
          <button
            id="nav-new-entry-btn"
            onClick={onNewEntry}
            className="flex items-center gap-2 px-3.5 py-1.5 md:px-4 md:py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-medium text-xs md:text-sm transition-all duration-200 shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Reflection</span>
          </button>

          {/* User Profile Menu */}
          <div className="relative" ref={dropdownRef}>
            <button
              id="user-profile-menu-btn"
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-2 p-1.5 rounded-xl bg-neutral-900 border border-neutral-800 hover:border-neutral-700 text-neutral-200 transition-colors"
            >
              {user.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'User Avatar'}
                  className="w-7 h-7 rounded-lg object-cover"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="w-7 h-7 rounded-lg bg-neutral-800 flex items-center justify-center text-neutral-300">
                  <User className="w-4 h-4" />
                </div>
              )}
              <span className="text-xs font-medium max-w-[100px] truncate hidden sm:inline">
                {user.displayName?.split(' ')[0] || 'User'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
            </button>

            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-xl bg-neutral-900 border border-neutral-800 shadow-2xl py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-2 border-b border-neutral-800/80">
                  <p className="text-xs font-semibold text-neutral-100 truncate">
                    {user.displayName || 'Reflective Writer'}
                  </p>
                  <p className="text-[11px] text-neutral-400 truncate">{user.email}</p>
                  <p className="text-[10px] font-mono text-neutral-400 mt-1">
                    UID: {user.uid.slice(0, 12)}...
                  </p>
                </div>

                <div className="px-4 py-2 text-[11px] text-neutral-400 border-b border-neutral-800/80 space-y-1">
                  <div className="flex items-center justify-between">
                    <span>Stored Reflections:</span>
                    <span className="font-semibold text-amber-300">{entryCount}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Security Model:</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <Shield className="w-3 h-3" /> Owner Bound
                    </span>
                  </div>
                </div>

                <button
                  id="sign-out-btn"
                  onClick={() => {
                    setDropdownOpen(false);
                    onSignOut();
                  }}
                  className="w-full px-4 py-2 text-left text-xs text-rose-300 hover:bg-rose-500/10 hover:text-rose-200 flex items-center gap-2 transition-colors mt-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Sign Out
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
