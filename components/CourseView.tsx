'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import DOMPurify from 'dompurify';
import { 
  X, 
  Menu, 
  BookOpen, 
  Clock, 
  Code, 
  MonitorPlay, 
  FileText,
  GraduationCap,
  Folder,
  ChevronLeft,
  ChevronRight,
  Volume2,
  VolumeX,
  Maximize,
  Play,
  Pause,
  Settings,
  RotateCcw,
  FastForward,
  Rewind,
  Check,
  Award,
  Download,
  Copy,
  Terminal,
  Lock,
  AlertCircle,
  Zap,
  HelpCircle,
  CheckCircle2
} from 'lucide-react';
import Hls from 'hls.js';
import { cn } from '@/lib/utils';
import { SidebarItem } from './Sidebar';
import { useLMSStore, TaskData } from '@/lib/store';

const VideoPlayer = ({ url, id, onEnded, onTimeUpdate, onLoadedMetadata, onClick }: { 
  url: string, 
  id: string, 
  onEnded?: () => void, 
  onTimeUpdate?: (e: any) => void,
  onLoadedMetadata?: (duration: number) => void,
  onClick?: () => void
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isScrubbing, setIsScrubbing] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [showControls, setShowControls] = useState(true);
  const [showSpeedMenu, setShowSpeedMenu] = useState(false);
  const controlsTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const formatTime = (time: number) => {
    if (isNaN(time)) return '00:00:00';
    const hours = Math.floor(time / 3600);
    const minutes = Math.floor((time % 3600) / 60);
    const seconds = Math.floor(time % 60);
    
    return [hours, minutes, seconds]
      .map(v => v < 10 ? `0${v}` : v)
      .join(':');
  };

  useEffect(() => {
    if (!videoRef.current) return;
    
    const video = videoRef.current;
    
    const playVideo = () => {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch(err => {
          console.log("Autoplay with sound was blocked by the browser. The user may need to click the play button manually.", err);
        });
      }
    };

    if (url.includes('.m3u8')) {
      if (Hls.isSupported()) {
        const hls = new Hls({
          autoStartLoad: true,
          startPosition: -1,
        });
        hls.loadSource(url);
        hls.attachMedia(video);
        
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          playVideo();
        });
        return () => {
          hls.destroy();
        };
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        if (video.src !== url) video.src = url;
        video.addEventListener('loadedmetadata', playVideo, { once: true });
      }
    } else {
      if (video.src !== url) video.src = url;
      video.addEventListener('loadedmetadata', playVideo, { once: true });
    }
  }, [url]);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.playbackRate = playbackRate;
    }
  }, [playbackRate]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
    if (onClick) onClick();
  };

  const skip = (amount: number) => {
    if (videoRef.current) {
      videoRef.current.currentTime += amount;
    }
  };

  const stop = () => {
    if (videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    setCurrentTime(time);
    if (videoRef.current && !isScrubbing) {
      videoRef.current.currentTime = time;
    }
  };

  const handleSeekEnd = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = currentTime;
    }
    setIsScrubbing(false);
  };

  const handleMouseMove = () => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    controlsTimeoutRef.current = setTimeout(() => {
      if (isPlaying && !showSpeedMenu) setShowControls(false);
    }, 3000);
  };

  const speedOptions = [0.5, 0.75, 1, 1.25, 1.5, 2];

  return (
    <div 
      className="relative w-full h-full bg-black group/player overflow-hidden"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => isPlaying && !showSpeedMenu && setShowControls(false)}
    >
      <video 
        ref={videoRef}
        key={id}
        className="w-full h-full object-contain" 
        poster="https://picsum.photos/seed/video/1200/800"
        playsInline
        autoPlay
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onEnded={onEnded}
        onTimeUpdate={(e) => {
          if (!isScrubbing) {
            setCurrentTime(videoRef.current?.currentTime || 0);
          }
          if (onTimeUpdate) onTimeUpdate(e);
        }}
        onLoadedMetadata={() => {
          const dur = videoRef.current?.duration || 0;
          setDuration(dur);
          if (onLoadedMetadata) onLoadedMetadata(dur);
        }}
        onClick={togglePlay}
      />

      {/* Custom Controls */}
      <AnimatePresence>
        {showControls && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent p-4 md:p-6 space-y-4 z-10"
          >
            {/* Timeline */}
            <div className="flex items-center gap-3 group/timeline h-6">
              <span className="text-[10px] font-black text-white/70 w-16 text-right font-mono tabular-nums">
                {formatTime(currentTime)}
              </span>
              <div className="flex-1 relative h-full flex items-center">
                <input 
                  type="range"
                  min={0}
                  max={duration || 100}
                  step="0.1"
                  value={currentTime}
                  onMouseDown={() => setIsScrubbing(true)}
                  onChange={handleSeek}
                  onMouseUp={handleSeekEnd}
                  onTouchStart={() => setIsScrubbing(true)}
                  onTouchEnd={handleSeekEnd}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                />
                <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden group-hover/timeline:h-2 transition-all">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500 relative"
                    style={{ width: `${(currentTime / (duration || 1)) * 100}%` }}
                  >
                    <div className={cn(
                      "absolute right-0 top-1/2 -translate-y-1/2 w-4 h-4 bg-white rounded-full shadow-[0_0_15px_rgba(255,255,255,0.5)] transition-transform",
                      isScrubbing ? "scale-100" : "scale-0 group-hover/timeline:scale-100"
                    )} />
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-black text-white/70 w-16 font-mono tabular-nums">
                {formatTime(duration)}
              </span>
            </div>

            {/* Buttons */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 md:gap-6">
                <button onClick={stop} className="text-white/70 hover:text-white transition-colors p-1" title="Stop">
                  <RotateCcw size={20} />
                </button>
                <button onClick={() => skip(-10)} className="text-white/70 hover:text-white transition-colors p-1" title="Back 10s">
                  <Rewind size={22} />
                </button>
                <button 
                  onClick={togglePlay}
                  className="w-12 h-12 bg-white text-black rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-xl shadow-white/10"
                >
                  {isPlaying ? <Pause size={24} fill="currentColor" /> : <Play size={24} className="ml-1" fill="currentColor" />}
                </button>
                <button onClick={() => skip(10)} className="text-white/70 hover:text-white transition-colors p-1" title="Forward 10s">
                  <FastForward size={22} />
                </button>
              </div>

              <div className="flex items-center gap-4">
                {/* Speed Control */}
                <div className="flex items-center gap-2">
                  <AnimatePresence>
                    {showSpeedMenu && (
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 20 }}
                        className="flex items-center gap-1 bg-black/60 backdrop-blur-md rounded-lg p-1 border border-white/10"
                      >
                        {speedOptions.map(rate => (
                          <button
                            key={rate}
                            onClick={() => {
                              setPlaybackRate(rate);
                              setShowSpeedMenu(false);
                            }}
                            className={cn(
                              "px-2 py-1 text-[9px] font-black rounded transition-colors",
                              playbackRate === rate ? "bg-blue-600 text-white" : "text-slate-400 hover:text-white"
                            )}
                          >
                            {rate}x
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                  <button 
                    onClick={() => setShowSpeedMenu(!showSpeedMenu)}
                    className="text-white/70 hover:text-white transition-colors text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded bg-white/5 border border-white/10"
                  >
                    {playbackRate}x
                  </button>
                </div>

                <div className="flex items-center gap-2 group/volume">
                  <Volume2 size={18} className="text-white/70" />
                  <input 
                    type="range"
                    min={0}
                    max={1}
                    step={0.1}
                    value={volume}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setVolume(v);
                      if (videoRef.current) videoRef.current.volume = v;
                    }}
                    className="w-0 group-hover/volume:w-20 transition-all duration-300 h-1 bg-white/20 rounded-full appearance-none cursor-pointer"
                  />
                </div>
                <button 
                  onClick={() => videoRef.current?.requestFullscreen()}
                  className="text-white/70 hover:text-white transition-colors"
                >
                  <Maximize size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const LearningView = ({ course, onBack }: any) => {
  const { updateLessonStatus, updateLessonDuration } = useLMSStore();
  const [activeLesson, setActiveLesson] = useState<any>(course.modules[0]?.lessons[0] || null);
  const [activeModuleId, setActiveModuleId] = useState<string>(course.modules[0]?.id || '');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'content' | 'code'>('content');
  const [showSoonModal, setShowSoonModal] = useState(false);
  const [soonItemTitle, setSoonItemTitle] = useState('');

  // Flatten lessons for navigation
  const allLessons = course.modules.flatMap((m: any) => 
    m.lessons.map((l: any) => ({ ...l, moduleId: m.id, moduleLocked: m.isLocked }))
  );

  const currentIndex = allLessons.findIndex((l: any) => l.id === activeLesson?.id);

  const isEmbedSource = useCallback((lesson: any) => {
    const source = lesson.videoSource || 'DIRECT';
    const url = lesson.url || '';
    return ['YOUTUBE', 'GOOGLE_DRIVE', 'CLOUDINARY'].includes(source) || 
           url.includes('youtube.com') || url.includes('youtu.be') || 
           url.includes('drive.google.com') || url.includes('cloudinary.com');
  }, []);

  const handleMarkAsCompleted = useCallback(() => {
    if (activeLesson && activeModuleId) {
      updateLessonStatus(course.id, activeModuleId, activeLesson.id, 'COMPLETED');
    }
  }, [activeLesson, activeModuleId, course.id, updateLessonStatus]);

  const handleLessonClick = useCallback((lesson: any, moduleId: string, moduleLocked?: boolean) => {
    if (lesson.isLocked || moduleLocked) {
      setSoonItemTitle(lesson.title);
      setShowSoonModal(true);
      return;
    }
    if (activeLesson?.id === lesson.id) return;
    setActiveLesson(lesson);
    setActiveModuleId(moduleId);
    
    // Auto-complete non-video lessons when clicked
    if (lesson.type !== 'VIDEO') {
      updateLessonStatus(course.id, moduleId, lesson.id, 'COMPLETED');
    } else if (isEmbedSource(lesson)) {
      // For embed videos, mark as WATCHED when clicked
      updateLessonStatus(course.id, moduleId, lesson.id, 'WATCHED');
    } else {
      // For direct videos, just mark as CLICKED
      updateLessonStatus(course.id, moduleId, lesson.id, 'CLICKED');
    }

    if (window.innerWidth < 768) setSidebarOpen(false);
  }, [activeLesson?.id, course.id, updateLessonStatus, isEmbedSource]);

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      const prevLesson = allLessons[currentIndex - 1];
      handleLessonClick(prevLesson, prevLesson.moduleId, prevLesson.moduleLocked);
    }
  }, [currentIndex, allLessons, handleLessonClick]);

  const handleNext = useCallback(() => {
    if (currentIndex < allLessons.length - 1) {
      // Mark current lesson as completed when moving to next (if it's an embed or PDF)
      if (activeLesson && activeModuleId && (isEmbedSource(activeLesson) || activeLesson.type !== 'VIDEO')) {
        updateLessonStatus(course.id, activeModuleId, activeLesson.id, 'COMPLETED');
      }
      
      const nextLesson = allLessons[currentIndex + 1];
      handleLessonClick(nextLesson, nextLesson.moduleId, nextLesson.moduleLocked);
    }
  }, [currentIndex, allLessons, activeLesson, activeModuleId, course.id, updateLessonStatus, handleLessonClick, isEmbedSource]);

  const handleVideoClick = useCallback(() => {
    if (activeLesson && activeModuleId) {
      updateLessonStatus(course.id, activeModuleId, activeLesson.id, 'CLICKED');
    }
  }, [activeLesson, activeModuleId, course.id, updateLessonStatus]);

  const handleVideoEnd = useCallback(() => {
    if (activeLesson && activeModuleId) {
      updateLessonStatus(course.id, activeModuleId, activeLesson.id, 'COMPLETED');
    }
  }, [activeLesson, activeModuleId, course.id, updateLessonStatus]);

  const handleVideoProgress = useCallback((e: any) => {
    const video = e.target;
    if (video.currentTime / video.duration > 0.5 && activeLesson && activeModuleId) {
      updateLessonStatus(course.id, activeModuleId, activeLesson.id, 'WATCHED');
    }
  }, [activeLesson, activeModuleId, course.id, updateLessonStatus]);

  const handleLoadedMetadata = useCallback((duration: number) => {
    if (activeLesson && activeModuleId) {
      const minutes = Math.floor(duration / 60);
      const seconds = Math.floor(duration % 60);
      const durationStr = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;
      updateLessonDuration(course.id, activeModuleId, activeLesson.id, durationStr);
    }
  }, [activeLesson, activeModuleId, course.id, updateLessonDuration]);

  const handleQuizComplete = useCallback((score: number, total: number) => {
    if (activeLesson && activeModuleId) {
      updateLessonStatus(course.id, activeModuleId, activeLesson.id, 'COMPLETED');
    }
  }, [activeLesson, activeModuleId, course.id, updateLessonStatus]);

  // Mock code topics
  const MOCK_CODE_TOPICS = [
    {
      id: 'c1',
      title: 'JavaScript Fundamentals',
      lessons: [
        { id: 'cl1', title: 'Let vs Const', type: 'VIDEO', source: 'DYNAMIC', url: 'https://www.w3schools.com/html/mov_bbb.mp4', isLocked: false },
        { id: 'cl2', title: 'Primitive Types', type: 'VIDEO', source: 'DYNAMIC', url: 'https://www.w3schools.com/html/mov_bbb.mp4', isLocked: false },
      ]
    }
  ];

  const getEmbedUrl = (lesson: any) => {
    if (!lesson.url) return null;
    
    let url = lesson.url;
    let source = lesson.videoSource || 'DIRECT';

    // Auto-detect source if it's set to DIRECT but looks like an embed
    if (source === 'DIRECT') {
      if (url.includes('youtube.com') || url.includes('youtu.be')) source = 'YOUTUBE';
      else if (url.includes('drive.google.com')) source = 'GOOGLE_DRIVE';
      else if (url.includes('cloudinary.com')) source = 'CLOUDINARY';
    }
    
    if (source === 'YOUTUBE') {
      // Handle various YouTube URL formats
      let videoId = '';
      
      // If user pasted the whole iframe tag, extract the src
      if (url.includes('<iframe') && url.includes('src="')) {
        const match = url.match(/src="([^"]+)"/);
        if (match) url = match[1];
      }

      if (url.includes('v=')) {
        videoId = url.split('v=')[1].split('&')[0];
      } else if (url.includes('youtu.be/')) {
        videoId = url.split('youtu.be/')[1].split('?')[0];
      } else if (url.includes('embed/')) {
        videoId = url.split('embed/')[1].split('?')[0];
      } else if (url.includes('shorts/')) {
        videoId = url.split('shorts/')[1].split('?')[0];
      } else if (url.includes('playlist?list=')) {
        const playlistId = url.split('list=')[1].split('&')[0];
        return `https://www.youtube.com/embed/videoseries?list=${playlistId}&autoplay=1&mute=0&rel=0&enablejsapi=1&playsinline=1`;
      } else if (url.includes('list=')) {
        // Handle playlist link that also has a video ID
        const playlistId = url.split('list=')[1].split('&')[0];
        const vMatch = url.match(/[?&]v=([^&]+)/);
        videoId = vMatch ? vMatch[1] : '';
        if (videoId) return `https://www.youtube.com/embed/${videoId}?list=${playlistId}&autoplay=1&mute=0&rel=0&enablejsapi=1&playsinline=1`;
        return `https://www.youtube.com/embed/videoseries?list=${playlistId}&autoplay=1&mute=0&rel=0&enablejsapi=1&playsinline=1`;
      } else {
        videoId = url; // Assume it's already an ID
      }
      return `https://www.youtube.com/embed/${videoId}?autoplay=1&mute=0&rel=0&enablejsapi=1&playsinline=1`;
    }
    
    if (source === 'GOOGLE_DRIVE') {
      // Handle Google Drive share links
      let fileId = '';
      
      if (url.includes('/folders/')) {
        fileId = url.split('/folders/')[1].split('?')[0].split('/')[0];
        return `https://drive.google.com/embeddedfolderview?id=${fileId}#grid`;
      }
      
      if (url.includes('/d/')) {
        fileId = url.split('/d/')[1].split('/')[0];
      } else if (url.includes('id=')) {
        fileId = url.split('id=')[1].split('&')[0];
      } else {
        fileId = url;
      }
      return `https://drive.google.com/file/d/${fileId}/preview`;
    }

    if (source === 'CLOUDINARY') {
      if (url.includes('player.cloudinary.com/embed')) {
        if (!url.includes('autoplay=')) {
          return url.includes('?') ? `${url}&autoplay=true&muted=false` : `${url}?autoplay=true&muted=false`;
        }
        return url;
      }
      return url;
    }
    
    return url;
  };

  return (
    <div className="relative w-full h-screen bg-[#050811] flex flex-col text-slate-200 overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-14 md:h-16 border-b border-white/5 flex items-center justify-between px-3 md:px-6 bg-[#050811] shrink-0 z-[50]">
        <div className="flex items-center gap-2 md:gap-4">
          <button 
            onClick={onBack} 
            className="flex items-center gap-2 px-2.5 md:px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-all group"
          >
            <ChevronLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="hidden sm:inline text-[9px] font-black uppercase tracking-widest">Back</span>
          </button>
          <div className="hidden sm:block h-6 w-px bg-white/5" />
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className={cn(
              "p-1.5 rounded-lg transition-all text-slate-400 hover:text-white active:scale-90",
              sidebarOpen ? "bg-blue-500/10 text-blue-400" : "hover:bg-white/5"
            )}
          >
            <Menu size={18} />
          </button>
        </div>

        <div className="flex flex-col items-center max-w-[40%] sm:max-w-none">
          <div className="text-blue-400 text-[7px] md:text-[9px] font-black uppercase tracking-[0.2em] md:tracking-[0.3em]">NOW PLAYING</div>
          <div className="text-[11px] md:text-xs font-black text-white tracking-tight truncate w-full text-center">{activeLesson?.title || 'Select a lesson'}</div>
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          {activeLesson && activeLesson.status !== 'COMPLETED' && (
            <button 
              onClick={handleMarkAsCompleted}
              className="hidden sm:flex px-3 py-1.5 bg-green-500/10 border border-green-500/20 rounded-lg text-[9px] font-black text-green-500 uppercase tracking-widest hover:bg-green-500 hover:text-white transition-all active:scale-95"
            >
              Mark Completed
            </button>
          )}
          <button 
            onClick={handlePrev}
            disabled={currentIndex <= 0}
            className={cn(
              "px-2.5 md:px-4 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[7px] md:text-[9px] font-black uppercase tracking-widest flex items-center gap-1 md:gap-1.5 transition-all active:scale-95",
              currentIndex <= 0 ? "opacity-20 cursor-not-allowed text-slate-600" : "text-slate-400 hover:bg-white/10 hover:text-white hover:border-white/20 hover:shadow-lg hover:shadow-white/5"
            )}
          >
            <ChevronLeft size={12} /> <span className="hidden sm:inline">PREV</span>
          </button>
          <button 
            onClick={handleNext}
            disabled={currentIndex >= allLessons.length - 1}
            className={cn(
              "px-2.5 md:px-4 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[7px] md:text-[9px] font-black uppercase tracking-widest flex items-center gap-1 md:gap-1.5 transition-all active:scale-95",
              currentIndex >= allLessons.length - 1 ? "opacity-20 cursor-not-allowed text-slate-600" : "text-slate-400 hover:bg-white/10 hover:text-white hover:border-white/20 hover:shadow-lg hover:shadow-white/5"
            )}
          >
            <span className="hidden sm:inline">NEXT</span> <ChevronRight size={12} />
          </button>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden relative">
        {/* Sidebar Overlay for Mobile */}
        <AnimatePresence>
          {sidebarOpen && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[85] md:hidden"
            />
          )}
        </AnimatePresence>

        {/* Sidebar */}
        <aside className={cn(
          "fixed md:relative top-0 bottom-0 left-0 z-[90] bg-[#050811] border-r border-white/5 transition-all duration-300 flex flex-col",
          sidebarOpen ? "w-72 translate-x-0" : "w-0 -translate-x-full md:translate-x-0 overflow-hidden border-none"
        )}>
          {/* Sidebar Header */}
          <div className="p-4 border-b border-white/5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-black text-[10px] text-white uppercase tracking-widest truncate pr-4">{course.title}</h2>
              <span className="text-blue-500 text-[9px] font-black shrink-0">{course.progress || 0}%</span>
            </div>
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-blue-600 to-purple-600" style={{ width: `${course.progress || 0}%` }} />
            </div>
          </div>

          <div className="p-3 flex items-center gap-2 border-b border-white/5">
            <div className="flex items-center gap-2 text-blue-400 text-[9px] font-black uppercase tracking-widest">
              <Folder size={12} className="fill-blue-400/20" /> MODULES
            </div>
            <div className="ml-auto text-[9px] font-black text-blue-400">
              {course.modules?.length || 0}
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-3 space-y-1.5 scrollbar-hide">
            {course.modules?.map((module: any) => (
              <SidebarItem 
                key={module.id}
                item={module} 
                activeId={activeLesson?.id} 
                onSelect={(lesson: any) => handleLessonClick(lesson, module.id, module.isLocked)}
                type="module"
              />
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 bg-[#080c18] overflow-hidden relative flex flex-col min-h-0">
          <div className="flex-1 flex items-center justify-center p-2 md:p-4 min-h-0">
            <div className="w-full h-auto max-h-full aspect-video relative group">
              {activeLesson ? (
                <div className="w-full h-full glass rounded-xl md:rounded-2xl overflow-hidden shadow-2xl border border-white/10 relative flex items-center justify-center bg-black">
                  {activeLesson.type?.toUpperCase() === 'QUIZ' ? (
                    <div className="w-full h-full bg-[#0a0f1d] overflow-y-auto">
                      <QuizView 
                        data={activeLesson.quizData || { questions: [] }} 
                        onComplete={handleQuizComplete} 
                      />
                    </div>
                  ) : activeLesson.type?.toUpperCase() === 'TASK' ? (
                    <div className="w-full h-full bg-[#0a0f1d] overflow-y-auto">
                      <TaskView 
                        data={{ ...(activeLesson.taskData || { type: 'PAGE', content: '' }), url: activeLesson.url }} 
                        onComplete={handleMarkAsCompleted}
                      />
                    </div>
                  ) : activeLesson.url ? (
                    activeLesson.type?.toUpperCase() === 'VIDEO' ? (
                      isEmbedSource(activeLesson) ? (
                        <div className="w-full h-full relative group/player flex flex-col items-center justify-center">
                          <iframe 
                            key={activeLesson.id}
                            src={getEmbedUrl(activeLesson)} 
                            className="w-full h-full border-none" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
                            allowFullScreen
                            referrerPolicy="no-referrer-when-downgrade"
                          />
                          {activeLesson.status !== 'COMPLETED' && (
                            <div className="absolute bottom-4 right-4 z-20">
                              <button 
                                onClick={handleMarkAsCompleted}
                                className="px-4 py-2 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-green-600/20 hover:bg-green-500 transition-all active:scale-95"
                              >
                                Mark as Completed
                              </button>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="w-full h-full relative group/player flex items-center justify-center">
                          <VideoPlayer 
                            id={activeLesson.id}
                            url={activeLesson.url}
                            onEnded={handleVideoEnd}
                            onTimeUpdate={handleVideoProgress}
                            onLoadedMetadata={handleLoadedMetadata}
                            onClick={handleVideoClick}
                          />
                        </div>
                      )
                    ) : (
                      <div className="w-full h-full relative flex flex-col items-center justify-center">
                        <iframe 
                          key={activeLesson.id}
                          src={getEmbedUrl(activeLesson)} 
                          className="w-full h-full border-none" 
                        />
                        {activeLesson.status !== 'COMPLETED' && (
                          <div className="absolute bottom-4 right-4 z-20">
                            <button 
                              onClick={handleMarkAsCompleted}
                              className="px-4 py-2 bg-green-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-green-600/20 hover:bg-green-500 transition-all active:scale-95"
                            >
                              Mark as Completed
                            </button>
                          </div>
                        )}
                      </div>
                    )
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-500 font-bold">
                      Lesson content not available
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-full h-full glass rounded-3xl flex flex-col items-center justify-center text-slate-600 border border-white/10">
                  <BookOpen size={64} className="opacity-10 mb-6" />
                  <h3 className="text-2xl font-black tracking-tighter mb-2">Ready to Learn?</h3>
                  <p className="text-xs font-bold uppercase tracking-widest">Select a lesson from the sidebar to begin</p>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Coming Soon Modal */}
      <AnimatePresence>
        {showSoonModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="w-full max-w-md bg-[#0a0f1d] border border-white/10 rounded-3xl p-8 text-center relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 blur-[50px] -mr-16 -mt-16" />
              
              <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-amber-500/20">
                <Lock className="w-8 h-8 text-amber-500" />
              </div>
              
              <h3 className="text-2xl font-black text-white tracking-tighter mb-2">Coming Soon!</h3>
              <p className="text-slate-400 text-sm mb-8 leading-relaxed">
                The topic <span className="text-amber-400 font-bold">&quot;{soonItemTitle}&quot;</span> is not available yet. We are working hard to bring this content to you soon!
              </p>
              
              <button 
                onClick={() => setShowSoonModal(false)}
                className="w-full py-4 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-amber-500 hover:text-white transition-all shadow-xl active:scale-95"
              >
                Got it, Thanks!
              </button>
              
              <button 
                onClick={() => setShowSoonModal(false)}
                className="absolute top-4 right-4 p-2 text-slate-500 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const QuizView = ({ data, onComplete }: { data: any, onComplete: (score: number, total: number) => void }) => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);

  const questions = data.questions || [];

  if (questions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-10 text-center">
        <HelpCircle size={48} className="text-slate-800 mb-4" />
        <p className="text-slate-500 font-black uppercase tracking-widest text-xs">No questions in this quiz</p>
      </div>
    );
  }

  const handleAnswer = (optionIndex: number) => {
    setAnswers({ ...answers, [questions[currentQuestion].id]: optionIndex });
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      // Calculate score
      let calculatedScore = 0;
      questions.forEach((q: any) => {
        if (answers[q.id] === q.correctAnswer) {
          calculatedScore++;
        }
      });
      setScore(calculatedScore);
      setShowResult(true);
      onComplete(calculatedScore, questions.length);
    }
  };

  if (showResult) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center min-h-full p-6 text-center"
      >
        <div className="w-24 h-24 rounded-full bg-blue-500/10 flex items-center justify-center mb-8 border border-blue-500/20 relative">
          <Award size={48} className="text-blue-500 animate-bounce" />
          <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full" />
        </div>
        <h2 className="text-4xl font-black text-white tracking-tighter mb-2">Quiz Completed!</h2>
        <p className="text-slate-500 font-bold uppercase tracking-widest text-sm mb-10">Your performance summary</p>
        
        <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-10 mb-10 w-full max-w-sm relative group">
          <div className="text-7xl font-black text-white mb-2 group-hover:scale-110 transition-transform">
            {score}<span className="text-slate-700">/{questions.length}</span>
          </div>
          <div className="text-xs font-black text-blue-400 uppercase tracking-[0.3em]">Total Score</div>
          
          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="flex flex-col items-center">
              <span className="text-lg font-black text-green-500">{score}</span>
              <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Correct</span>
            </div>
            <div className="w-px h-6 bg-white/10" />
            <div className="flex flex-col items-center">
              <span className="text-lg font-black text-red-500">{questions.length - score}</span>
              <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Wrong</span>
            </div>
          </div>
        </div>

        <button 
          onClick={() => {
            setCurrentQuestion(0);
            setAnswers({});
            setShowResult(false);
          }}
          className="px-10 py-5 bg-white text-black hover:bg-slate-100 rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all active:scale-95 shadow-xl shadow-white/5"
        >
          Retake Quiz
        </button>
      </motion.div>
    );
  }

  const q = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="max-w-3xl mx-auto w-full py-12 px-6">
      <div className="flex items-center justify-between mb-8">
        <div className="space-y-1">
          <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">Question {currentQuestion + 1} of {questions.length}</span>
          <h3 className="text-white font-black text-xl tracking-tight">Select the best answer</h3>
        </div>
        <HelpCircle size={24} className="text-slate-800" />
      </div>

      <div className="w-full h-2 bg-white/5 rounded-full mb-12 overflow-hidden border border-white/5">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          className="h-full bg-gradient-to-r from-blue-600 to-indigo-600"
        />
      </div>

      <div className="space-y-10">
        <div className="p-8 bg-white/5 border border-white/10 rounded-[2.5rem]">
          <p className="text-white text-lg md:text-xl font-bold leading-relaxed">{q.question}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {q.options.map((opt: string, idx: number) => (
            <button
              key={idx}
              onClick={() => handleAnswer(idx)}
              className={cn(
                "p-6 rounded-2xl border text-left transition-all group flex items-center justify-between gap-4",
                answers[q.id] === idx 
                  ? "bg-blue-600 border-blue-400 text-white shadow-xl shadow-blue-600/20" 
                  : "bg-white/5 border-white/10 text-slate-400 hover:bg-white/[0.08] hover:border-white/20"
              )}
            >
              <span className="font-bold text-sm">{opt}</span>
              <div className={cn(
                "w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors",
                answers[q.id] === idx ? "bg-white border-white text-blue-600" : "border-white/20"
              )}>
                {answers[q.id] === idx && <Check size={12} strokeWidth={4} />}
              </div>
            </button>
          ))}
        </div>

        <div className="pt-10 flex justify-end">
          <button 
            onClick={handleNext}
            disabled={answers[q.id] === undefined}
            className="flex items-center gap-3 px-10 py-5 bg-white text-black hover:bg-slate-100 disabled:opacity-20 rounded-2xl text-xs font-black uppercase tracking-[0.2em] transition-all active:scale-95 shadow-2xl"
          >
            {currentQuestion === questions.length - 1 ? 'Finish Quiz' : 'Next Question'}
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

const TaskView = ({ data, onComplete }: { data: TaskData, onComplete: () => void }) => {
  const hasCompleted = useRef(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!hasCompleted.current) {
      onComplete();
      hasCompleted.current = true;
    }
  }, [onComplete]);

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownloadCode = (code: string, fileName: string = 'snippet', extension: string = '.txt') => {
    const fullFileName = fileName.endsWith(extension) ? fileName : `${fileName}${extension}`;
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fullFileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleAction = (action: any) => {
    switch (action.type) {
      case 'LINK':
        window.open(action.value, '_blank');
        break;
      case 'DOWNLOAD':
        const a = document.createElement('a');
        a.href = action.value;
        const fileName = action.fileName || 'resource';
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        break;
      case 'COPY':
        navigator.clipboard.writeText(action.value);
        setCopiedId(action.id);
        setTimeout(() => setCopiedId(null), 2000);
        break;
      case 'FILE':
        if (action.fileData) {
          const a = document.createElement('a');
          a.href = action.fileData;
          const fileName = action.fileName || 'attached_file';
          const extension = action.extension || '.txt';
          a.download = fileName.endsWith(extension) ? fileName : `${fileName}${extension}`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
        } else {
          alert('No file attached to this action.');
        }
        break;
      case 'JS':
        try {
          // Use new Function() instead of eval for safer dynamic execution
          const execute = new Function(action.value);
          execute();
        } catch (e) {
          console.error('Action JS Error:', e);
        }
        break;
    }
  };

  const sanitizedContent = data.content ? DOMPurify.sanitize(data.content, {
    FORBID_TAGS: ['script', 'iframe'],
  }) : '';

  return (
    <div className="flex flex-col min-h-full">
      {data.type === 'PDF' ? (
        <div className="flex-1 flex flex-col items-center justify-center bg-slate-900/50">
          {data.url ? (
            <iframe 
              src={data.url} 
              className="flex-1 w-full border-none"
            />
          ) : (
            <div className="text-center p-8">
              <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-red-500">
                <AlertCircle size={32} />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">No PDF URL Provided</h3>
              <p className="text-slate-400 text-sm max-w-xs">This lesson is configured as a PDF but no source URL was found.</p>
            </div>
          )}
        </div>
      ) : (
        <div className="flex-1 max-w-4xl mx-auto w-full py-16 px-8">
          <div className="mb-12 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center text-blue-500">
                <Zap size={28} />
              </div>
              <h2 className="text-3xl font-black text-white tracking-tighter uppercase">Learning Module</h2>
            </div>
            {data.downloadUrl && (
              <a 
                href={data.downloadUrl}
                download={data.fileName || 'resource'}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 px-6 py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all group"
              >
                <Download size={16} className="text-blue-500 group-hover:scale-110 transition-transform" />
                Download Resources
              </a>
            )}
          </div>

          <div 
            className="prose prose-invert prose-blue max-w-none bg-white/[0.03] border border-white/5 rounded-[2.5rem] p-8 md:p-12 shadow-2xl shadow-black/50 overflow-hidden"
            dangerouslySetInnerHTML={{ __html: sanitizedContent }}
          />

          {/* Code Snippets Section */}
          {data.codeSnippets && data.codeSnippets.length > 0 && (
            <div className="mt-12 space-y-6">
              <h3 className="text-xl font-black text-white uppercase tracking-tighter flex items-center gap-2">
                <Code className="text-blue-500" size={20} />
                Code Resources
              </h3>
              <div className="grid grid-cols-1 gap-4">
                {data.codeSnippets.map((snippet) => (
                  <div key={snippet.id} className="bg-[#050811] border border-white/10 rounded-2xl overflow-hidden group">
                    <div className="px-5 py-3 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                      <div className="flex items-center gap-2">
                        <Terminal size={14} className="text-blue-400" />
                        <span className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                          {snippet.title || snippet.language || 'Code Snippet'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {snippet.allowCopy !== false && (
                          <button 
                            onClick={() => handleCopy(snippet.code, snippet.id)}
                            className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-slate-400 hover:text-white flex items-center gap-2"
                            title="Copy Code"
                          >
                            {copiedId === snippet.id ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
                            <span className="text-[8px] font-black uppercase tracking-widest hidden sm:inline">
                              {copiedId === snippet.id ? 'Copied' : 'Copy'}
                            </span>
                          </button>
                        )}
                        {snippet.allowDownload && (
                          <button 
                            onClick={() => handleDownloadCode(snippet.code, snippet.fileName, snippet.extension)}
                            className="p-1.5 hover:bg-white/10 rounded-md transition-colors text-slate-400 hover:text-white flex items-center gap-2"
                            title="Download Code"
                          >
                            <Download size={14} />
                            <span className="text-[8px] font-black uppercase tracking-widest hidden sm:inline">Download</span>
                          </button>
                        )}
                      </div>
                    </div>
                    <pre className="p-5 overflow-x-auto text-sm font-mono text-slate-300 scrollbar-hide">
                      <code>{snippet.code}</code>
                    </pre>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Actions Section */}
          {data.actions && data.actions.length > 0 && (
            <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {data.actions.map((action) => (
                <button
                  key={action.id}
                  onClick={() => handleAction(action)}
                  className="flex items-center gap-4 p-5 bg-white/[0.03] border border-white/10 rounded-2xl hover:bg-white/[0.06] hover:border-white/20 transition-all group"
                >
                    <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
                      {action.type === 'LINK' && <Zap size={22} />}
                      {action.type === 'DOWNLOAD' && <Download size={22} />}
                      {action.type === 'COPY' && <Copy size={22} />}
                      {action.type === 'JS' && <Terminal size={22} />}
                      {action.type === 'FILE' && <FileText size={22} />}
                    </div>
                    <div className="text-left flex-1 min-w-0">
                      <p className="text-sm font-bold text-white group-hover:text-blue-400 transition-colors uppercase tracking-tight truncate">{action.label}</p>
                      <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                        {action.type === 'LINK' && 'Open Link'}
                        {action.type === 'DOWNLOAD' && 'Download Link'}
                        {action.type === 'COPY' && (copiedId === action.id ? 'Copied to Clipboard' : 'Copy Path')}
                        {action.type === 'JS' && 'System Tool'}
                        {action.type === 'FILE' && 'Download Attached File'}
                      </p>
                    </div>
                </button>
              ))}
            </div>
          )}

          <div className="mt-12 flex flex-col items-center justify-center py-10 border-t border-white/5 gap-6">
            <button 
                onClick={onComplete}
                className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] transition-all active:scale-95 shadow-xl shadow-green-600/20 flex items-center gap-3"
              >
                <CheckCircle2 size={18} />
                Mark Lesson as Complete
              </button>
              <div className="flex flex-col items-center gap-2 text-center opacity-50">
                <p className="text-white font-black text-sm tracking-tight uppercase">Manual Completion</p>
                <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Verify you have reviewed all materials</p>
              </div>
          </div>
        </div>
      )}
    </div>
  );
};

