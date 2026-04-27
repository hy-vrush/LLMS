'use client';

import React from 'react';
import Link from 'next/link';
import { User, LogOut, GraduationCap, Sparkles, ShieldCheck, Menu, X, LayoutDashboard, Database, Settings, HardDrive, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLMSStore } from '@/lib/store';
import { motion, AnimatePresence } from 'motion/react';

export const Navbar = ({ isLoggedIn, onLogout, isAdmin, setView, currentView }: any) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
  const [showStorageModal, setShowStorageModal] = React.useState(false);
  const { clientStorage, refreshClientStorage } = useLMSStore();

  const handleNavClick = (view: string) => {
    setView(view);
    setIsMobileMenuOpen(false);
  };

  const handleOpenStorage = () => {
    refreshClientStorage();
    setShowStorageModal(true);
  };

  return (
    <nav className="sticky top-0 z-[100] bg-[#050811]/80 backdrop-blur-xl border-b border-white/5 min-h-[4rem] md:h-16 flex flex-col md:flex-row items-center justify-between px-4 md:px-8 py-3 md:py-0">
      <div className="w-full md:w-auto flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => handleNavClick('landing')}>
          <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg md:rounded-xl flex items-center justify-center text-white shadow-2xl shadow-purple-600/30 group-hover:scale-110 transition-all duration-500">
            <GraduationCap size={20} className="md:w-6 md:h-6" />
          </div>
          <div className="flex flex-col">
            <span className="font-black text-lg md:text-xl tracking-tighter text-white leading-none">LearnHub</span>
            <span className="text-[7px] md:text-[8px] font-black uppercase tracking-[0.3em] md:tracking-[0.4em] text-purple-500 mt-0.5">LMS PLATFORM | vs-code-craft | code_with_vrush</span>
          </div>
        </div>

        <button 
          className="md:hidden text-white p-2"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
      
      {/* Desktop Menu */}
      <div className="hidden md:flex items-center gap-6 text-[9px] font-black text-slate-500 uppercase tracking-[0.3em]">
        {isLoggedIn && (
          <div className="flex items-center bg-white/5 border border-white/10 rounded-xl p-0.5">
            <button 
              onClick={() => handleNavClick('dashboard')} 
              className={cn(
                "px-4 py-1.5 rounded-lg transition-all flex items-center gap-2",
                currentView === 'dashboard' ? "bg-white text-black shadow-lg" : "hover:text-white"
              )}
            >
              <LayoutDashboard size={12} /> Dashboard
            </button>
            {isAdmin && (
              <button 
                onClick={() => handleNavClick('admin')} 
                className={cn(
                  "px-4 py-1.5 rounded-lg transition-all flex items-center gap-2",
                  currentView === 'admin' ? "bg-purple-600 text-white shadow-lg shadow-purple-600/20" : "hover:text-purple-400"
                )}
              >
                <ShieldCheck size={12} /> Admin Portal
              </button>
            )}
          </div>
        )}
      </div>

      <div className="hidden md:flex items-center gap-6">
        {isLoggedIn && !isAdmin && (
          <div className="relative group">
            <div className="flex items-center gap-3 cursor-pointer">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-[10px] border bg-teal-500/10 border-teal-500/20 text-teal-400 shadow-xl shadow-teal-500/10 transition-all duration-500 group-hover:scale-105">
                ST
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-[9px] font-black text-white uppercase tracking-widest">Active Session</span>
                <span className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-500">Student Profile</span>
              </div>
            </div>
            
            <div className="absolute top-full right-0 mt-2 w-56 bg-[#0a0f1d] border border-white/10 rounded-2xl shadow-2xl opacity-0 translate-y-2 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto transition-all duration-300 z-[150] overflow-hidden">
              <div className="p-4 border-b border-white/5 bg-white/[0.02]">
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Profile Settings</p>
              </div>
              <div className="p-2 space-y-1">
                <button 
                  onClick={handleOpenStorage}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/5 transition-all"
                >
                  <Database size={14} className="text-blue-500" />
                  Client Data Inspector
                </button>
                <div className="h-px bg-white/5 mx-2" />
                <button 
                  onClick={onLogout}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest text-red-500 hover:bg-red-500/10 transition-all"
                >
                  <LogOut size={14} />
                  Logout Session
                </button>
              </div>
            </div>
          </div>
        )}

        {isLoggedIn && isAdmin && (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3 group cursor-pointer">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-[10px] border transition-all duration-500 group-hover:scale-105 bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-xl shadow-purple-500/10">
                AD
              </div>
              <div className="hidden sm:flex flex-col">
                <span className="text-[9px] font-black text-white uppercase tracking-widest">Active Session</span>
                <button onClick={onLogout} className="text-[8px] font-black uppercase tracking-[0.2em] text-slate-500 hover:text-red-500 transition-colors text-left">Logout</button>
              </div>
            </div>
          </div>
        )}

        {!isLoggedIn && (
          <button 
            onClick={() => handleNavClick('login')} 
            className="px-6 py-2.5 bg-white text-black text-[9px] font-black uppercase tracking-widest rounded-xl hover:bg-purple-600 hover:text-white transition-all shadow-xl hover:shadow-purple-600/20"
          >
            Sign In
          </button>
        )}
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden w-full flex flex-col gap-4 pt-6 pb-4 border-t border-white/5 mt-4">
          {isLoggedIn ? (
            <>
              <button 
                onClick={() => handleNavClick('dashboard')} 
                className="text-left py-3 text-[10px] font-black text-slate-400 uppercase tracking-widest hover:text-white transition-colors"
              >
                Dashboard
              </button>
              {isAdmin && (
                <button 
                  onClick={() => handleNavClick('admin')} 
                  className="text-left py-3 text-[10px] font-black text-purple-500 uppercase tracking-widest hover:text-purple-400 transition-colors flex items-center gap-2"
                >
                  <ShieldCheck size={14} /> Admin Portal
                </button>
              )}
              <button 
                onClick={onLogout} 
                className="text-left py-3 text-[10px] font-black text-red-500 uppercase tracking-widest hover:text-red-400 transition-colors"
              >
                Logout
              </button>
            </>
          ) : (
            <button 
              onClick={() => handleNavClick('login')} 
              className="w-full py-4 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-xl"
            >
              Sign In
            </button>
          )}
        </div>
      )}
      <AnimatePresence>
        {showStorageModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowStorageModal(false)}
              className="absolute inset-0 bg-[#050811]/90 backdrop-blur-2xl"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#0a0f1d] w-full max-w-2xl rounded-3xl border border-white/10 overflow-hidden flex flex-col max-h-[80vh] shadow-[0_30px_60px_-12px_rgba(0,0,0,0.5)]"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                    <Database size={20} />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-white tracking-tight uppercase tracking-widest">Storage Explorer</h3>
                    <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest">Active Client-Side Data Objects</p>
                  </div>
                </div>
                <button 
                  onClick={() => setShowStorageModal(false)}
                  className="w-10 h-10 flex items-center justify-center bg-white/5 rounded-full text-slate-400 hover:text-white transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4 scrollbar-hide">
                {clientStorage.map((item, i) => (
                  <div key={i} className="group p-4 bg-white/[0.02] border border-white/5 rounded-2xl hover:border-blue-500/30 transition-all">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <div className={cn(
                          "w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-xl",
                          item.type === 'Cookie' ? "bg-purple-500/10 text-purple-500 shadow-purple-500/5" : 
                          item.type === 'LocalStorage' ? "bg-blue-500/10 text-blue-500 shadow-blue-500/5" : 
                          "bg-orange-500/10 text-orange-500 shadow-orange-500/5"
                        )}>
                          {item.type === 'Cookie' ? <Database size={18} /> : 
                           item.type === 'LocalStorage' ? <HardDrive size={18} /> : 
                           <Settings size={18} />}
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-black text-white tracking-tight">{item.name}</h4>
                            <span className="text-[8px] font-black px-1.5 py-0.5 rounded-md bg-white/5 text-slate-500 uppercase tracking-widest border border-white/5">{item.type}</span>
                          </div>
                          <p className="text-[10px] text-slate-500 font-mono break-all line-clamp-2 leading-relaxed">{item.value}</p>
                        </div>
                      </div>
                      <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest sm:shrink-0">{item.size}</span>
                    </div>
                  </div>
                ))}

                {clientStorage.length === 0 && (
                  <div className="py-20 text-center">
                    <Activity size={40} className="mx-auto mb-4 text-slate-800 animate-pulse" />
                    <p className="text-xs font-black uppercase tracking-[0.2em] text-slate-600">No Persistence Data Discovered</p>
                  </div>
                )}
              </div>

              <div className="p-4 bg-white/[0.02] border-t border-white/5 flex items-center justify-center">
                <p className="text-[8px] font-black text-slate-600 uppercase tracking-widest">LearnHub Technical Inspection Console</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </nav>
  );
};
