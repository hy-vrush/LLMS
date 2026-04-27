'use client';

import React, { useState } from 'react';
import { 
  ChevronRight, 
  Check, 
  CheckCheck, 
  Circle, 
  MonitorPlay, 
  FileText, 
  BookOpen,
  Plus,
  Folder,
  Play
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLMSStore } from '@/lib/store';
import { motion } from 'motion/react';

export const SidebarItem = ({ item, level = 0, activeId, onSelect, type = 'lesson' }: any) => {
  const [isOpen, setIsOpen] = useState(level === 0);
  const isFolder = 'topics' in item || 'lessons' in item || 'modules' in item;
  const isActive = activeId === item.id;

  const formatDuration = (duration: string) => {
    if (!duration) return '0:00';
    if (!duration.includes(':')) return duration;
    
    const parts = duration.split(':').map(Number);
    if (parts.length === 2) {
      const [mins, secs] = parts;
      if (mins >= 60) {
        const h = Math.floor(mins / 60);
        const m = mins % 60;
        return `${h}:${m < 10 ? '0' : ''}${m}:${secs < 10 ? '0' : ''}${secs}`;
      }
      return duration;
    }
    return duration;
  };

  return (
    <div className="w-full">
      <div 
        onClick={() => {
          if (isFolder) setIsOpen(!isOpen);
          else onSelect(item);
        }}
        className={cn(
          "flex items-center gap-2 py-2 px-3 cursor-pointer transition-all text-[11px]",
          isActive ? "bg-blue-600/10 text-blue-400 font-bold border-l-2 border-blue-600" : "hover:bg-white/5 text-slate-400",
          level > 0 && "pl-6",
          type === 'module' && "bg-white/5 mb-0.5 py-2.5"
        )}
      >
        {isFolder ? (
          <ChevronRight size={12} className={cn("transition-transform text-slate-500", isOpen && "rotate-90")} />
        ) : (
          <div className={cn(
            "w-4 h-4 rounded-md border flex items-center justify-center shrink-0 transition-all",
            isActive ? "border-purple-500 bg-purple-500/20" : "border-slate-800 bg-white/5"
          )}>
            {item.status === 'COMPLETED' ? (
              <CheckCheck size={10} className="text-green-500" />
            ) : item.status === 'WATCHED' ? (
              <Check size={10} className="text-blue-500" />
            ) : item.status === 'CLICKED' ? (
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500" />
            ) : (
              item.type?.toUpperCase() === 'VIDEO' ? (
                <Play size={10} className={cn(isActive ? "text-purple-400" : "text-slate-600")} />
              ) : (
                <FileText size={10} className={cn(isActive ? "text-purple-400" : "text-slate-600")} />
              )
            )}
          </div>
        )}
        
        <div className="flex-1 flex flex-col min-w-0">
          <div className="flex items-center gap-2">
            <span className={cn("truncate", isActive ? "text-blue-400" : "text-slate-300")}>{item.title}</span>
            {item.isLocked && (
              <span className="px-1.5 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-[7px] font-black text-amber-500 uppercase tracking-widest">
                Soon
              </span>
            )}
          </div>
          {!isFolder && (
            <div className="flex items-center gap-2 mt-0.5">
              {item.type?.toUpperCase() === 'VIDEO' ? (
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
                  <Play size={8} className="fill-slate-500" /> {formatDuration(item.duration)}
                </span>
              ) : item.type?.toUpperCase() === 'PDF' ? (
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
                  <FileText size={8} /> PDF
                </span>
              ) : (
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest flex items-center gap-1">
                  <BookOpen size={8} /> LESSON
                </span>
              )}
            </div>
          )}
        </div>
        
        {type === 'module' && (
          <span className="text-[10px] font-black text-slate-600">
            {item.lessons?.filter((l: any) => l.status === 'COMPLETED').length || 0}/
            {item.lessons?.length || 0}
          </span>
        )}
      </div>
      
      {isOpen && isFolder && (
        <div className="overflow-hidden mt-1">
          {(item.modules || item.lessons || []).map((child: any) => (
            <SidebarItem 
              key={child.id} 
              item={child} 
              level={level + 1} 
              activeId={activeId} 
              onSelect={onSelect}
              type={item.modules ? 'module' : 'lesson'}
            />
          ))}
        </div>
      )}
    </div>
  );
};
