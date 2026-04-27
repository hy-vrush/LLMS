'use client';

import React from 'react';
import { motion } from 'motion/react';

export const CourseSkeleton = () => {
  return (
    <div className="bg-[#0a0f1d] border border-white/5 rounded-[2.5rem] overflow-hidden flex flex-col h-full relative">
      {/* Thumbnail Area */}
      <div className="aspect-video relative bg-white/5 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
        
        {/* Progress Badge Skeleton */}
        <div className="absolute top-4 right-4 w-24 h-6 bg-white/10 rounded-full" />
      </div>

      <div className="p-8 space-y-6 flex-1 flex flex-col">
        <div className="space-y-4">
          {/* Batch Skeleton */}
          <div className="relative w-20 h-3 bg-white/5 rounded-full overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
          </div>
          
          {/* Title Skeleton */}
          <div className="space-y-2">
            <div className="relative w-3/4 h-6 bg-white/10 rounded-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
            </div>
            <div className="relative w-1/2 h-6 bg-white/10 rounded-lg overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
            </div>
          </div>
          
          {/* Description Skeleton */}
          <div className="space-y-2 pt-2">
            <div className="relative w-full h-3 bg-white/5 rounded-full overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
            </div>
            <div className="relative w-full h-3 bg-white/5 rounded-full overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
            </div>
          </div>
        </div>

        {/* Buttons Skeleton */}
        <div className="pt-4 mt-auto">
          <div className="relative w-full h-12 bg-white/5 rounded-2xl overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
};

export const DashboardSkeleton = () => {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <CourseSkeleton key={i} />
      ))}
    </div>
  );
};
