'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import Image from 'next/image';
import { 
  LayoutDashboard, 
  BookOpen, 
  Plus, 
  Code, 
  Settings, 
  X, 
  ChevronRight, 
  ChevronLeft,
  Database, 
  Globe,
  Search,
  Filter,
  MoreVertical,
  ExternalLink,
  Upload,
  Trash2,
  ShieldCheck,
  Activity,
  Users as UsersIcon,
  Monitor,
  Menu,
  Bell,
  CheckCircle,
  AlertCircle,
  HardDrive,
  Send,
  Zap,
  Info,
  Cloud
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLMSStore, Course, Module, Lesson } from '@/lib/store';
import EditCourseModal from './EditCourseModal';

export const AdminPanel = ({ onBack }: any) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showSettings, setShowSettings] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [showNotifications, setShowNotifications] = useState(false);
  const { 
    courses, 
    users,
    addUser,
    deleteUser,
    sheetLink, 
    setSheetLink, 
    syncWithSheets, 
    addCourse, 
    updateCourse, 
    deleteCourse,
    storageUsage,
    clientStorage,
    syncHistory,
    deleteStorageItem,
    refreshClientStorage,
    resetToDefault,
    fetchDefaultCourses
  } = useLMSStore();

  const [isSyncing, setIsSyncing] = useState(false);
  const [newUser, setNewUser] = useState<{username: string, name: string, email: string, role: 'STUDENT' | 'ADMIN', password: string}>({ 
    username: '',
    name: '', 
    email: '', 
    role: 'STUDENT', 
    password: '' 
  });
  const [userError, setUserError] = useState('');
  const [userSuccess, setUserSuccess] = useState<{message: string, email: string, time: string} | null>(null);

  const handleAddUser = async () => {
    if (newUser.username && newUser.name && newUser.email && newUser.password) {
      setIsSyncing(true);
      setUserError('');
      const result = addUser(newUser.username, newUser.name, newUser.email, newUser.password, newUser.role);
      
      if (!result.success) {
        setUserError(result.error || 'Failed to add user');
        setIsSyncing(false);
        return;
      }
      
      try {
        const res = await fetch('/api/send-invite', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: newUser.name,
            email: newUser.email,
            role: newUser.role,
            username: newUser.username,
            password: newUser.password
          })
        });

        if (!res.ok) {
          const errorData = await res.json();
          setUserError(`User added to database, but invite email failed: ${errorData.details || errorData.error}`);
        } else {
          setUserSuccess({
            message: 'Invitation email successfully dispatched!',
            email: newUser.email,
            time: new Date().toLocaleString()
          });
        }
      } catch (error: any) {
        console.error('Failed to send invite:', error);
        setUserError(`User added to database, but failed to connect to email service: ${error.message}`);
      }
      
      setNewUser({ username: '', name: '', email: '', role: 'STUDENT', password: '' });
      setIsSyncing(false);
    }
  };

  const handleSyncDefaults = async () => {
    setIsSyncing(true);
    await fetchDefaultCourses(true);
    setTimeout(() => setIsSyncing(false), 1000);
  };

  useEffect(() => {
    refreshClientStorage();
  }, [refreshClientStorage]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [courseToDelete, setCourseToDelete] = useState<{id: string, title: string} | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const handleDeleteCourse = (id: string, title: string) => {
    setCourseToDelete({ id, title });
  };

  const confirmDelete = () => {
    if (courseToDelete) {
      deleteCourse(courseToDelete.id);
      setCourseToDelete(null);
    }
  };

  const handleCreateCourse = (type: 'STATIC' | 'DYNAMIC') => {
    setShowCreateModal(false);
    if (type === 'DYNAMIC') {
      const newId = `course-${Date.now()}`;
      const newCourse: Course = {
        id: newId,
        title: 'New Dynamic Course',
        batch: 'Sigma 1.0',
        description: 'A new dynamic course description.',
        thumbnailUrl: 'https://picsum.photos/seed/' + newId + '/800/450',
        isPublished: false,
        modules: []
      };
      addCourse(newCourse);
      setSelectedCourse(newCourse);
      setShowSettings(true);
    } else {
      if (folderInputRef.current) {
        folderInputRef.current.click();
      }
    }
  };

  const folderInputRef = useRef<HTMLInputElement>(null);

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
    const rootFolderName = files[0].webkitRelativePath.split('/')[0] || 'New Static Course';

    const modulesMap = new Map<string, Lesson[]>();

    fileArray.forEach(file => {
      const pathParts = file.webkitRelativePath.split('/');
      if (pathParts.length < 2) return;

      const moduleName = pathParts.length === 2 ? 'Introduction' : pathParts[1];
      const isSupported = file.type.startsWith('video/') || 
                          file.type === 'application/pdf' ||
                          file.name.toLowerCase().endsWith('.mp4') ||
                          file.name.toLowerCase().endsWith('.pdf');

      if (isSupported) {
        const lesson: Lesson = {
          id: Math.random().toString(36).substr(2, 9),
          title: file.name.replace(/\.[^/.]+$/, ""),
          type: file.type.startsWith('video/') ? 'VIDEO' : 'PDF',
          source: 'STATIC',
          videoSource: 'DIRECT',
          url: URL.createObjectURL(file),
          localPath: file.webkitRelativePath,
          isLocked: false
        };

        if (!modulesMap.has(moduleName)) {
          modulesMap.set(moduleName, []);
        }
        modulesMap.get(moduleName)?.push(lesson);
      }
    });

    if (modulesMap.size === 0) {
      alert('No supported files (MP4, PDF) found in the selected folder structure.');
      return;
    }

    const newModules: Module[] = Array.from(modulesMap.entries()).map(([title, lessons]) => ({
      id: Math.random().toString(36).substr(2, 9),
      title,
      defaultType: 'STATIC',
      lessons
    }));

    const newCourse: Course = {
      id: `course-${Date.now()}`,
      title: rootFolderName,
      batch: 'Static Import',
      description: `Course imported from local folder: ${rootFolderName}. Contains ${newModules.length} modules.`,
      thumbnailUrl: 'https://picsum.photos/seed/' + rootFolderName + '/800/450',
      isPublished: false,
      modules: newModules
    };

    addCourse(newCourse);
    setSelectedCourse(newCourse);
    setShowSettings(true);
    alert(`Successfully imported "${rootFolderName}" with ${newModules.length} modules.`);
    event.target.value = '';
  };

  const handleAddRootFolder = () => {
    alert('Root folder management is coming soon in the next update.');
  };

  const handleSaveSettings = (updatedCourse: Course) => {
    updateCourse(updatedCourse);
    setShowSettings(false);
  };

  const [notifyConfig, setNotifyConfig] = useState({ 
    selectedUserIds: [] as string[],
    directVideoLink: '',
    selectedCourseId: ''
  });
  const [isNotifying, setIsNotifying] = useState(false);

  const handleSendNotifications = async () => {
    if (notifyConfig.selectedUserIds.length === 0) {
      alert('Please select at least one user.');
      return;
    }

    setIsNotifying(true);
    const selectedUsers = users.filter(u => notifyConfig.selectedUserIds.includes(u.id));

    try {
      const selectedCourse = courses.find(c => c.id === notifyConfig.selectedCourseId);
      const effectiveModuleName = selectedCourse?.title || 'Premium Learning Journey';
      
      const res = await fetch('/api/send-notification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipients: selectedUsers,
          moduleName: effectiveModuleName,
          directVideoLink: notifyConfig.directVideoLink,
          courseDetails: selectedCourse ? {
            title: selectedCourse.title,
            description: selectedCourse.description,
            thumbnailUrl: selectedCourse.thumbnailUrl,
            batch: selectedCourse.batch
          } : null
        })
      });

      if (res.ok) {
        alert('Notifications sent successfully!');
        setNotifyConfig({ ...notifyConfig, selectedUserIds: [] });
      } else {
        alert('Failed to send notifications.');
      }
    } catch (error) {
      console.error('Notification error:', error);
      alert('An error occurred while sending notifications.');
    } finally {
      setIsNotifying(false);
    }
  };

  const sidebarItems = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'users', label: 'Users', icon: UsersIcon },
    { id: 'notify', label: 'Notify Mail', icon: Bell },
    { id: 'storage', label: 'Data Sync', icon: Database },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="relative w-full h-screen bg-[#050811] flex flex-col md:flex-row text-slate-200 overflow-hidden">
      {/* Mobile Sidebar Toggle */}
      <div className="md:hidden flex items-center justify-between p-4 bg-[#0a0f1d] border-b border-white/5 z-[80]">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center text-white">
            <ShieldCheck size={16} />
          </div>
          <span className="font-black text-sm tracking-tighter text-white">Admin Hub</span>
        </div>
        <button 
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 text-slate-400 hover:text-white"
        >
          {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Admin Sidebar */}
      <aside className={cn(
        "fixed md:relative top-0 bottom-0 left-0 z-[90] w-80 bg-[#0a0f1d] border-r border-white/5 flex flex-col shrink-0 transition-transform duration-300 md:translate-x-0",
        isSidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="hidden md:flex p-10 items-center gap-4 border-b border-white/5">
          <div className="w-12 h-12 bg-gradient-to-br from-purple-600 to-blue-600 rounded-2xl flex items-center justify-center font-black text-white shadow-xl shadow-purple-600/20">
            <ShieldCheck size={24} />
          </div>
          <div>
            <span className="font-black text-xl tracking-tighter block text-white">Admin Hub</span>
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-purple-500">Premium Console</span>
          </div>
        </div>
        
        <nav className="flex-1 p-6 md:p-8 space-y-3 overflow-y-auto scrollbar-hide">
          {sidebarItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id);
                setIsSidebarOpen(false);
              }}
              className={cn(
                "w-full flex items-center gap-4 px-5 py-4 rounded-[1.25rem] text-sm font-bold transition-all group",
                activeTab === item.id 
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-xl shadow-purple-600/20" 
                  : "text-slate-500 hover:bg-white/5 hover:text-white"
              )}
            >
              <item.icon size={20} className={cn(activeTab === item.id ? "text-white" : "text-slate-600 group-hover:text-purple-500 transition-colors")} />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 md:p-8 border-t border-white/5 space-y-4">
          <button className="w-full bg-white/5 border border-white/10 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2">
            <Globe size={14} className="text-purple-500" /> Create New Site
          </button>
          <button onClick={onBack} className="w-full text-slate-600 text-[10px] font-black uppercase tracking-[0.3em] hover:text-white transition-colors flex items-center justify-center gap-2">
            <ChevronRight size={14} className="rotate-180" /> Exit Portal
          </button>
        </div>
      </aside>

      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[85] md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Admin Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#080c18] overflow-hidden relative">
        {/* Small Header Nav Bar */}
        <header className="h-14 border-b border-white/5 bg-[#0a0f1d]/50 backdrop-blur-md flex items-center justify-between px-6 shrink-0 z-[60]">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-slate-400">
              <ShieldCheck size={14} className="text-purple-500" />
              <span className="text-[9px] font-black uppercase tracking-widest">Admin Console</span>
            </div>
            <div className="h-3 w-px bg-white/10" />
            <div className="text-[9px] font-black text-white uppercase tracking-widest">
              {activeTab}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <button 
                onClick={() => setShowNotifications(!showNotifications)}
                className="w-8 h-8 flex items-center justify-center bg-white/5 border border-white/10 rounded-lg text-slate-400 hover:text-white transition-all relative"
              >
                <Bell size={16} />
                {syncHistory.length > 0 && <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full animate-pulse" />}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute top-full right-0 mt-3 w-80 bg-[#0a0f1d] border border-white/10 rounded-2xl shadow-2xl z-[100] overflow-hidden"
                  >
                    <div className="p-4 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">System Activity</span>
                      {syncHistory.length > 0 && (
                        <span className="text-[8px] font-black uppercase tracking-tighter bg-blue-500/10 text-blue-500 px-2 py-0.5 rounded-full">
                          All Synced
                        </span>
                      )}
                    </div>
                    <div className="max-h-80 overflow-y-auto scrollbar-hide">
                      {syncHistory.length > 0 ? (
                        syncHistory.map((item, i) => (
                          <div key={i} className="p-4 border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-all">
                            <div className="flex items-start gap-3">
                              <div className={cn(
                                "w-6 h-6 rounded-lg flex items-center justify-center shrink-0",
                                item.status === 'LOADED' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                              )}>
                                {item.status === 'LOADED' ? <CheckCircle size={12} /> : <AlertCircle size={12} />}
                              </div>
                              <div className="space-y-1">
                                <p className="text-[11px] font-bold text-white line-clamp-1">{item.name}</p>
                                <p className="text-[9px] text-slate-500 flex items-center gap-2">
                                  {item.status === 'LOADED' ? 'Successfully Loaded' : 'Sync Failed'}
                                  <span className="w-1 h-1 rounded-full bg-slate-800" />
                                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-10 text-center space-y-3">
                          <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto text-slate-700">
                            <Bell size={20} />
                          </div>
                          <p className="text-xs font-bold text-slate-500">No activity yet</p>
                        </div>
                      )}
                    </div>
                    {syncHistory.length > 0 && (
                      <div className="p-3 bg-blue-500 group cursor-pointer hover:bg-blue-600 transition-colors text-center">
                        <span className="text-[9px] font-black uppercase tracking-widest text-white group-hover:tracking-[0.2em] transition-all">Clear Notifications</span>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <div className="h-4 w-px bg-white/10 mx-1" />
            <div className="hidden sm:flex items-center gap-2">
              <button 
                onClick={() => folderInputRef.current?.click()}
                className="bg-white/5 border border-white/10 text-white px-3 py-1.5 rounded-lg font-black text-[8px] uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-1.5"
              >
                <Upload size={12} className="text-blue-500" /> 
                <span>Upload Folder</span>
              </button>
              <button 
                onClick={() => setShowCreateModal(true)}
                className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-1.5 rounded-lg font-black text-[8px] uppercase tracking-widest hover:scale-105 transition-all shadow-2xl shadow-purple-600/30 flex items-center justify-center gap-1.5"
              >
                <Plus size={14} /> 
                <span>New Course</span>
              </button>
              <input 
                type="file" 
                ref={folderInputRef} 
                className="hidden" 
                onChange={handleFolderUpload}
              />
            </div>
            <div className="h-3 w-px bg-white/10 mx-1" />
            <div className="hidden sm:flex items-center bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 gap-2 focus-within:border-purple-500/50 transition-all">
              <Database size={12} className="text-slate-600" />
              <input 
                type="text" 
                placeholder="Google Sheet ID" 
                className="text-[9px] font-black outline-none w-40 bg-transparent text-white placeholder:text-slate-800 uppercase tracking-widest"
                value={sheetLink || ''}
                onChange={(e) => setSheetLink(e.target.value)}
              />
              <button 
                onClick={syncWithSheets}
                className="px-2 py-0.5 bg-purple-500/10 text-purple-500 rounded-md text-[8px] font-black uppercase tracking-widest hover:bg-purple-500 hover:text-white transition-all"
              >
                Sync
              </button>
            </div>
            <div className="h-3 w-px bg-white/10 mx-1" />
            <button 
              onClick={onBack}
              className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-[9px] font-black text-slate-400 uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all"
            >
              Exit
            </button>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-3 md:p-6 relative scrollbar-hide">
          {/* Create Course Type Modal */}
        <AnimatePresence>
          {showCreateModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowCreateModal(false)}
                className="absolute inset-0 bg-[#050811]/90 backdrop-blur-2xl"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-[#0a0f1d] w-full max-w-xl rounded-2xl shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] border border-white/10 overflow-hidden p-8 text-center"
              >
                <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-6 text-white shadow-xl shadow-purple-600/20">
                  <Plus size={24} />
                </div>
                <h3 className="text-2xl font-black tracking-tighter mb-2 text-white">Create New Course</h3>
                <p className="text-slate-500 text-xs mb-8 leading-relaxed max-w-sm mx-auto">Choose your preferred method to build and organize your learning content.</p>
                
                <div className="grid gap-4">
                  <button 
                    onClick={() => handleCreateCourse('STATIC')}
                    className="group p-6 bg-white/[0.02] border border-white/5 rounded-xl hover:border-purple-500/50 hover:bg-purple-500/5 transition-all text-left relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-purple-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10 flex items-center justify-between mb-3">
                      <span className="font-black text-lg tracking-tight text-white group-hover:text-purple-400 transition-colors">Static Folder</span>
                      <div className="p-2 bg-slate-800/50 rounded-xl border border-white/5 group-hover:border-purple-500/30 transition-all">
                        <Upload size={18} className="text-slate-500 group-hover:text-purple-400 transition-colors" />
                      </div>
                    </div>
                    <p className="relative z-10 text-[10px] text-slate-500 leading-relaxed font-medium">Upload a complete folder structure. Subfolders become modules, and files become lessons automatically.</p>
                  </button>

                  <button 
                    onClick={() => handleCreateCourse('DYNAMIC')}
                    className="group p-6 bg-white/[0.02] border border-white/5 rounded-xl hover:border-blue-500/50 hover:bg-blue-500/5 transition-all text-left relative overflow-hidden"
                  >
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    <div className="relative z-10 flex items-center justify-between mb-3">
                      <span className="font-black text-lg tracking-tight text-white group-hover:text-blue-400 transition-colors">Dynamic Course</span>
                      <div className="p-2 bg-slate-800/50 rounded-xl border border-white/5 group-hover:border-blue-500/30 transition-all">
                        <Globe size={18} className="text-slate-500 group-hover:text-blue-400 transition-colors" />
                      </div>
                    </div>
                    <p className="relative z-10 text-[10px] text-slate-500 leading-relaxed font-medium">Build manually using YouTube, Google Drive, or Cloudinary links with real-time updates and smart embedding.</p>
                  </button>
                </div>

                <button 
                  onClick={() => setShowCreateModal(false)}
                  className="mt-8 text-[10px] font-black uppercase tracking-[0.4em] text-slate-600 hover:text-white transition-all hover:tracking-[0.5em]"
                >
                  Cancel Creation
                </button>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {activeTab === 'courses' ? (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="relative group">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-purple-500 transition-colors" />
                  <input 
                    type="text" 
                    placeholder="Search courses..." 
                    className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs font-bold outline-none focus:border-purple-500/50 w-64 transition-all text-white"
                  />
                </div>
                <button className="flex items-center gap-3 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white hover:bg-white/10 transition-all">
                  <Filter size={16} /> Filter
                </button>
                <button 
                  onClick={handleSyncDefaults}
                  disabled={isSyncing}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2.5 bg-blue-500/10 border border-blue-500/20 rounded-xl text-[10px] font-black uppercase tracking-widest text-blue-400 hover:bg-blue-500 hover:text-white transition-all",
                    isSyncing && "animate-pulse opacity-50 cursor-not-allowed"
                  )}
                >
                  <Activity size={16} className={cn(isSyncing && "animate-spin")} /> 
                  {isSyncing ? "Syncing..." : "Sync Defaults"}
                </button>
              </div>
              <div className="text-[10px] font-black text-slate-600 uppercase tracking-[0.2em] bg-white/5 px-4 py-2 rounded-xl">
                Total: {courses.length} Active Courses
              </div>
            </div>

          <div className="grid grid-cols-1 gap-6">
              {[...(courses || [])].sort((a, b) => {
                // Rule 1: Public first
                const aPublic = a.isPublic !== false;
                const bPublic = b.isPublic !== false;
                if (aPublic !== bPublic) return aPublic ? -1 : 1;

                // Rule 2: Last Visited
                const aVisited = a.lastVisited || 0;
                const bVisited = b.lastVisited || 0;
                if (aVisited !== bVisited) return bVisited - aVisited;

                const aPriority = a.priority || 0;
                const bPriority = b.priority || 0;
                if (aPriority !== bPriority) return bPriority - aPriority;
                
                if ((a.isDefault || false) !== (b.isDefault || false)) {
                  return a.isDefault ? -1 : 1;
                }
                
                return a.title.localeCompare(b.title);
              }).map((course, index) => (
                <motion.div 
                  key={course.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="bg-[#0a0f1d] p-6 rounded-2xl border border-white/5 flex flex-col lg:flex-row items-center gap-6 group hover:border-purple-500/30 transition-all duration-500"
                >
                  <div className="relative w-full lg:w-64 aspect-video rounded-xl overflow-hidden shrink-0">
                    <Image 
                      src={course.thumbnailUrl || 'https://picsum.photos/seed/placeholder/400/225'} 
                      fill 
                      priority={index < 5}
                      sizes="(max-width: 1024px) 100vw, 256px"
                      className="object-cover group-hover:scale-110 transition-transform duration-700" 
                      alt={course.title} 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
                  </div>
                  
                  <div className="flex-1 space-y-4 w-full">
                    <div className="flex flex-wrap items-center justify-between lg:justify-start gap-3">
                      <h3 className="font-black text-lg md:text-xl tracking-tighter text-white group-hover:text-purple-400 transition-colors">{course.title}</h3>
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-[0.2em] border",
                          course.isPublished ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-slate-500/10 text-slate-500 border-slate-500/20"
                        )}>
                          {course.isPublished ? 'Live' : 'Draft'}
                        </span>
                        <span className={cn(
                          "text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-[0.2em] border",
                          (course.isPublic !== false) ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"
                        )}>
                          {course.isPublic !== false ? 'Public' : 'Private'}
                        </span>
                        {course.priority !== undefined && course.priority !== 0 && (
                          <span className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-[0.2em] bg-purple-500/10 text-purple-500 border border-purple-500/20">
                            Priority: {course.priority}
                          </span>
                        )}
                      </div>
                      {course.isDefault && (
                        <span className="text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-[0.2em] bg-blue-500/10 text-blue-500 border border-blue-500/20">
                          System Default
                        </span>
                      )}
                    </div>
                    
                    <p className="text-slate-500 text-[11px] md:text-xs line-clamp-2 leading-relaxed">{course.description}</p>
                    
                    <div className="flex flex-wrap items-center gap-3 md:gap-4">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-purple-500 shadow-lg shadow-purple-500/50" />
                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{course.batch}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50" />
                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">{course.modules.length} Modules</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <UsersIcon size={12} className="text-slate-700" />
                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">1,240 Students</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0 w-full lg:w-auto mt-3 lg:mt-0">
                    <button 
                      onClick={() => {
                        setSelectedCourse(course);
                        setShowSettings(true);
                      }}
                      className="flex-1 lg:flex-none h-8 w-8 flex items-center justify-center bg-white/5 border border-white/10 rounded-lg text-slate-500 hover:text-purple-500 hover:bg-purple-500/10 hover:border-purple-500/30 transition-all"
                      title="Settings"
                    >
                      <Settings size={16} />
                    </button>
                    <button 
                      onClick={() => {
                        setSelectedCourse(course);
                        setShowSettings(true);
                      }}
                      className="flex-[2] lg:flex-none bg-white text-black px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-purple-600 hover:text-white transition-all shadow-xl hover:shadow-purple-600/20"
                    >
                      Manage Content
                    </button>
                    <button 
                      onClick={() => handleDeleteCourse(course.id, course.title)}
                      className="flex-1 lg:flex-none h-8 w-8 flex items-center justify-center bg-red-500/5 border border-red-500/10 rounded-lg text-red-900 hover:bg-red-500 hover:text-white hover:border-red-500 transition-all"
                      title="Delete Course"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        ) : activeTab === 'users' ? (
          <div className="space-y-6">
            <div className="bg-[#0a0f1d] p-6 rounded-2xl border border-white/5 space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-xl font-black tracking-tighter text-white">Access Management</h2>
                  <p className="text-slate-500 text-xs">Assign roles and verify educational credentials.</p>
                </div>
                 <div className="flex flex-wrap items-center gap-2">
                  <input 
                    type="text" 
                    placeholder="Username"
                    value={newUser.username}
                    onChange={(e) => setNewUser({ ...newUser, username: e.target.value })}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-purple-500/50 w-28 transition-all text-white"
                  />
                  <input 
                    type="text" 
                    placeholder="Full Name"
                    value={newUser.name}
                    onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-purple-500/50 w-28 transition-all text-white"
                  />
                  <input 
                    type="email" 
                    placeholder="Email"
                    value={newUser.email}
                    onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-purple-500/50 w-32 transition-all text-white"
                  />
                  <input 
                    type="text" 
                    placeholder="Password"
                    value={newUser.password}
                    onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-purple-500/50 w-28 transition-all text-white"
                  />
                  <select 
                    value={newUser.role}
                    onChange={(e) => setNewUser({ ...newUser, role: e.target.value as any })}
                    className="bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-xs font-bold outline-none focus:border-purple-500/50 transition-all text-white"
                  >
                    <option value="STUDENT" className="bg-[#0a0f1d]">Student</option>
                    <option value="ADMIN" className="bg-[#0a0f1d]">Admin</option>
                  </select>
                  <button 
                    onClick={handleAddUser}
                    disabled={isSyncing}
                    className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-xl shadow-purple-600/20"
                  >
                    {isSyncing ? 'Sending...' : 'Add & Email'}
                  </button>
                </div>
              </div>

              {userError && (
                <div className="flex items-center gap-2 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-[10px] font-black uppercase tracking-widest animate-shake">
                  <AlertCircle size={14} />
                  {userError}
                </div>
              )}

              {userSuccess && (
                <div className="flex flex-col gap-2 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl text-emerald-500 text-[10px] font-black uppercase tracking-widest relative">
                  <button 
                    onClick={() => setUserSuccess(null)}
                    className="absolute top-2 right-2 text-emerald-500/50 hover:text-emerald-500"
                  >
                    <X size={14} />
                  </button>
                  <div className="flex items-center gap-2 font-black text-[11px]">
                    <CheckCircle size={14} />
                    {userSuccess.message}
                  </div>
                  <div className="grid grid-cols-2 gap-4 mt-2 pt-2 border-t border-emerald-500/10">
                    <div>
                      <p className="text-emerald-500/50 text-[8px] mb-0.5">RECIPIENT ADDRESS</p>
                      <p className="text-emerald-500/90">{userSuccess.email}</p>
                    </div>
                    <div>
                      <p className="text-emerald-500/50 text-[8px] mb-0.5">DISPATCH TIMESTAMP</p>
                      <p className="text-emerald-500/90">{userSuccess.time}</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/5">
                      <th className="pb-4 text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">User Identity</th>
                      <th className="pb-4 text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">Role</th>
                      <th className="pb-4 text-[9px] font-black uppercase tracking-[0.2em] text-slate-600">Registration Date</th>
                      <th className="pb-4 text-[9px] font-black uppercase tracking-[0.2em] text-slate-600 text-right">Settings</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {users.map((user) => (
                      <tr key={user.id} className="group hover:bg-white/[0.01] transition-colors">
                        <td className="py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-slate-800 to-slate-900 border border-white/5 flex items-center justify-center font-black text-[10px] text-white">
                              {user.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-sm font-bold text-white">{user.name}</p>
                              <div className="flex items-center gap-2">
                                <p className="text-[9px] font-black text-blue-500 uppercase tracking-widest">{user.username}</p>
                                <span className="text-slate-800">•</span>
                                <p className="text-[10px] text-slate-500">{user.email}</p>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4">
                          <span className={cn(
                            "text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border",
                            user.role === 'ADMIN' ? "bg-purple-500/10 text-purple-500 border-purple-500/20" : "bg-blue-500/10 text-blue-500 border-blue-500/20"
                          )}>
                            {user.role}
                          </span>
                        </td>
                        <td className="py-4 text-[10px] text-slate-500 font-medium">
                          {new Date(user.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 text-right">
                          <button 
                            onClick={() => deleteUser(user.id)}
                            className="p-2 text-slate-700 hover:text-red-500 transition-colors"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : activeTab === 'notify' ? (
          /* NOTIFY_TAB_UI */
          <div className="space-y-6">
            <div className="bg-[#0a0f1d] p-10 rounded-[3rem] border border-white/5 space-y-10 relative overflow-hidden ring-1 ring-white/5">
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/5 blur-[120px] rounded-full -mr-40 -mt-40 animate-pulse" />
              <div className="absolute top-0 right-0 p-12 opacity-[0.03] -rotate-12 pointer-events-none select-none">
                <Bell size={240} />
              </div>

              <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-10 relative z-10">
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-700 rounded-2xl flex items-center justify-center text-white shadow-[0_20px_50px_rgba(37,99,235,0.3)]">
                      <Bell size={28} />
                    </div>
                    <div>
                      <h2 className="text-5xl font-black tracking-tighter text-white leading-none uppercase italic">Precision Broadcast</h2>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">High-Priority Delivery Active</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-slate-400 text-lg max-w-xl leading-relaxed font-medium">
                    Deploy high-fidelity welcome journeys through our automated premium notification engine.
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-8 bg-white/[0.03] p-8 rounded-[2.5rem] border border-white/10 backdrop-blur-3xl shadow-2xl">
                  <div className="text-center sm:text-right space-y-1">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-none">Recipients Staged</p>
                    <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">{notifyConfig.selectedUserIds.length}</p>
                  </div>
                  <button 
                    onClick={handleSendNotifications}
                    disabled={isNotifying || notifyConfig.selectedUserIds.length === 0}
                    className="group relative flex items-center gap-4 bg-white text-black hover:bg-slate-100 disabled:opacity-20 px-10 py-5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-[0_20px_40px_rgba(255,255,255,0.1)] hover:scale-[1.03] active:scale-[0.97]"
                  >
                    {isNotifying ? (
                      <span className="flex items-center gap-3">
                        <Activity size={20} className="animate-spin text-blue-600" /> Dispatching...
                      </span>
                    ) : (
                      <span className="flex items-center gap-3">
                        Execute Journey <Send size={20} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                      </span>
                    )}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">
                <div className="lg:col-span-4 space-y-8">
                   <div className="p-8 bg-[#050811]/60 border border-white/5 rounded-[2.5rem] space-y-8 shadow-2xl backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-500 ring-1 ring-blue-500/20">
                        <Settings size={20} />
                      </div>
                      <h3 className="text-xs font-black text-white uppercase tracking-widest">Journey Parameters</h3>
                    </div>
                      <div className="space-y-6">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <Globe size={12} className="text-blue-500" />
                            Direct Video Resource
                          </label>
                          <div className="relative group">
                            <input 
                              type="text" 
                              placeholder="e.g. YouTube, Cloudinary or Loom Link"
                              value={notifyConfig.directVideoLink}
                              onChange={(e) => setNotifyConfig({ ...notifyConfig, directVideoLink: e.target.value })}
                              className="w-full bg-[#050811] border border-white/10 rounded-2xl px-6 py-5 text-sm font-bold outline-none focus:border-blue-500/50 transition-all text-white placeholder:text-slate-800 shadow-inner group-hover:border-white/20"
                            />
                            <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-2 pointer-events-none opacity-40 group-focus-within:opacity-100 transition-opacity">
                              <span className="text-[8px] font-black uppercase text-blue-500 bg-blue-500/10 px-2 py-1 rounded-full">Stream Link</span>
                            </div>
                          </div>
                          
                          <div className="flex flex-wrap gap-2 mt-2">
                            {['youtube.com', 'cloudinary.com', 'loom.com', 'vimeo.com'].map(site => (
                              <button 
                                key={site}
                                onClick={() => setNotifyConfig({ ...notifyConfig, directVideoLink: `https://${site}/` })}
                                className="text-[8px] font-black uppercase tracking-widest px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-slate-500 hover:text-white hover:bg-white/10 transition-all"
                              >
                                {site.split('.')[0]}
                              </button>
                            ))}
                          </div>
                        </div>
  
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-slate-600 uppercase tracking-widest ml-1 flex items-center gap-2">
                            <Zap size={12} className="text-purple-500" />
                            Target Course Integration
                          </label>
                          <div className="relative group">
                            <select 
                              value={notifyConfig.selectedCourseId}
                              onChange={(e) => setNotifyConfig({ ...notifyConfig, selectedCourseId: e.target.value })}
                              className="w-full bg-[#050811] border border-white/10 rounded-2xl px-6 py-5 text-sm font-bold outline-none focus:border-blue-500/50 transition-all text-white shadow-inner appearance-none cursor-pointer group-hover:border-white/20"
                            >
                              <option value="" className="bg-[#0a0f1d]">Not linking a specific course</option>
                              {courses.map(course => (
                                <option key={course.id} value={course.id} className="bg-[#0a0f1d]">
                                  {course.title} {course.batch ? `(${course.batch})` : ''}
                                </option>
                              ))}
                            </select>
                            <ChevronRight size={18} className="absolute right-6 top-1/2 -translate-y-1/2 rotate-90 text-slate-600 group-focus-within:text-blue-500 transition-colors pointer-events-none" />
                          </div>
                          {notifyConfig.selectedCourseId && (
                            <div className="mt-4 p-5 bg-gradient-to-br from-blue-500/10 to-indigo-500/10 border border-blue-500/20 rounded-3xl flex items-center gap-4 group/course shadow-xl">
                              {courses.find(c => c.id === notifyConfig.selectedCourseId)?.thumbnailUrl && (
                                <div className="w-20 h-12 relative rounded-xl overflow-hidden shrink-0 ring-1 ring-white/10">
                                  <Image 
                                    src={courses.find(c => c.id === notifyConfig.selectedCourseId)!.thumbnailUrl} 
                                    alt="Preview" 
                                    fill 
                                    className="object-cover group-hover/course:scale-110 transition-transform duration-500"
                                  />
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="text-[11px] font-black text-white uppercase tracking-tight truncate">
                                  {courses.find(c => c.id === notifyConfig.selectedCourseId)?.title}
                                </p>
                                <div className="flex items-center gap-2 mt-1">
                                  <CheckCircle size={10} className="text-green-500" />
                                  <p className="text-[8px] text-blue-400 uppercase font-black tracking-widest truncate">Integration Ready</p>
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                <div className="lg:col-span-8 border border-white/5 bg-[#050811]/60 rounded-[2.5rem] overflow-hidden shadow-2xl backdrop-blur-xl flex flex-col">
                  <div className="p-8 border-b border-white/10 bg-white/[0.02] flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 ring-1 ring-purple-500/20">
                        <UsersIcon size={20} />
                      </div>
                      <h3 className="text-sm font-black text-white uppercase tracking-widest">Registry</h3>
                    </div>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setNotifyConfig({ ...notifyConfig, selectedUserIds: users.map(u => u.id) })} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white px-4 py-2 rounded-xl hover:bg-white/5 transition-all">All</button>
                      <button onClick={() => setNotifyConfig({ ...notifyConfig, selectedUserIds: [] })} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white px-4 py-2 rounded-xl hover:bg-white/5 transition-all">None</button>
                    </div>
                  </div>
                  
                  <div className="flex-1 max-h-[500px] overflow-y-auto p-8 space-y-4 custom-scrollbar">
                    {users.map(user => (
                      <div 
                        key={user.id}
                        onClick={() => {
                          const ids = notifyConfig.selectedUserIds.includes(user.id)
                            ? notifyConfig.selectedUserIds.filter(id => id !== user.id)
                            : [...notifyConfig.selectedUserIds, user.id];
                          setNotifyConfig({ ...notifyConfig, selectedUserIds: ids });
                        }}
                        className={cn(
                          "flex items-center justify-between p-5 rounded-[2rem] border transition-all",
                          notifyConfig.selectedUserIds.includes(user.id) ? "bg-blue-600/10 border-blue-500/40 shadow-xl" : "bg-white/[0.02] border-white/5 hover:border-white/20"
                        )}
                      >
                        <div className="flex items-center gap-5">
                          <div className={cn("w-12 h-12 rounded-2xl flex items-center justify-center font-black text-sm", notifyConfig.selectedUserIds.includes(user.id) ? "bg-blue-600 text-white" : "bg-slate-900 border border-white/10 text-slate-500")}>
                            {user.name.charAt(0)}
                          </div>
                          <div className="text-left">
                            <p className="text-base font-black text-white tracking-tight uppercase">{user.name}</p>
                            <p className="text-[11px] text-slate-500 font-bold">{user.email}</p>
                          </div>
                        </div>
                        <div className={cn("w-8 h-8 rounded-xl border-2 flex items-center justify-center transition-all", notifyConfig.selectedUserIds.includes(user.id) ? "bg-blue-600 border-blue-600 scale-110" : "bg-white/5 border-white/10")}>
                          {notifyConfig.selectedUserIds.includes(user.id) && <CheckCircle size={18} className="text-white" />}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'storage' ? (
          <div className="space-y-10">
            {/* Google Sheets Integration Section */}
            <div className="bg-[#0a0f1d] p-12 rounded-[3.5rem] border border-white/5 space-y-12 relative overflow-hidden ring-1 ring-white/5">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-green-600/5 blur-[140px] rounded-full -mr-40 -mt-40 animate-pulse" />
              <div className="absolute top-0 right-0 p-16 opacity-[0.03] rotate-12 pointer-events-none select-none">
                <Cloud size={280} />
              </div>
              
              <div className="flex flex-col xl:flex-row xl:items-start justify-between gap-12 relative z-10">
                <div className="space-y-6">
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 bg-gradient-to-br from-green-600 to-emerald-700 rounded-3xl flex items-center justify-center text-white shadow-[0_25px_60px_rgba(16,185,129,0.3)]">
                      <Database size={32} />
                    </div>
                    <div>
                      <h2 className="text-5xl font-black tracking-tight text-white uppercase italic leading-none">Cloud Nexus</h2>
                      <div className="flex items-center gap-2 mt-3">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Synapse Link Established</span>
                      </div>
                    </div>
                  </div>
                  <p className="text-slate-400 text-xl max-w-2xl leading-relaxed font-medium">
                    Orchestrate your education ecosystem with high-speed Google Sheets synchronization. Automated bidirectional mapping for users, courses, and audit logs.
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-6 bg-white/[0.03] p-10 rounded-[3rem] border border-white/10 backdrop-blur-3xl shadow-2xl">
                  <button 
                    onClick={async () => {
                      if (!sheetLink) return alert('Please enter a Google Sheet link first.');
                      setIsSyncing(true);
                      try {
                        const res = await fetch('/api/sheet/sync', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ sheetLink, users, courses })
                        });
                        const data = await res.json();
                        if (data.success) {
                          alert('Database successfully synced with Google Sheets!');
                        } else {
                          alert('Sync failed: ' + data.error);
                        }
                      } catch (e) {
                         alert('Connection error. Check console.');
                      } finally {
                        setIsSyncing(false);
                      }
                    }}
                    disabled={isSyncing}
                    className="group relative w-full sm:w-auto flex items-center gap-4 bg-emerald-600 text-white hover:bg-emerald-500 active:scale-95 disabled:opacity-20 px-10 py-6 rounded-2xl text-xs font-black uppercase tracking-widest transition-all shadow-[0_20px_40px_rgba(16,185,129,0.3)]"
                  >
                    {isSyncing ? <Activity size={20} className="animate-spin" /> : <Zap size={20} className="group-hover:scale-125 transition-transform" />}
                    Broadcast Cloud
                  </button>
                  <button 
                    onClick={async () => {
                      if (!sheetLink) return alert('Please enter a Google Sheet link first.');
                      setIsSyncing(true);
                      try {
                        const res = await fetch('/api/sheet/import', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({ sheetLink })
                        });
                        const data = await res.json();
                        if (data.success) {
                          const state = useLMSStore.getState();
                          useLMSStore.setState({ users: data.users || state.users, courses: data.courses || state.courses });
                          alert('Successfully imported data from Google Sheets!');
                        } else {
                          alert('Import failed: ' + data.error);
                        }
                      } catch (e) {
                         alert('Connection error. Check console.');
                      } finally {
                        setIsSyncing(false);
                      }
                    }}
                    disabled={isSyncing}
                    className="w-full sm:w-auto px-10 py-6 bg-white/5 border border-white/10 text-white rounded-2xl text-xs font-black uppercase tracking-widest hover:bg-white/10 active:scale-95 transition-all flex items-center justify-center gap-4"
                  >
                    {isSyncing ? <Activity size={20} className="animate-spin" /> : <Send size={20} />}
                    Ingest Sheet
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 relative z-10">
                <div className="lg:col-span-12 space-y-4">
                  <div className="p-10 bg-[#050811]/70 border border-white/5 rounded-[3rem] space-y-10 shadow-2xl backdrop-blur-3xl">
                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                       <div className="space-y-4 flex-1 w-full">
                        <label className="text-[11px] font-black text-slate-500 uppercase tracking-[0.3em] ml-2">Master Spreadsheet Identity</label>
                        <div className="relative group">
                          <input 
                            type="text" 
                            placeholder="Paste Google Sheets URL here..."
                            value={sheetLink}
                            onChange={(e) => setSheetLink(e.target.value)}
                            className="w-full bg-[#050811] border border-white/10 rounded-[2rem] px-10 py-7 text-lg font-bold text-white outline-none focus:border-green-500/50 transition-all placeholder:text-slate-800 shadow-inner group-hover:border-white/20"
                          />
                          <div className="absolute right-8 top-1/2 -translate-y-1/2">
                            <div className={cn("inline-flex items-center gap-2 px-4 py-2 rounded-full border text-[9px] font-black uppercase tracking-widest", sheetLink ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20")}>
                               <span className={cn("w-1.5 h-1.5 rounded-full animate-pulse", sheetLink ? "bg-green-500" : "bg-red-500")} />
                               {sheetLink ? "Link Verified" : "No Source"}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="p-8 bg-blue-500/5 border border-blue-500/10 rounded-[2rem] flex gap-5 max-w-sm">
                         <div className="shrink-0 w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 ring-1 ring-blue-500/20">
                           <Info size={24} />
                         </div>
                         <p className="text-[12px] text-slate-400 font-medium leading-relaxed">
                           Ensure your spreadsheet is accessible to the system service account to allow automated bidirectional data flow.
                         </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-[#0a0f1d] p-12 rounded-[3.5rem] border border-white/5 space-y-10 shadow-2xl relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
               <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
                <div className="space-y-2">
                  <h2 className="text-4xl font-black tracking-tight text-white uppercase italic">Memory Matrix</h2>
                  <p className="text-slate-500 text-sm font-medium">Real-time inspection of client-side browser storage layers.</p>
                </div>
                <button 
                  onClick={refreshClientStorage}
                  className="px-8 py-4 bg-white/5 border border-white/10 rounded-2xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center gap-3 backdrop-blur-xl"
                >
                  <Activity size={18} className="text-blue-500" /> Pulse Storage
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {clientStorage.map((item, i) => (
                  <div key={i} className="group p-8 bg-[#050811]/60 border border-white/5 rounded-[2.5rem] hover:border-blue-500/30 transition-all shadow-xl hover:shadow-blue-500/10 backdrop-blur-xl">
                    <div className="flex flex-col h-full gap-6">
                      <div className="flex items-center justify-between">
                         <div className={cn(
                          "w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-lg",
                          item.type === 'Cookie' ? "bg-purple-600/10 text-purple-500 ring-1 ring-purple-500/20" : 
                          item.type === 'LocalStorage' ? "bg-blue-600/10 text-blue-500 ring-1 ring-blue-500/20" : 
                          "bg-amber-600/10 text-amber-500 ring-1 ring-amber-500/20"
                        )}>
                          {item.type === 'Cookie' ? <Database size={24} /> : 
                           item.type === 'LocalStorage' ? <HardDrive size={24} /> : 
                           <Settings size={24} />}
                        </div>
                        <button 
                          onClick={() => deleteStorageItem(item.id, item.type)}
                          className="w-10 h-10 flex items-center justify-center bg-red-500/5 text-red-900/40 border border-red-500/10 rounded-xl hover:bg-red-500 hover:text-white transition-all transform hover:rotate-12"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <h4 className="text-lg font-black text-white tracking-tight uppercase line-clamp-1">{item.name}</h4>
                          <span className="text-[9px] font-black px-2 py-0.5 rounded-lg bg-white/5 text-slate-500 uppercase tracking-widest border border-white/5">{item.type}</span>
                        </div>
                        <div className="bg-black/40 p-4 rounded-xl border border-white/5">
                          <p className="text-[11px] text-slate-500 font-mono break-all line-clamp-3 leading-relaxed">{item.value}</p>
                        </div>
                      </div>
                      
                      <div className="mt-auto pt-4 border-t border-white/5 flex items-center justify-between">
                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest leading-none">Weight</span>
                        <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest">{item.size}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {clientStorage.length === 0 && (
                  <div className="col-span-full py-32 text-center border border-dashed border-white/10 rounded-[3rem] bg-white/[0.01]">
                    <Database size={64} className="mx-auto mb-6 text-slate-800 opacity-20" />
                    <p className="text-lg font-black text-slate-600 uppercase tracking-widest">No Active Vectors Detected</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : activeTab === 'settings' ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-[#0a0f1d] p-12 rounded-[3.5rem] border border-white/5 space-y-10 relative overflow-hidden group shadow-2xl">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600/50 to-transparent" />
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 bg-blue-600/10 rounded-[2rem] flex items-center justify-center text-blue-500 ring-1 ring-blue-500/20 shadow-xl">
                    <Database size={32} />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-white tracking-tighter uppercase italic">Resource Quotas</h3>
                    <p className="text-slate-500 text-xs font-bold tracking-widest uppercase mt-1">Tiered Storage Architecture</p>
                  </div>
                </div>
                
                <div className="space-y-8 bg-white/[0.02] p-8 rounded-[2.5rem] border border-white/5 shadow-inner">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-[11px] font-black uppercase tracking-[0.2em] mb-2 px-1">
                      <span className="text-slate-500">Allocation Density</span>
                      <span className="text-blue-500">{storageUsage}</span>
                    </div>
                    <div className="w-full h-4 bg-[#050811] rounded-full overflow-hidden border border-white/5 p-1 shadow-inner">
                      <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: '24%' }}
                        className="h-full bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-full shadow-[0_0_20px_rgba(37,99,235,0.4)]" 
                      />
                    </div>
                    <div className="flex justify-between px-1">
                       <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest italic">0.0GB MIN</span>
                       <span className="text-[9px] font-black text-slate-700 uppercase tracking-widest italic">5.0GB MAX</span>
                    </div>
                  </div>
                  
                  <div className="space-y-4 pt-4 border-t border-white/5">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Limit Override (GB)</label>
                    <div className="flex gap-4">
                      <input 
                        type="number" 
                        defaultValue={5}
                        className="flex-1 bg-[#050811] border border-white/10 rounded-2xl px-6 py-4 text-sm font-bold text-white outline-none focus:border-blue-500/50 transition-all shadow-inner"
                      />
                      <button className="px-10 py-4 bg-white text-black rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-200 transition-all shadow-xl active:scale-95">Set</button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#0a0f1d] p-12 rounded-[3.5rem] border border-white/5 space-y-10 relative overflow-hidden group shadow-2xl">
                 <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-600/50 to-transparent" />
                <div className="flex items-center gap-5">
                  <div className="w-16 h-16 bg-purple-600/10 rounded-[2rem] flex items-center justify-center text-purple-500 ring-1 ring-purple-500/20 shadow-xl">
                    <Settings size={32} />
                  </div>
                  <div>
                    <h3 className="text-3xl font-black text-white tracking-tighter uppercase italic">Control Panel</h3>
                    <p className="text-slate-500 text-xs font-bold tracking-widest uppercase mt-1">Platform-Wide Protocols</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6">
                  <button className="group flex items-center justify-between p-8 bg-white/[0.02] border border-white/5 rounded-[2.5rem] hover:bg-white/[0.05] hover:border-white/20 transition-all text-left">
                    <div className="space-y-1">
                      <h4 className="text-lg font-black text-white uppercase tracking-tight">Flush Transient Cache</h4>
                      <p className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Optimize render performance</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-slate-500 group-hover:text-blue-500 transition-colors">
                      <Zap size={20} />
                    </div>
                  </button>
                  
                  <button 
                    onClick={() => {
                      if (confirm('Are you sure you want to reset all courses to default? This will delete all custom courses.')) {
                        resetToDefault();
                      }
                    }}
                    className="group flex items-center justify-between p-8 bg-red-600/5 border border-red-500/10 rounded-[2.5rem] hover:bg-red-600 hover:text-white transition-all text-left shadow-2xl hover:shadow-red-600/20"
                  >
                    <div className="space-y-1">
                      <h4 className="text-lg font-black uppercase tracking-tight">Factory Resynchronization</h4>
                      <p className="text-[10px] font-bold tracking-widest uppercase opacity-60">Reset to system defaults</p>
                    </div>
                    <div className="w-12 h-12 rounded-2xl bg-red-500/10 flex items-center justify-center text-red-500 group-hover:text-white transition-colors">
                      <Trash2 size={20} />
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : activeTab === 'folders' ? (
          <div className="bg-[#0a0f1d] p-4 rounded-xl border border-white/5">
            <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
              <div className="space-y-0.5">
                <h2 className="font-black text-lg tracking-tighter text-white">Folder Architecture</h2>
                <p className="text-slate-500 text-[10px]">Define the structural hierarchy for your learning content.</p>
              </div>
              <button 
                onClick={handleAddRootFolder}
                className="bg-white text-black px-4 py-2 rounded-lg text-[9px] font-black uppercase tracking-widest hover:bg-purple-600 hover:text-white transition-all flex items-center gap-1.5 shadow-xl"
              >
                <Plus size={14} /> Add Root Folder
              </button>
            </div>
            
            <div className="space-y-3">
              <div className="p-3 bg-purple-500/5 border border-purple-500/20 rounded-lg flex items-center justify-between group">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-blue-600 rounded-lg flex items-center justify-center text-white shadow-xl shadow-purple-600/20">
                    <Plus size={18} />
                  </div>
                  <div>
                    <div className="font-black text-base tracking-tight text-white">Main Course Repository</div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[8px] text-purple-500 font-black uppercase tracking-widest">Priority: 01</span>
                      <span className="w-1 h-1 rounded-full bg-slate-800" />
                      <span className="text-[8px] text-slate-600 font-black uppercase tracking-widest">Root Directory</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <button className="w-7 h-7 flex items-center justify-center bg-white/5 border border-white/10 rounded-md text-slate-500 hover:text-white transition-all"><Settings size={12} /></button>
                  <button className="w-7 h-7 flex items-center justify-center bg-red-500/10 border border-red-500/20 rounded-md text-red-500 hover:bg-red-500 hover:text-white transition-all"><X size={12} /></button>
                </div>
              </div>
              
              <div className="ml-12 p-6 bg-white/5 border border-white/5 rounded-2xl flex items-center justify-between group hover:border-blue-500/30 transition-all duration-500">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center text-slate-700">
                    <ChevronRight size={24} />
                  </div>
                  <div>
                    <div className="font-black text-lg tracking-tight text-white">Module 01: Core Fundamentals</div>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-[10px] text-blue-500 font-black uppercase tracking-widest">Dynamic Sync</span>
                      <span className="w-1 h-1 rounded-full bg-slate-800" />
                      <span className="text-[10px] text-slate-600 font-black uppercase tracking-widest">12 Lessons</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <button className="w-10 h-10 flex items-center justify-center bg-white/5 border border-white/10 rounded-xl text-slate-500 hover:text-white transition-all"><ExternalLink size={16} /></button>
                  <button className="w-10 h-10 flex items-center justify-center bg-white/5 border border-white/10 rounded-xl text-slate-500 hover:text-white transition-all"><Settings size={16} /></button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-[#0a0f1d] rounded-[4rem] p-32 text-center border-2 border-dashed border-white/5">
            <div className="w-32 h-32 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-10 text-slate-800">
              <Monitor size={64} />
            </div>
            <h2 className="font-black text-4xl tracking-tighter mb-6 text-white">Module in Development</h2>
            <p className="text-slate-500 text-lg max-w-lg mx-auto leading-relaxed">We are currently engineering this section to provide enterprise-grade controls for your learning ecosystem.</p>
            <button onClick={() => setActiveTab('dashboard')} className="mt-12 px-10 py-4 bg-white/5 border border-white/10 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-white/10 transition-all">
              Return to Overview
            </button>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        <AnimatePresence>
          {courseToDelete && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-6">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setCourseToDelete(null)}
                className="absolute inset-0 bg-[#050811]/95 backdrop-blur-3xl"
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative bg-[#0a0f1d] w-full max-w-xl rounded-[3rem] shadow-[0_0_50px_-12px_rgba(0,0,0,0.5)] border border-white/10 overflow-hidden p-12 text-center"
              >
                <div className="w-24 h-24 bg-red-500/10 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-red-500 border border-red-500/20">
                  <Trash2 size={40} />
                </div>
                <h3 className="text-4xl font-black tracking-tighter mb-4 text-white">Confirm Deletion</h3>
                <p className="text-slate-500 text-sm mb-12 leading-relaxed max-w-sm mx-auto">
                  Are you absolutely sure you want to remove <span className="text-white font-bold">&quot;{courseToDelete.title}&quot;</span>? 
                  This operation is irreversible and all associated data will be purged.
                </p>
                
                <div className="grid grid-cols-2 gap-5">
                  <button 
                    onClick={() => setCourseToDelete(null)}
                    className="p-6 bg-white/5 border border-white/10 rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] text-slate-400 hover:text-white hover:bg-white/10 transition-all"
                  >
                    Keep Course
                  </button>
                  <button 
                    onClick={confirmDelete}
                    className="p-6 bg-red-600 text-white rounded-2xl font-black text-[11px] uppercase tracking-[0.3em] hover:bg-red-500 transition-all shadow-2xl shadow-red-600/30 active:scale-95"
                  >
                    Confirm Purge
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Course Settings Modal */}
        {showSettings && selectedCourse && (
          <EditCourseModal 
            isOpen={showSettings}
            onClose={() => setShowSettings(false)}
            course={selectedCourse}
            onSave={handleSaveSettings}
          />
        )}
      </div>
    </main>
  </div>
  );
};
