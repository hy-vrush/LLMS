'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  Plus, 
  Trash2, 
  ChevronUp, 
  ChevronDown, 
  Lock, 
  Unlock, 
  FolderInput, 
  RefreshCw,
  Video,
  FileText,
  HelpCircle,
  ClipboardList,
  GripVertical,
  Save,
  Upload,
  Database,
  Zap,
  Code,
  Terminal,
  Copy,
  ExternalLink,
  CheckCircle2
} from 'lucide-react';
import Image from 'next/image';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import dynamic from 'next/dynamic';
const ReactQuill = dynamic(() => import('react-quill-new'), { 
  ssr: false,
  loading: () => <p className="text-[10px] font-bold text-slate-500 p-4">Loading editor...</p>
});
import 'react-quill-new/dist/quill.snow.css';
import { Course, Module, Lesson, VideoSource, QuizQuestion, QuizData, TaskData, TaskAction, CodeSnippet } from '@/lib/store';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface EditCourseModalProps {
  isOpen: boolean;
  onClose: () => void;
  course: Course;
  onSave: (updatedCourse: Course) => void;
}

const LessonItem = ({ lesson, moduleId, lIndex, handleUpdateLesson, handleRemoveLesson, moveLesson, handleFileUpload, isLast, onConfigure }: any) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div 
      layout
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="flex flex-col lg:flex-row lg:items-center gap-3 group/lesson relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Hover Preview Popout */}
      <AnimatePresence>
        {isHovered && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute bottom-full left-0 mb-2 z-[120] w-64 bg-[#0a0f1d] border border-white/10 rounded-2xl p-4 shadow-2xl pointer-events-none hidden md:block"
          >
            <div className="space-y-3">
              <div className="aspect-video bg-slate-800 rounded-lg overflow-hidden relative">
                <div className="absolute inset-0 flex items-center justify-center">
                  {lesson.type === 'VIDEO' ? <Video size={24} className="text-blue-500 opacity-50" /> : <FileText size={24} className="text-emerald-500 opacity-50" />}
                </div>
                <div className="absolute bottom-2 right-2 px-1.5 py-0.5 bg-black/60 rounded text-[8px] font-black text-white uppercase tracking-widest">
                  {lesson.type || 'LESSON'}
                </div>
              </div>
              <div>
                <h4 className="text-white font-black text-xs leading-tight mb-1">{lesson.title || 'Untitled Lesson'}</h4>
                <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest truncate">
                  {lesson.url || 'No URL provided'}
                </p>
                <p className="text-slate-500 text-[9px] font-bold uppercase tracking-widest mt-1">
                  {lesson.type === 'VIDEO' ? `Source: ${lesson.videoSource || 'DIRECT'}` : 'Document Content'}
                </p>
              </div>
              {lesson.isLocked && (
                <div className="flex items-center gap-2 text-amber-500 text-[8px] font-black uppercase tracking-widest bg-amber-500/10 p-2 rounded-lg border border-amber-500/20">
                  <Lock size={10} /> Locked for Students
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-white/[0.03] hover:bg-white/[0.05] border border-white/5 rounded-xl p-2 flex-1 transition-all group-hover/lesson:border-white/10 shadow-sm">
        <div className="flex items-center gap-2 px-2 border-b sm:border-b-0 sm:border-r border-white/5 pb-1.5 sm:pb-0 w-full sm:w-auto">
          <div className="p-2 bg-slate-800/50 rounded-lg">
            {lesson.type === 'VIDEO' ? <Video className="w-4 h-4 text-blue-400" /> : 
             lesson.type === 'PDF' ? <FileText className="w-4 h-4 text-emerald-400" /> :
             lesson.type === 'QUIZ' ? <HelpCircle className="w-4 h-4 text-purple-400" /> :
             <ClipboardList className="w-4 h-4 text-amber-400" />}
          </div>
          <select 
            value={lesson.type}
            onChange={(e) => handleUpdateLesson(moduleId, lesson.id, { type: e.target.value as any })}
            className="bg-transparent text-slate-300 text-[10px] font-bold uppercase tracking-widest outline-none cursor-pointer"
          >
            <option value="VIDEO" className="bg-slate-900">Video</option>
            <option value="PDF" className="bg-slate-900">PDF</option>
            <option value="QUIZ" className="bg-slate-900">Quiz</option>
            <option value="TASK" className="bg-slate-900">Task</option>
          </select>
        </div>
        
          <div className="flex items-center gap-3 px-3 border-b sm:border-b-0 sm:border-r border-white/5 pb-2 sm:pb-0 w-full sm:w-auto">
            <span className="text-[9px] font-bold text-slate-600 uppercase tracking-widest">Source:</span>
            <select 
              value={lesson.source}
              onChange={(e) => handleUpdateLesson(moduleId, lesson.id, { source: e.target.value as any })}
              className="bg-transparent text-slate-400 text-[10px] font-bold uppercase tracking-widest outline-none cursor-pointer"
            >
              <option value="DYNAMIC" className="bg-slate-900">{lesson.type === 'QUIZ' || lesson.type === 'TASK' ? 'Build' : 'Link'}</option>
              {lesson.type !== 'QUIZ' && <option value="STATIC" className="bg-slate-900">File</option>}
            </select>
          </div>

          <div className="flex-1 flex flex-col sm:flex-row items-start sm:items-center gap-4 w-full">
            <input 
              type="text" 
              value={lesson.title || ''}
              onChange={(e) => handleUpdateLesson(moduleId, lesson.id, { title: e.target.value })}
              className="bg-transparent border-none outline-none text-white text-sm font-bold flex-1 px-2 placeholder:text-slate-700 w-full"
              placeholder="Lesson Title"
            />
            
            <div className="flex-1 w-full lg:max-w-[300px] relative group/input">
            {(lesson.type === 'QUIZ' || lesson.type === 'TASK') ? (
              <button
                onClick={() => onConfigure(moduleId, lesson.id)}
                className="w-full bg-blue-600/10 hover:bg-blue-600/20 border border-blue-500/30 rounded-xl px-4 py-2 text-[11px] text-blue-400 transition-all font-black uppercase tracking-widest flex items-center justify-center gap-2"
              >
                <Zap size={14} className="animate-pulse" />
                Configure {lesson.type}
              </button>
            ) : (
              <>
                <input 
                  type="text" 
                  value={lesson.url || ''}
                  onChange={(e) => handleUpdateLesson(moduleId, lesson.id, { url: e.target.value })}
                  className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2 text-[11px] text-slate-400 outline-none focus:border-blue-500/30 transition-all font-mono truncate"
                  placeholder={lesson.source === 'STATIC' ? "Upload file..." : "Paste URL here..."}
                />
                {lesson.source === 'STATIC' && (
                  <label className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 bg-blue-600 hover:bg-blue-500 rounded-lg cursor-pointer transition-all shadow-lg shadow-blue-600/20">
                    <Upload className="w-3 h-3 text-white" />
                    <input 
                      type="file" 
                      className="hidden" 
                      accept={lesson.type === 'VIDEO' ? "video/*" : "*/*"}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(moduleId, lesson.id, file);
                      }}
                    />
                  </label>
                )}
              </>
            )}
          </div>
        </div>

          <div className="flex items-center gap-1 px-3 border-t sm:border-t-0 sm:border-l border-white/5 pt-2 sm:pt-0 w-full sm:w-auto justify-end">
          <button 
            onClick={() => moveLesson(moduleId, lIndex, 'up')}
            disabled={lIndex === 0}
            className="p-1.5 hover:bg-white/5 disabled:opacity-20 transition-all rounded-lg"
          >
            <ChevronUp className="w-3.5 h-3.5 text-slate-500" />
          </button>
          <button 
            onClick={() => moveLesson(moduleId, lIndex, 'down')}
            disabled={isLast}
            className="p-1.5 hover:bg-white/5 disabled:opacity-20 transition-all rounded-lg"
          >
            <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
          </button>
        </div>

          <div className="flex items-center gap-2 pl-3 border-t sm:border-t-0 sm:border-l border-white/5 pt-2 sm:pt-0 w-full sm:w-auto justify-end">
          <button 
            onClick={() => handleUpdateLesson(moduleId, lesson.id, { isLocked: !lesson.isLocked })}
            className={cn(
              "p-2.5 rounded-xl transition-all border",
              lesson.isLocked 
                ? "bg-amber-500/10 border-amber-500/20 text-amber-500" 
                : "bg-white/5 border-white/5 text-slate-500 hover:text-slate-300"
            )}
            title={lesson.isLocked ? "Unlock Lesson" : "Lock Lesson"}
          >
            {lesson.isLocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
          </button>

          <button 
            onClick={() => handleRemoveLesson(moduleId, lesson.id)}
            className="p-2.5 bg-red-500/5 hover:bg-red-500/10 text-red-500/40 hover:text-red-500 rounded-xl border border-red-500/10 transition-all"
            title="Remove Lesson"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
};

const EditCourseModal: React.FC<EditCourseModalProps> = ({ isOpen, onClose, course, onSave }) => {
  const [formData, setFormData] = useState<Course>(course);
  const [isImporting, setIsImporting] = useState(false);
  const [configuringLesson, setConfiguringLesson] = useState<{moduleId: string, lesson: Lesson} | null>(null);

  useEffect(() => {
    setFormData(course);
  }, [course]);

  const modulesEndRef = React.useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    setTimeout(() => {
      modulesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const handleAddModule = () => {
    const newModule: Module = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Module',
      defaultType: 'DYNAMIC',
      lessons: []
    };
    setFormData({ ...formData, modules: [...formData.modules, newModule] });
    scrollToBottom();
  };

  const handleRemoveModule = (moduleId: string) => {
    setFormData({
      ...formData,
      modules: formData.modules.filter(m => m.id !== moduleId)
    });
  };

  const handleUpdateModule = (moduleId: string, updates: Partial<Module>) => {
    setFormData({
      ...formData,
            modules: (formData.modules || []).map(m => m.id === moduleId ? { ...m, ...updates } : m)
    });
  };

  const handleAddLesson = (moduleId: string) => {
    const newLesson: Lesson = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Lesson',
      type: 'VIDEO',
      source: 'DYNAMIC',
      videoSource: 'DIRECT',
      url: '',
      isLocked: false
    };
    setFormData({
      ...formData,
      modules: (formData.modules || []).map(m => 
        m.id === moduleId ? { ...m, lessons: [...(m.lessons || []), newLesson] } : m
      )
    });
  };

  const handleRemoveLesson = (moduleId: string, lessonId: string) => {
    setFormData({
      ...formData,
      modules: (formData.modules || []).map(m => 
        m.id === moduleId ? { ...m, lessons: (m.lessons || []).filter(l => l.id !== lessonId) } : m
      )
    });
  };

  const fetchYoutubeTitle = async (url: string) => {
    try {
      const response = await fetch(`https://noembed.com/embed?url=${encodeURIComponent(url)}`);
      const data = await response.json();
      return data.title || null;
    } catch (error) {
      console.error('Error fetching YouTube title:', error);
      return null;
    }
  };

  const handleUpdateLesson = async (moduleId: string, lessonId: string, updates: Partial<Lesson>) => {
    let finalUpdates = { ...updates };

    // Auto-detect video source and fetch title if URL is updated
    if (updates.url) {
      const url = updates.url;
      if (url.includes('youtube.com') || url.includes('youtu.be')) {
        finalUpdates.videoSource = 'YOUTUBE';
        finalUpdates.source = 'DYNAMIC';
        
        // Fetch title if not manually set
        if (!updates.title) {
          const title = await fetchYoutubeTitle(url);
          if (title) finalUpdates.title = title;
        }
      } else if (url.includes('drive.google.com')) {
        finalUpdates.videoSource = 'GOOGLE_DRIVE';
        finalUpdates.source = 'DYNAMIC';
      } else if (url.includes('cloudinary.com')) {
        finalUpdates.videoSource = 'CLOUDINARY';
        finalUpdates.source = 'DYNAMIC';
      } else if (url.endsWith('.mp4') || url.endsWith('.m3u8')) {
        finalUpdates.videoSource = 'DIRECT';
      }
    }

    setFormData(prev => ({
      ...prev,
      modules: (prev.modules || []).map(m => 
        m.id === moduleId ? {
          ...m,
          lessons: (m.lessons || []).map(l => {
            if (l.id === lessonId) {
              const updated = { ...l, ...finalUpdates };
              // If source is changed to STATIC, ensure videoSource is DIRECT
              if (finalUpdates.source === 'STATIC') {
                updated.videoSource = 'DIRECT';
              }
              return updated;
            }
            return l;
          })
        } : m
      )
    }));
  };

  const handleFileUpload = (moduleId: string, lessonId: string, file: File) => {
    // Use URL.createObjectURL for session-based preview (fast, no state bloat)
    const url = URL.createObjectURL(file);
    handleUpdateLesson(moduleId, lessonId, { 
      url, 
      localPath: file.name 
    });
    
    // Note: In a production environment, you should upload to a server.
    // Local URLs are temporary and will not persist after page refresh.
    console.log(`File "${file.name}" ready for session preview. Path: ${file.webkitRelativePath || file.name}`);
  };

  const folderInputRef = React.useRef<HTMLInputElement>(null);

  // Set webkitdirectory attribute manually to ensure cross-browser support in React
  useEffect(() => {
    if (folderInputRef.current) {
      folderInputRef.current.setAttribute('webkitdirectory', '');
      folderInputRef.current.setAttribute('directory', '');
    }
  }, []);

  const handleFolderUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    const fileArray = Array.from(files);
    // Filter for common media types
    const supportedFiles = fileArray.filter(file => 
      file.type.startsWith('video/') || 
      file.type === 'application/pdf' ||
      file.name.toLowerCase().endsWith('.mp4') ||
      file.name.toLowerCase().endsWith('.pdf')
    );

    if (supportedFiles.length === 0) {
      alert('No supported files (MP4, PDF) found in the selected folder.');
      return;
    }

    const folderName = files[0].webkitRelativePath.split('/')[0] || 'Local Import';
    
    const confirmImport = confirm(`Found ${supportedFiles.length} supported files in "${folderName}". Import as a new module?\n\nNote: Local files are for session preview only. For permanent hosting, please upload to a server or use cloud links.`);
    if (!confirmImport) return;

    try {
      const newLessons: Lesson[] = supportedFiles.map((file) => {
        // Use URL.createObjectURL for session-based preview
        const url = URL.createObjectURL(file);
        return {
          id: Math.random().toString(36).substr(2, 9),
          title: file.name.replace(/\.[^/.]+$/, ""),
          type: file.type.startsWith('video/') ? 'VIDEO' : 'PDF',
          source: 'STATIC',
          videoSource: 'DIRECT',
          url: url,
          localPath: file.webkitRelativePath || file.name,
          isLocked: false
        };
      });

      const newModule: Module = {
        id: Math.random().toString(36).substr(2, 9),
        title: folderName,
        defaultType: 'STATIC',
        lessons: newLessons
      };

      setFormData(prev => ({
        ...prev,
        modules: [...(prev.modules || []), newModule]
      }));

      alert(`Successfully imported module "${folderName}" with ${newLessons.length} lessons.`);
    } catch (error) {
      console.error('Folder import error:', error);
      alert('Failed to import folder. Please try again.');
    }
  };

  const handleImportPlaylist = async (moduleId: string, directUrl?: string) => {
    const playlistUrl = directUrl || prompt('Enter YouTube Playlist URL:');
    if (!playlistUrl) return;

    let playlistId = '';
    if (playlistUrl.includes('list=')) {
      playlistId = playlistUrl.split('list=')[1].split('&')[0];
    } else {
      alert('Invalid Playlist URL. Please make sure it contains "list="');
      return;
    }

    setIsImporting(true);
    try {
      const response = await fetch(`/api/youtube/playlist?playlistId=${playlistId}`);
      if (!response.ok) throw new Error('Failed to fetch playlist');
      
      const data = await response.json();
      if (data.error) throw new Error(data.error);

      const newLessons: Lesson[] = data.videos.map((video: any) => ({
        id: Math.random().toString(36).substr(2, 9),
        title: video.title,
        type: 'VIDEO',
        source: 'DYNAMIC',
        videoSource: 'YOUTUBE',
        url: `https://www.youtube.com/watch?v=${video.id}&list=${playlistId}`,
        duration: video.duration,
        isLocked: false
      }));

      setFormData(prev => ({
        ...prev,
        modules: (prev.modules || []).map(m => 
          m.id === moduleId ? { ...m, lessons: [...(m.lessons || []), ...newLessons] } : m
        )
      }));

      alert(`Successfully imported ${newLessons.length} lessons from "${data.title}"!`);
    } catch (error) {
      console.error('Error importing playlist:', error);
      alert('Failed to import playlist. Please check the URL and try again.');
    } finally {
      setIsImporting(false);
    }
  };

  const handleExportJSON = () => {
    const dataStr = JSON.stringify(formData, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = `${formData.title.replace(/\s+/g, '_')}_export.json`;

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  };

  const importJsonRef = React.useRef<HTMLInputElement>(null);

  const handleImportJSON = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target?.result as string);
        
        // Basic validation
        if (!importedData.title || !Array.isArray(importedData.modules)) {
          throw new Error('Invalid course data format. Missing title or modules array.');
        }

        // Check for path errors (missing URLs for static content)
        const errors: string[] = [];
        importedData.modules.forEach((mod: any) => {
          if (mod.lessons) {
            mod.lessons.forEach((lesson: any) => {
              if (lesson.source === 'STATIC' && (!lesson.url || lesson.url === '')) {
                const pathInfo = lesson.localPath ? `\n   Path: ${lesson.localPath}` : '';
                errors.push(`- Module: "${mod.title}" -> Lesson: "${lesson.title}"${pathInfo}`);
              }
            });
          }
        });

        // Preserve original course ID if importing into existing, or use imported ID
        const finalData = { ...importedData, id: course.id || importedData.id };
        setFormData(finalData);
        
        if (errors.length > 0) {
          alert(`Imported with ${errors.length} path errors for static content:\n\n${errors.join('\n')}\n\nPlease update these lessons with correct file paths or URLs.`);
        } else {
          alert('Course data imported successfully!');
        }
      } catch (err) {
        alert('Failed to import JSON: ' + (err instanceof Error ? err.message : 'Unknown error'));
      }
      // Reset input
      if (importJsonRef.current) importJsonRef.current.value = '';
    };
    reader.readAsText(file);
  };

  const moveModule = (index: number, direction: 'up' | 'down') => {
    const newModules = [...formData.modules];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= newModules.length) return;
    [newModules[index], newModules[targetIndex]] = [newModules[targetIndex], newModules[index]];
    setFormData({ ...formData, modules: newModules });
  };

  const moveLesson = (moduleId: string, index: number, direction: 'up' | 'down') => {
    setFormData({
      ...formData,
      modules: (formData.modules || []).map(m => {
        if (m.id !== moduleId) return m;
        const newLessons = [...m.lessons];
        const targetIndex = direction === 'up' ? index - 1 : index + 1;
        if (targetIndex < 0 || targetIndex >= newLessons.length) return m;
        [newLessons[index], newLessons[targetIndex]] = [newLessons[targetIndex], newLessons[index]];
        return { ...m, lessons: newLessons };
      })
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 md:p-8 bg-black/90 backdrop-blur-md overflow-y-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="bg-[#0a0f1d] border border-white/10 rounded-3xl w-full max-w-6xl shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] overflow-hidden my-auto flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-6 md:p-8 border-b border-white/5 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 bg-gradient-to-br from-blue-600/5 via-transparent to-purple-600/5">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl overflow-hidden border-2 border-white/10 bg-slate-800 shadow-xl relative group">
              <Image 
                src={formData.thumbnailUrl || 'https://picsum.photos/seed/placeholder/200/200'} 
                alt="Course" 
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-110"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <Upload className="w-6 h-6 text-white" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2 py-0.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-[10px] font-bold text-blue-400 uppercase tracking-wider">
                  Course Editor
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px] font-bold text-emerald-400 uppercase tracking-wider">
                  {formData.modules.length} Modules
                </span>
              </div>
              <h2 className="text-2xl font-bold text-white tracking-tight">{formData.title}</h2>
              <p className="text-sm text-slate-400 font-medium">{formData.batch}</p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* Visibility Toggle */}
            <button 
              onClick={() => setFormData({ ...formData, isPublic: !formData.isPublic })}
              className={cn(
                "flex items-center gap-2 px-4 py-2 border rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg",
                formData.isPublic || formData.isPublic === undefined
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500 shadow-emerald-500/10" 
                  : "bg-amber-500/10 border-amber-500/30 text-amber-500 shadow-amber-500/10"
              )}
            >
              {formData.isPublic || formData.isPublic === undefined ? <Zap size={14} className="animate-pulse" /> : <Lock size={14} />}
              {formData.isPublic || formData.isPublic === undefined ? 'Public' : 'COMING SOON'}
            </button>

            <input 
              type="file" 
              ref={importJsonRef} 
              className="hidden" 
              accept=".json" 
              onChange={handleImportJSON} 
            />
            <div className="flex items-center bg-white/5 rounded-xl p-1 border border-white/10">
              <button 
                onClick={() => importJsonRef.current?.click()}
                className="px-4 py-2 hover:bg-white/5 text-slate-300 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-2"
              >
                <Upload className="w-3.5 h-3.5" />
                Import
              </button>
              <div className="w-px h-4 bg-white/10 mx-1" />
              <button 
                onClick={handleExportJSON}
                className="px-4 py-2 hover:bg-white/5 text-slate-300 text-xs font-bold uppercase tracking-wider rounded-lg transition-all flex items-center gap-2"
              >
                <Save className="w-3.5 h-3.5" />
                Export
              </button>
            </div>
            
            <button 
              onClick={onClose}
              className="p-3 bg-white/5 hover:bg-white/10 rounded-xl border border-white/10 transition-all group"
            >
              <X className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
          {/* Section 1: Course Metadata */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-blue-700 flex items-center justify-center text-white shadow-lg shadow-blue-600/20">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white tracking-tight">Course Metadata</h3>
                <p className="text-xs text-slate-500">Basic information and branding for your course</p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Course Title</label>
                <div className="relative group">
                  <input 
                    type="text" 
                    value={formData.title || ''}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:border-blue-500/50 focus:bg-white/[0.08] outline-none transition-all text-white font-medium placeholder:text-slate-600 text-sm"
                    placeholder="e.g. Advanced React Patterns"
                  />
                  <div className="absolute inset-0 rounded-xl bg-blue-500/5 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Batch Name</label>
                <div className="relative group">
                  <input 
                    type="text" 
                    value={formData.batch || ''}
                    onChange={(e) => setFormData({ ...formData, batch: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:border-blue-500/50 focus:bg-white/[0.08] outline-none transition-all text-white font-medium placeholder:text-slate-600 text-sm"
                    placeholder="e.g. Cohort 2024"
                  />
                  <div className="absolute inset-0 rounded-xl bg-blue-500/5 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity" />
                </div>
              </div>
              <div className="space-y-2 bg-white/[0.02] border border-white/5 p-5 rounded-[2rem] transition-colors hover:bg-white/[0.04]">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">Sort Priority</label>
                  <span className="text-[9px] font-mono text-slate-500 bg-white/5 px-2.5 py-1 rounded-lg border border-white/5 uppercase tracking-widest">Weight: {formData.priority || 0}</span>
                </div>
                <div className="relative group">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-blue-500 transition-colors">
                    <Zap size={14} />
                  </div>
                  <input 
                    type="number" 
                    value={formData.priority || 0}
                    onChange={(e) => setFormData({ ...formData, priority: parseInt(e.target.value) || 0 })}
                    className="w-full bg-black/20 border border-white/10 rounded-[1.25rem] pl-11 pr-4 py-3 focus:border-blue-500/50 focus:bg-black/40 outline-none transition-all text-white font-mono text-sm placeholder:text-slate-700"
                    placeholder="0"
                  />
                  <div className="absolute inset-0 rounded-[1.25rem] bg-blue-500/5 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity" />
                </div>
                <p className="text-[9px] text-slate-600 font-bold uppercase tracking-tight ml-1 opacity-60">Higher numbers appear first in the course list</p>
              </div>
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Thumbnail URL</label>
              <div className="relative group">
                <input 
                  type="text" 
                  value={formData.thumbnailUrl || ''}
                  onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:border-blue-500/50 focus:bg-white/[0.08] outline-none transition-all text-white font-medium placeholder:text-slate-600 text-sm"
                  placeholder="https://images.unsplash.com/..."
                />
                <div className="absolute inset-0 rounded-xl bg-blue-500/5 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity" />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1 flex items-center gap-2">
                  <Database size={10} className="text-purple-500" /> Google Sheet ID
                </label>
                <div className="relative group">
                  <input 
                    type="text" 
                    value={formData.googleSheetId || ''}
                    onChange={(e) => setFormData({ ...formData, googleSheetId: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:border-blue-500/50 focus:bg-white/[0.08] outline-none transition-all text-white font-medium placeholder:text-slate-600 text-sm"
                    placeholder="Sheet ID for sync"
                  />
                  <div className="absolute inset-0 rounded-xl bg-purple-500/5 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Course Description</label>
                <div className="relative group">
                  <textarea 
                    value={formData.description || ''}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 focus:border-blue-500/50 focus:bg-white/[0.08] outline-none transition-all text-white font-medium placeholder:text-slate-600 min-h-[42px] resize-none text-sm"
                    placeholder="Brief description..."
                  />
                  <div className="absolute inset-0 rounded-xl bg-blue-500/5 opacity-0 group-focus-within:opacity-100 pointer-events-none transition-opacity" />
                </div>
              </div>
            </div>
          </section>

          {/* Section 2: Modules & Content */}
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-purple-700 flex items-center justify-center text-white shadow-lg shadow-purple-600/20">
                  <ClipboardList className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white tracking-tight">Curriculum Structure</h3>
                  <p className="text-xs text-slate-500">Manage modules, lessons, and content delivery</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <input 
                  type="file" 
                  ref={folderInputRef}
                  className="hidden" 
                  {...({ webkitdirectory: "", directory: "", multiple: true } as any)}
                  onChange={handleFolderUpload}
                />
                <button 
                  onClick={() => folderInputRef.current?.click()}
                  className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Sync Folder
                </button>
                <button 
                  onClick={handleAddModule}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all shadow-xl shadow-blue-600/20 active:scale-95"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Module
                </button>
              </div>
            </div>

            <div className="space-y-6">
              {formData.modules?.map((module, mIndex) => (
                <motion.div 
                  key={module.id} 
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white/[0.02] border border-white/5 rounded-xl overflow-hidden group/module"
                >
                  <div className="p-4 bg-white/[0.03] border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-3 flex-1">
                      <div className="p-2 bg-slate-800/50 rounded-xl border border-white/5 group-hover/module:border-blue-500/30 transition-colors">
                        <FolderInput className="w-4 h-4 text-blue-400" />
                      </div>
                      <div className="flex-1">
                        <input 
                          type="text" 
                          value={module.title || ''}
                          onChange={(e) => handleUpdateModule(module.id, { title: e.target.value })}
                          className="bg-transparent border-none outline-none text-white font-bold text-lg w-full focus:ring-0 placeholder:text-slate-700"
                          placeholder="Module Title"
                        />
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Delivery Mode:</span>
                          <select 
                            value={module.defaultType}
                            onChange={(e) => handleUpdateModule(module.id, { defaultType: e.target.value as 'DYNAMIC' | 'STATIC' })}
                            className="bg-transparent text-blue-400 text-[9px] font-bold uppercase tracking-widest outline-none cursor-pointer hover:text-blue-300 transition-colors"
                          >
                            <option value="DYNAMIC" className="bg-slate-900">Dynamic Links</option>
                            <option value="STATIC" className="bg-slate-900">Static Uploads</option>
                          </select>
                          <div className="h-2 w-px bg-white/10" />
                          <div className="flex items-center gap-1.5">
                            <Database size={9} className="text-slate-600" />
                            <input 
                              type="text"
                              value={module.googleSheetId || ''}
                              onChange={(e) => handleUpdateModule(module.id, { googleSheetId: e.target.value })}
                              placeholder="Sheet ID"
                              className="bg-transparent border-none outline-none text-[9px] font-bold text-purple-400 w-24 focus:ring-0 placeholder:text-slate-800"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <button 
                        onClick={() => handleUpdateModule(module.id, { isLocked: !module.isLocked })}
                        className={cn(
                          "p-2 rounded-lg transition-all border",
                          module.isLocked 
                            ? "bg-amber-500/10 border-amber-500/20 text-amber-500" 
                            : "bg-white/5 border-white/10 text-slate-500 hover:text-slate-300"
                        )}
                        title={module.isLocked ? "Unlock Module" : "Lock Module"}
                      >
                        {module.isLocked ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
                      </button>

                      <div className="flex items-center bg-white/5 rounded-lg overflow-hidden border border-white/10 p-0.5">
                        <button 
                          onClick={() => moveModule(mIndex, 'up')}
                          disabled={mIndex === 0}
                          className="p-1.5 hover:bg-white/5 disabled:opacity-20 transition-all"
                        >
                          <ChevronUp className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                        <div className="w-px h-3 bg-white/10 mx-0.5" />
                        <button 
                          onClick={() => moveModule(mIndex, 'down')}
                          disabled={mIndex === formData.modules.length - 1}
                          className="p-1.5 hover:bg-white/5 disabled:opacity-20 transition-all"
                        >
                          <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => handleRemoveModule(module.id)}
                        className="p-2 bg-red-500/5 hover:bg-red-500/10 text-red-500/60 hover:text-red-500 rounded-lg border border-red-500/10 transition-all"
                        title="Delete Module"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>                    <div className="p-4 space-y-3">
                    <AnimatePresence mode="popLayout">
                      {module.lessons?.map((lesson, lIndex) => (
                        <LessonItem 
                          key={lesson.id}
                          lesson={lesson}
                          moduleId={module.id}
                          lIndex={lIndex}
                          handleUpdateLesson={handleUpdateLesson}
                          handleRemoveLesson={handleRemoveLesson}
                          moveLesson={moveLesson}
                          handleFileUpload={handleFileUpload}
                          isLast={lIndex === module.lessons.length - 1}
                          onConfigure={(mId: string, lId: string) => {
                            const l = module.lessons.find(less => less.id === lId);
                            if (l) setConfiguringLesson({ moduleId: mId, lesson: l });
                          }}
                        />
                      ))}
                    </AnimatePresence>

                    <div className="flex items-center gap-6 pt-4 pl-4">
                      <button 
                        onClick={() => handleAddLesson(module.id)}
                        className="flex items-center gap-2 text-blue-400 hover:text-blue-300 text-[11px] font-bold uppercase tracking-widest transition-all group"
                      >
                        <div className="p-1.5 bg-blue-500/10 rounded-lg group-hover:bg-blue-500/20 transition-colors">
                          <Plus className="w-3.5 h-3.5" />
                        </div>
                        Add Lesson
                      </button>
                      <div className="flex flex-wrap items-center gap-4">
                        <button 
                          onClick={() => handleImportPlaylist(module.id)}
                          disabled={isImporting}
                          className={cn(
                            "flex items-center gap-2 text-emerald-400 hover:text-emerald-300 text-[11px] font-bold uppercase tracking-widest transition-all group",
                            isImporting && "opacity-50 cursor-not-allowed"
                          )}
                        >
                          <div className="p-1.5 bg-emerald-500/10 rounded-lg group-hover:bg-emerald-500/20 transition-colors">
                            {isImporting ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Video className="w-3.5 h-3.5" />}
                          </div>
                          {isImporting ? 'Importing...' : 'Import Playlist'}
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              <div ref={modulesEndRef} />
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="p-4 md:p-6 border-t border-white/5 bg-slate-900/80 backdrop-blur-xl flex items-center justify-between">
          <p className="text-[10px] text-slate-500 font-medium hidden md:block">
            All changes are saved locally until you click &quot;Save Changes&quot;.
          </p>
          <div className="flex items-center gap-3 w-full md:w-auto">
            <button 
              onClick={onClose}
              className="flex-1 md:flex-none px-6 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 font-bold rounded-xl transition-all border border-white/10 text-xs"
            >
              Cancel
            </button>
            <button 
              onClick={() => onSave(formData)}
              className="flex-1 md:flex-none flex items-center justify-center gap-2 px-8 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-xl transition-all shadow-2xl shadow-emerald-600/20 active:scale-95 text-xs"
            >
              <Save className="w-4 h-4" />
              Save Changes
            </button>
          </div>
        </div>
        {/* Configuration Overlay */}
        <AnimatePresence>
          {configuringLesson && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-[150] bg-[#050811]/95 backdrop-blur-2xl flex flex-col p-6 md:p-12 overflow-hidden"
            >
              <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col min-h-0">
                <div className="flex items-center justify-between mb-10 shrink-0">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
                      {configuringLesson.lesson.type === 'QUIZ' ? <HelpCircle size={24} /> : <Zap size={24} />}
                    </div>
                    <div>
                      <h2 className="text-2xl font-black text-white tracking-tight uppercase">
                        Configure {configuringLesson.lesson.type}
                      </h2>
                      <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
                        {configuringLesson.lesson.title}
                      </p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setConfiguringLesson(null)}
                    className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl border border-white/10 transition-all text-slate-400 hover:text-white"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto pr-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent">
                  {configuringLesson.lesson.type === 'QUIZ' ? (
                    <QuizEditor 
                      data={configuringLesson.lesson.quizData || { questions: [] }} 
                      onSave={(data) => {
                        handleUpdateLesson(configuringLesson.moduleId, configuringLesson.lesson.id, { quizData: data });
                        setConfiguringLesson(null);
                      }}
                    />
                  ) : (
                    <TaskEditor 
                      data={configuringLesson.lesson.taskData || { type: 'PAGE', content: '' }} 
                      lessonTitle={configuringLesson.lesson.title}
                      onSave={(data) => {
                        handleUpdateLesson(configuringLesson.moduleId, configuringLesson.lesson.id, { taskData: data });
                        setConfiguringLesson(null);
                      }}
                    />
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};


export default EditCourseModal;

const QuizEditor = ({ data, onSave }: { data: QuizData, onSave: (data: QuizData) => void }) => {
  const [questions, setQuestions] = useState<QuizQuestion[]>(data.questions);

  const addQuestion = () => {
    const newQuestion: QuizQuestion = {
      id: Math.random().toString(36).substr(2, 9),
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0
    };
    setQuestions([...questions, newQuestion]);
  };

  const updateQuestion = (id: string, updates: Partial<QuizQuestion>) => {
    setQuestions(questions.map(q => q.id === id ? { ...q, ...updates } : q));
  };

  const removeQuestion = (id: string) => {
    setQuestions(questions.filter(q => q.id !== id));
  };

  return (
    <div className="space-y-8 pb-10">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <HelpCircle className="text-blue-500" size={20} />
          <h3 className="text-lg font-black text-white uppercase tracking-tighter">MCQ Builder</h3>
        </div>
        <button 
          onClick={addQuestion}
          className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-blue-600/20"
        >
          <Plus size={16} /> Add Question
        </button>
      </div>

      <div className="space-y-6">
        {questions.map((q, qIndex) => (
          <div key={q.id} className="p-6 bg-white/5 border border-white/10 rounded-3xl space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center text-[10px]">{qIndex + 1}</span>
                  Question Text
                </label>
                <input 
                  type="text"
                  value={q.question}
                  onChange={(e) => updateQuestion(q.id, { question: e.target.value })}
                  placeholder="Enter your question here..."
                  className="w-full bg-[#050811] border border-white/10 rounded-xl px-4 py-3 text-sm font-bold text-white outline-none focus:border-blue-500/50"
                />
              </div>
              <button 
                onClick={() => removeQuestion(q.id)}
                className="mt-6 p-3 bg-red-500/5 hover:bg-red-500/10 text-red-500/40 hover:text-red-500 rounded-xl transition-all"
              >
                <Trash2 size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {q.options.map((opt, oIndex) => (
                <div key={oIndex} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-[9px] font-black text-slate-600 uppercase tracking-widest">Option {oIndex + 1}</label>
                    <button 
                      onClick={() => updateQuestion(q.id, { correctAnswer: oIndex })}
                      className={cn(
                        "text-[8px] font-black uppercase tracking-widest px-2 py-1 rounded-full transition-all",
                        q.correctAnswer === oIndex ? "bg-green-500 text-white" : "bg-white/5 text-slate-600 hover:text-slate-400"
                      )}
                    >
                      {q.correctAnswer === oIndex ? 'Correct Answer' : 'Mark Correct'}
                    </button>
                  </div>
                  <input 
                    type="text"
                    value={opt}
                    onChange={(e) => {
                      const newOptions = [...q.options];
                      newOptions[oIndex] = e.target.value;
                      updateQuestion(q.id, { options: newOptions });
                    }}
                    placeholder={`Option ${oIndex + 1}`}
                    className={cn(
                      "w-full bg-[#050811] border rounded-xl px-4 py-3 text-xs font-bold text-slate-300 outline-none transition-all",
                      q.correctAnswer === oIndex ? "border-green-500/50" : "border-white/10 focus:border-blue-500/50"
                    )}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}

        {questions.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
            <HelpCircle size={48} className="mx-auto text-slate-800 mb-4" />
            <p className="text-slate-500 font-black uppercase tracking-widest text-xs">No questions added yet</p>
          </div>
        )}
      </div>

      <div className="pt-10 flex justify-end">
        <button 
          onClick={() => onSave({ questions })}
          className="flex items-center gap-3 px-10 py-5 bg-white text-black hover:bg-slate-100 text-xs font-black uppercase tracking-[0.2em] rounded-2xl transition-all shadow-2xl shadow-blue-600/20 active:scale-95"
        >
          <Save size={18} /> Save Quiz
        </button>
      </div>
    </div>
  );
};

const TaskEditor = ({ data, lessonTitle, onSave }: { data: TaskData, lessonTitle: string, onSave: (data: TaskData) => void }) => {
  const [taskData, setTaskData] = useState<TaskData>(data);
  const [downloadLink, setDownloadLink] = useState(data.downloadUrl || '');

  const addAction = () => {
    const newAction: TaskAction = {
      id: Math.random().toString(36).substring(2, 9),
      label: 'New Action',
      type: 'LINK',
      value: ''
    };
    setTaskData({ ...taskData, actions: [...(taskData.actions || []), newAction] });
  };

  const updateAction = (id: string, updates: Partial<TaskAction>) => {
    setTaskData({
      ...taskData,
      actions: (taskData.actions || []).map(a => a.id === id ? { ...a, ...updates } : a)
    });
  };

  const removeAction = (id: string) => {
    setTaskData({
      ...taskData,
      actions: (taskData.actions || []).filter(a => a.id !== id)
    });
  };

  const addSnippet = () => {
    const newSnippet: CodeSnippet = {
      id: Math.random().toString(36).substring(2, 9),
      code: '',
      title: 'New Snippet',
      allowCopy: true,
      allowDownload: false
    };
    setTaskData({ ...taskData, codeSnippets: [...(taskData.codeSnippets || []), newSnippet] });
  };

  const updateSnippet = (id: string, updates: Partial<CodeSnippet>) => {
    setTaskData({
      ...taskData,
      codeSnippets: (taskData.codeSnippets || []).map(s => s.id === id ? { ...s, ...updates } : s)
    });
  };

  const removeSnippet = (id: string) => {
    setTaskData({
      ...taskData,
      codeSnippets: (taskData.codeSnippets || []).filter(s => s.id !== id)
    });
  };

  return (
    <div className="space-y-12 pb-10">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Task Delivery Type</label>
          <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10">
            <button 
              onClick={() => setTaskData({ ...taskData, type: 'PAGE' })}
              className={cn(
                "flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                taskData.type === 'PAGE' ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-500 hover:text-slate-300"
              )}
            >
              Interactive Page
            </button>
            <button 
              onClick={() => setTaskData({ ...taskData, type: 'PDF' })}
              className={cn(
                "flex-1 py-3 px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all",
                taskData.type === 'PDF' ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20" : "text-slate-500 hover:text-slate-300"
              )}
            >
              PDF Document
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Global Download Resource (Optional)</label>
          <div className="relative group">
            <input 
              type="text"
              value={downloadLink}
              onChange={(e) => setDownloadLink(e.target.value)}
              placeholder="e.g. Cloudinary Download Link"
              className="w-full bg-[#050811] border border-white/10 rounded-2xl px-6 py-4 text-xs font-bold text-white outline-none focus:border-blue-500/50 pr-12"
            />
            <div className="absolute right-4 top-1/2 -translate-y-1/2 p-1.5 bg-white/5 border border-white/10 rounded-lg">
              <Upload size={14} className="text-slate-500" />
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
          {taskData.type === 'PAGE' ? 'Primary Content' : 'PDF Viewer Link'}
        </label>
        
        {taskData.type === 'PAGE' ? (
          <div className="min-h-[400px] bg-white text-black rounded-3xl overflow-hidden border border-white/10">
            <ReactQuill 
              theme="snow" 
              value={taskData.content || ''}
              onChange={(val) => setTaskData({ ...taskData, content: val })}
              placeholder="Start designing your task page..."
              modules={{
                toolbar: [
                  [{ 'header': [1, 2, 3, false] }],
                  ['bold', 'italic', 'underline', 'strike', 'blockquote'],
                  [{'list': 'ordered'}, {'list': 'bullet'}, {'indent': '-1'}, {'indent': '+1'}],
                  ['link', 'image', 'code-block'],
                  ['clean']
                ],
              }}
              className="h-[350px]"
            />
          </div>
        ) : (
          <div className="p-8 border-2 border-dashed border-white/5 rounded-[3rem] text-center space-y-4">
            <FileText size={48} className="mx-auto text-slate-800" />
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Using the provided Lesson URL for the PDF viewer</p>
          </div>
        )}
      </div>

      {/* Action Buttons Editor */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-blue-600/10 rounded-lg text-blue-500 border border-blue-500/20">
               <Zap size={18} />
             </div>
             <h3 className="text-lg font-black text-white uppercase tracking-tighter">Interactive Action Buttons</h3>
          </div>
          <button 
            onClick={addAction}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-blue-600/20"
          >
            <Plus size={14} /> Add Button
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(taskData.actions || []).map((action) => (
            <div key={action.id} className="p-5 bg-white/5 border border-white/10 rounded-[2rem] space-y-4 group">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <select 
                    value={action.type}
                    onChange={(e) => updateAction(action.id, { type: e.target.value as any })}
                    className="bg-transparent text-blue-400 text-[10px] font-black uppercase tracking-widest outline-none cursor-pointer"
                  >
                    <option value="LINK" className="bg-slate-900">Link</option>
                    <option value="DOWNLOAD" className="bg-slate-900">Download Link</option>
                    <option value="COPY" className="bg-slate-900">Copy Path</option>
                    <option value="JS" className="bg-slate-900">System JS / Link</option>
                    <option value="FILE" className="bg-slate-900">Attached File</option>
                  </select>
                </div>
                <button 
                  onClick={() => removeAction(action.id)}
                  className="p-2 text-slate-600 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="space-y-3">
                <input 
                  type="text"
                  value={action.label}
                  onChange={(e) => updateAction(action.id, { label: e.target.value })}
                  placeholder="Button Label"
                  className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-xs font-bold text-white outline-none focus:border-blue-500/30"
                />
                {action.type === 'DOWNLOAD' ? (
                  <input 
                    type="text"
                    value={action.fileName || ''}
                    onChange={(e) => updateAction(action.id, { fileName: e.target.value })}
                    placeholder="File Name (e.g. guide.pdf)"
                    className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-[10px] font-bold text-blue-400 outline-none focus:border-blue-500/30"
                  />
                ) : action.type === 'FILE' && (
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                       <select
                        value={action.extension || '.txt'}
                        onChange={(e) => updateAction(action.id, { extension: e.target.value })}
                        className="bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-[9px] font-black text-blue-400 uppercase tracking-widest outline-none"
                      >
                        <option value=".txt">.txt</option>
                        <option value=".py">.py</option>
                        <option value=".ipynb">.ipynb</option>
                        <option value=".js">.js</option>
                        <option value=".json">.json</option>
                        <option value=".html">.html</option>
                        <option value=".css">.css</option>
                        <option value=".csv">.csv</option>
                        <option value=".xlsx">.xlsx</option>
                        <option value=".docx">.docx</option>
                      </select>
                      <input 
                        type="text"
                        value={action.fileName || ''}
                        onChange={(e) => updateAction(action.id, { fileName: e.target.value })}
                        placeholder="File Name"
                        className="flex-1 bg-black/40 border border-white/5 rounded-xl px-4 py-2 text-[10px] font-bold text-white outline-none focus:border-blue-500/30"
                      />
                    </div>
                    
                    <div 
                      className="border-2 border-dashed border-white/10 rounded-2xl p-4 text-center group/drop relative hover:border-blue-500/30 transition-colors"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        const file = e.dataTransfer.files[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = (re) => {
                            updateAction(action.id, { 
                              fileData: re.target?.result as string,
                              fileName: file.name.split('.')[0],
                              extension: `.${file.name.split('.').pop()}`
                            });
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    >
                      <input 
                        type="file"
                        className="absolute inset-0 opacity-0 cursor-pointer"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            const reader = new FileReader();
                            reader.onload = (re) => {
                              updateAction(action.id, { 
                                fileData: re.target?.result as string,
                                fileName: file.name.split('.')[0],
                                extension: `.${file.name.split('.').pop()}`
                              });
                            };
                            reader.readAsDataURL(file);
                          }
                        }}
                      />
                      {action.fileData ? (
                        <div className="flex items-center justify-center gap-2 text-emerald-400">
                          <CheckCircle2 size={14} />
                          <span className="text-[9px] font-bold uppercase tracking-widest truncate max-w-[150px]">
                            {action.fileName}{action.extension} Attached
                          </span>
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1 opacity-40 group-hover/drop:opacity-100 transition-opacity">
                          <Upload size={14} className="text-slate-500" />
                          <span className="text-[8px] font-black uppercase tracking-widest">Drag & Drop or Click to Upload</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {action.type !== 'FILE' && (
                  <textarea 
                    value={action.value}
                    onChange={(e) => updateAction(action.id, { value: e.target.value })}
                    placeholder={action.type === 'JS' ? 'console.log("Hello World"); // or script URL' : 'URL or Path'}
                    className="w-full bg-black/40 border border-white/5 rounded-xl px-4 py-2.5 text-[10px] font-mono text-slate-400 outline-none focus:border-blue-500/30 min-h-[60px] resize-none"
                  />
                )}
              </div>
            </div>
          ))}
          {(taskData.actions || []).length === 0 && (
            <div className="md:col-span-2 py-10 text-center border-2 border-dashed border-white/5 rounded-[2.5rem] text-slate-700">
              <p className="text-[10px] font-black uppercase tracking-widest">No interactive buttons added</p>
            </div>
          )}
        </div>
      </div>

      {/* Code Snippets Editor */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
             <div className="p-2 bg-emerald-600/10 rounded-lg text-emerald-500 border border-emerald-500/20">
               <Terminal size={18} />
             </div>
             <h3 className="text-lg font-black text-white uppercase tracking-tighter">Code Resources</h3>
          </div>
          <button 
            onClick={addSnippet}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-xl shadow-emerald-600/20"
          >
            <Plus size={14} /> Add Snippet
          </button>
        </div>

        <div className="space-y-4">
          {(taskData.codeSnippets || []).map((snippet) => (
            <div key={snippet.id} className="bg-white/5 border border-white/10 rounded-[2rem] overflow-hidden">
              <div className="p-4 border-b border-white/5 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-3 flex-1">
                  <input 
                    type="text"
                    value={snippet.title || ''}
                    onChange={(e) => updateSnippet(snippet.id, { title: e.target.value })}
                    placeholder="Snippet Title"
                    className="bg-transparent border-none outline-none text-[10px] font-black text-slate-300 uppercase tracking-widest flex-1"
                  />
                  <div className="flex items-center gap-2">
                    <select
                      value={snippet.extension || '.txt'}
                      onChange={(e) => updateSnippet(snippet.id, { extension: e.target.value })}
                      className="bg-black/40 border border-white/10 rounded-lg px-2 py-1 text-[9px] font-black text-blue-400 uppercase tracking-widest outline-none"
                    >
                      <option value=".txt">.txt</option>
                      <option value=".py">.py</option>
                      <option value=".ipynb">.ipynb</option>
                      <option value=".js">.js</option>
                      <option value=".json">.json</option>
                      <option value=".html">.html</option>
                      <option value=".css">.css</option>
                      <option value=".csv">.csv</option>
                      <option value=".xlsx">.xlsx</option>
                      <option value=".docx">.docx</option>
                    </select>
                    <input 
                      type="text"
                      value={snippet.fileName || ''}
                      onChange={(e) => updateSnippet(snippet.id, { fileName: e.target.value })}
                      placeholder="File Name"
                      className="bg-black/40 border border-white/10 rounded-lg px-3 py-1 text-[9px] font-bold text-white outline-none focus:border-blue-500/30 w-24"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={snippet.allowCopy !== false}
                        onChange={(e) => updateSnippet(snippet.id, { allowCopy: e.target.checked })}
                        className="w-3 h-3 rounded bg-black/40 border-white/10 text-blue-600"
                      />
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Allow Copy</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="checkbox"
                        checked={snippet.allowDownload}
                        onChange={(e) => updateSnippet(snippet.id, { allowDownload: e.target.checked })}
                        className="w-3 h-3 rounded bg-black/40 border-white/10 text-blue-600"
                      />
                      <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Allow Download</span>
                    </label>
                  </div>
                </div>
                <button 
                  onClick={() => removeSnippet(snippet.id)}
                  className="ml-4 p-2 text-slate-600 hover:text-red-500 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              <textarea 
                value={snippet.code}
                onChange={(e) => updateSnippet(snippet.id, { code: e.target.value })}
                placeholder="Paste code here..."
                className="w-full bg-[#050811] p-6 text-xs font-mono text-blue-300 outline-none min-h-[150px] resize-y scrollbar-hide"
              />
            </div>
          ))}
          {(taskData.codeSnippets || []).length === 0 && (
            <div className="py-10 text-center border-2 border-dashed border-white/5 rounded-[2.5rem] text-slate-700">
              <p className="text-[10px] font-black uppercase tracking-widest">No code snippets added</p>
            </div>
          )}
        </div>
      </div>

      <div className="pt-10 flex justify-end">
        <button 
          onClick={() => onSave({ ...taskData, downloadUrl: downloadLink })}
          className="flex items-center gap-3 px-10 py-5 bg-white text-black hover:bg-slate-100 text-xs font-black uppercase tracking-[0.2em] rounded-2xl transition-all shadow-2xl shadow-blue-600/20 active:scale-95"
        >
          <Save size={18} /> Save Task Configuration
        </button>
      </div>
    </div>
  );
};

