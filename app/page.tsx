'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Search, 
  Settings, 
  Users, 
  BookOpen, 
  Edit3, 
  Trash2,
  Layers,
  Sparkles,
  ArrowRight,
  Play,
  Trophy,
  Star,
  ChevronRight,
  LogOut,
  Lock,
  User as UserIcon,
  ShieldCheck,
  Eye,
  EyeOff,
  ChevronLeft,
  Monitor,
  Activity,
  Zap,
  Database,
  Mail,
  Send,
  Info
} from 'lucide-react';
import Image from 'next/image';
import { useLMSStore, Course } from '@/lib/store';
import { cn } from '@/lib/utils';
import EditCourseModal from '@/components/EditCourseModal';
import { Navbar } from '@/components/Navbar';
import { LearningView } from '@/components/CourseView';
import { AdminPanel } from '@/components/AdminPanel';
import { DashboardSkeleton } from '@/components/SkeletonLoader';
import demoUsers from '@/data/demo_users.json';
import appUsers from '@/data/users.json';

export default function LMSApp() {
  // Initialize state from query parameters if present (for deep linking from static HTML)
  const getInitialView = () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return (params.get('view') as any) || 'landing';
    }
    return 'landing';
  };

  const getInitialLoginType = () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return (params.get('type') as any) || 'student';
    }
    return 'student';
  };

  const [view, setView] = useState<'landing' | 'login' | 'contact-admin' | 'dashboard' | 'admin' | 'course-view' | 'portfolio'>(getInitialView());
  const [loginType, setLoginType] = useState<'student' | 'admin'>(getInitialLoginType());
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [contactForm, setContactForm] = useState({ userId: '', email: '' });
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [contactStatus, setContactStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [popupMessage, setPopupMessage] = useState<string | null>(null);
  const { users, courses, isAdmin, setAdmin, addCourse, updateCourse, deleteCourse, clearDuplicates, fetchDefaultCourses, hasLoadedDefault } = useLMSStore();
  
  useEffect(() => {
    fetchDefaultCourses();
  }, [fetchDefaultCourses]);

  const selectedCourse = courses.find(c => c.id === selectedCourseId) || null;
  
  // Filter and Sort courses
  const filteredCourses = (courses || [])
    .filter(course => 
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      // Rule 1: Public first
      const aPublic = a.isPublic !== false;
      const bPublic = b.isPublic !== false;
      if (aPublic !== bPublic) return aPublic ? -1 : 1;
      
      // Rule 2: Last Visited (Recency)
      const aVisited = a.lastVisited || 0;
      const bVisited = b.lastVisited || 0;
      if (aVisited !== bVisited) return bVisited - aVisited;

      // Rule 3: Priority (higher first)
      const aPriority = a.priority || 0;
      const bPriority = b.priority || 0;
      if (aPriority !== bPriority) return bPriority - aPriority;
      
      // Rule 4: Defaults
      if ((a.isDefault || false) !== (b.isDefault || false)) {
        return a.isDefault ? -1 : 1;
      }
      
      return a.title.localeCompare(b.title);
    });

  const [isSyncing, setIsSyncing] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleSyncCourses = async () => {
    setIsSyncing(true);
    try {
      await fetchDefaultCourses(true);
      setPopupMessage("Courses synchronized successfully!");
    } catch (error) {
      setPopupMessage("Failed to sync courses. Please check your connection.");
    } finally {
      setIsSyncing(false);
    }
  };

  const handleLogin = async () => {
    setIsLoggingIn(true);
    setLoginError('');

    try {
      // Merge all potential user sources
      const allSources = [
        ...demoUsers.map(u => ({ ...u, isDemo: true })),
        ...appUsers,
        ...users
      ];

      const userFound = allSources.find(u => 
        (u.username === username || (u as any).email === username) && 
        u.password === password
      );

      if (userFound) {
        if ((userFound as any).isDemo) {
          fetch('/api/notify-demo-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, loginTime: new Date().toLocaleString() })
          });
        }
        
        const { sheetLink } = useLMSStore.getState();
        if (sheetLink) {
          fetch('/api/sheet/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sheetLink, username, password })
          });
        }

        setIsLoggedIn(true);
        setAdmin(userFound.role === 'ADMIN');
        setView('dashboard');
        return;
      }

      // Optional Cloud Verification if sheet is configured
      const { sheetLink } = useLMSStore.getState();
      if (sheetLink) {
        const cloudRes = await fetch('/api/sheet/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sheetLink, username, password })
        });
        
        if (cloudRes.ok) {
          const data = await cloudRes.json();
          if (data.success) {
            setIsLoggedIn(true);
            setAdmin(data.user?.role === 'ADMIN');
            setView('dashboard');
            return;
          }
        }
      }

      setLoginError(`Invalid credentials. If you are not registered yet, then email on this contact: vrushpatel.project01@gmail.com`);
    } catch (e) {
      setLoginError('Authentication service unreachable. Please try again later.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleContactAdmin = async () => {
    if (!contactForm.userId || !contactForm.email) {
      setContactStatus({ type: 'error', message: 'Please fill in all fields' });
      return;
    }

    setIsSubmittingContact(true);
    setContactStatus(null);

    try {
      const res = await fetch('/api/contact-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });

      if (res.ok) {
        setContactStatus({ type: 'success', message: 'Request sent to admin! Redirecting to login...' });
        setContactForm({ userId: '', email: '' });
        
        // Auto-redirect back to login after 3 seconds
        setTimeout(() => {
          setView('login');
          setContactStatus(null);
        }, 3000);
      } else {
        setContactStatus({ type: 'error', message: 'Failed to send request.' });
      }
    } catch (error) {
      setContactStatus({ type: 'error', message: 'An error occurred.' });
    } finally {
      setIsSubmittingContact(false);
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setAdmin(false);
    setView('landing');
    setUsername('');
    setPassword('');
  };

  const handleContinueLearning = (course: Course) => {
    setSelectedCourseId(course.id);
    setView('course-view');
    // Update last visited in store
    updateCourse({ ...course, lastVisited: Date.now() });
  };

  const handleEditClick = (course: Course) => {
    setEditingCourse(course);
    setIsModalOpen(true);
  };

  const handleSaveCourse = (updatedCourse: Course) => {
    updateCourse(updatedCourse);
    setIsModalOpen(false);
    setEditingCourse(null);
  };

  const handleNewCourse = () => {
    const newCourse: Course = {
      id: Math.random().toString(36).substr(2, 9),
      title: 'New Course',
      batch: 'Batch 1.0',
      thumbnailUrl: 'https://picsum.photos/seed/new/800/450',
      description: 'Add a description for your new course.',
      isPublished: false,
      isPublic: true,
      modules: []
    };
    addCourse(newCourse);
    handleEditClick(newCourse);
  };

  return (
    <div className="min-h-screen bg-[#050811] selection:bg-blue-500/30 text-slate-200">
      {view !== 'course-view' && view !== 'admin' && (
        <Navbar 
          isLoggedIn={isLoggedIn} 
          onLogout={handleLogout} 
          isAdmin={isAdmin}
          setView={(v: any) => setView(v === 'admin' ? 'admin' : v === 'dashboard' ? 'dashboard' : 'landing')}
          currentView={view}
        />
      )}

      <main className="relative">
        {view === 'landing' && (
          <div className="pt-20 md:pt-32 pb-24 px-6 md:px-12 max-w-7xl mx-auto flex flex-col items-center text-center">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6 mb-12 md:mb-16"
            >
              <h1 className="text-4xl sm:text-6xl md:text-8xl font-black tracking-tighter text-white leading-tight">
                Learn. Grow. <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">Succeed.</span>
              </h1>
              <p className="text-slate-400 text-base md:text-xl max-w-2xl mx-auto leading-relaxed px-4">
                A powerful learning management system designed for modern education. Choose your portal to get started.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 w-full max-w-4xl mb-16 md:mb-20">
              {/* Admin Portal Card */}
              <motion.div 
                whileHover={{ scale: 1.02, y: -5 }}
                onClick={() => { setLoginType('admin'); setView('login'); }}
                className="relative group cursor-pointer overflow-hidden rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-10 bg-gradient-to-br from-purple-600/90 to-blue-700/90 border border-white/10 shadow-2xl shadow-purple-500/20"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity hidden sm:block">
                  <ShieldCheck size={120} />
                </div>
                <div className="relative z-10 space-y-6 text-left">
                  <div className="w-12 h-12 md:w-14 md:h-14 bg-white/20 rounded-xl md:rounded-2xl flex items-center justify-center text-white">
                    <ShieldCheck size={24} className="md:w-7 md:h-7" />
                  </div>
                  <div>
                    <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight mb-2">Admin Portal</h3>
                    <p className="text-white/70 text-xs md:text-sm leading-relaxed">Manage courses, content, and analytics</p>
                  </div>
                  <div className="flex items-center gap-2 text-white font-bold text-sm">
                    Continue <ChevronRight size={18} />
                  </div>
                </div>
              </motion.div>

              {/* Student Portal Card */}
              <motion.div 
                whileHover={{ scale: 1.02, y: -5 }}
                onClick={() => { setLoginType('student'); setView('login'); }}
                className="relative group cursor-pointer overflow-hidden rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-10 bg-gradient-to-br from-teal-500 to-emerald-600 border border-white/10 shadow-2xl shadow-teal-500/20"
              >
                <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity hidden sm:block">
                  <UserIcon size={120} />
                </div>
                <div className="relative z-10 space-y-6 text-left">
                  <div className="w-12 h-12 md:w-14 md:h-14 bg-white/20 rounded-xl md:rounded-2xl flex items-center justify-center text-white">
                    <UserIcon size={24} className="md:w-7 md:h-7" />
                  </div>
                  <div>
                    <h3 className="text-2xl md:text-3xl font-black text-white tracking-tight mb-2">Student Portal</h3>
                    <p className="text-white/70 text-xs md:text-sm leading-relaxed">Access your courses and track progress</p>
                  </div>
                  <div className="flex items-center gap-2 text-white font-bold text-sm">
                    Continue <ChevronRight size={18} />
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Feature Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 w-full max-w-5xl">
              {[
                { icon: <BookOpen size={20} />, title: "Course Builder", desc: "Create structured content" },
                { icon: <Play size={20} />, title: "Video Lessons", desc: "Stream & track progress" },
                { icon: <Activity size={20} />, title: "Progress Tracking", desc: "Monitor completion" },
                { icon: <Zap size={20} />, title: "Future Ready", desc: "Expandable architecture" }
              ].map((feature, i) => (
                <div key={i} className="p-6 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5 text-left space-y-3 hover:bg-white/10 transition-all">
                  <div className="text-slate-400">{feature.icon}</div>
                  <div>
                    <h4 className="text-white font-bold text-sm">{feature.title}</h4>
                    <p className="text-slate-500 text-[10px] uppercase tracking-wider font-bold">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <footer className="mt-16 md:mt-24 text-slate-600 text-[10px] md:text-xs font-medium px-4">
              Powered by LearnHub LMS PLATFORM | vs-code-craft | code_with_vrush • Built for static hosting with future backend support
            </footer>
          </div>
        )}

        {view === 'portfolio' && (
          <div className="min-h-screen bg-[#050811] p-4 sm:p-6 md:p-12">
            <div className="max-w-6xl mx-auto space-y-8 md:space-y-12">
              <button 
                onClick={() => setView('landing')}
                className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors group"
              >
                <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
                <span className="text-xs font-bold uppercase tracking-widest">Back to Home</span>
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 md:gap-12">
                {/* Left Column: Profile Card */}
                <div className="space-y-6 md:space-y-8">
                  <div className="p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-slate-900/50 border border-white/5 space-y-6">
                    <div className="w-24 h-24 md:w-32 md:h-32 rounded-2xl md:rounded-3xl overflow-hidden border-2 border-white/10 mx-auto">
                      <Image 
                        src="https://picsum.photos/seed/vrush/400/400" 
                        alt="vs-code-craft" 
                        width={128} 
                        height={128} 
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="text-center space-y-2">
                      <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">vs-code-craft</h1>
                      <p className="text-blue-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest">Full-Stack Developer</p>
                    </div>
                    <div className="space-y-4 pt-6 border-t border-white/5">
                      <div className="flex items-center gap-3 text-slate-400 text-xs md:text-sm">
                        <Users size={16} className="text-blue-500" />
                        <span className="truncate">@code_with_vrush</span>
                      </div>
                      <div className="flex items-center gap-3 text-slate-400 text-xs md:text-sm">
                        <Monitor size={16} className="text-blue-500" />
                        <span>Gujarat, India</span>
                      </div>
                    </div>
                    <div className="pt-6">
                      <button className="w-full py-4 bg-blue-600 text-white rounded-xl md:rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20">
                        Download CV
                      </button>
                    </div>
                  </div>

                  <div className="p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-slate-900/50 border border-white/5 space-y-6">
                    <h3 className="text-white font-black text-[10px] uppercase tracking-[0.2em]">Contact Info</h3>
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Email</p>
                        <p className="text-xs md:text-sm text-slate-300 font-bold break-all">vrushangpatelyt253@gmail.com</p>
                      </div>
                      <div className="space-y-1">
                        <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Phone</p>
                        <p className="text-xs md:text-sm text-slate-300 font-bold">+91 9316983211</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Details */}
                <div className="lg:col-span-2 space-y-8 md:space-y-12">
                  <section className="space-y-4 md:space-y-6">
                    <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter">Profile Summary</h2>
                    <p className="text-slate-400 leading-relaxed text-sm md:text-lg">
                      A passionate and disciplined Computer Engineering student (B.E./B.Tech, GTU — 4th Semester, D2D) with hands-on experience in Python, Java, Selenium Automation Testing, Data Science, and Web Development. Currently progressing through a full-stack development course (Sigma Batch) covering Node.js, Express, MongoDB, and React.
                    </p>
                  </section>

                  <section className="space-y-4 md:space-y-6">
                    <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter">Education</h2>
                    <div className="space-y-4 md:space-y-6">
                      {[
                        { title: "B.E. / B.Tech — Computer Engineering", subtitle: "Gujarat Technological University (GTU)", date: "2025 – Present", desc: "4th Semester (D2D Admission)" },
                        { title: "Diploma — Computer Engineering", subtitle: "Gujarat Technological University (GTU)", date: "2022 – 2025", desc: "Completed with excellence" },
                        { title: "10th Standard", subtitle: "Gujarat Board", date: "2022", desc: "Foundation of engineering journey" }
                      ].map((edu, i) => (
                        <div key={i} className="p-5 md:p-6 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5 space-y-2">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-1">
                            <h4 className="text-white font-bold text-sm md:text-base">{edu.title}</h4>
                            <span className="text-blue-500 text-[9px] md:text-[10px] font-black uppercase tracking-widest">{edu.date}</span>
                          </div>
                          <p className="text-slate-400 text-xs md:text-sm">{edu.subtitle}</p>
                          <p className="text-slate-500 text-[10px] md:text-xs italic">{edu.desc}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-4 md:space-y-6">
                    <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter">Key Skills</h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { cat: "Programming", skills: "Python, Java, C, C++, JavaScript, PHP" },
                        { cat: "Web & Backend", skills: "HTML, CSS, Node.js, Express.js, EJS" },
                        { cat: "Data & Testing", skills: "Pandas, NumPy, Matplotlib, Selenium" },
                        { cat: "Database & Tools", skills: "MySQL, Git & GitHub, phpMyAdmin" }
                      ].map((skill, i) => (
                        <div key={i} className="p-5 md:p-6 rounded-2xl md:rounded-3xl bg-white/5 border border-white/5 space-y-2">
                          <h4 className="text-blue-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest">{skill.cat}</h4>
                          <p className="text-slate-300 text-xs md:text-sm font-bold">{skill.skills}</p>
                        </div>
                      ))}
                    </div>
                  </section>

                  <section className="space-y-4 md:space-y-6">
                    <h2 className="text-2xl md:text-3xl font-black text-white tracking-tighter">Featured Projects</h2>
                    <div className="space-y-4 md:space-y-6">
                      {[
                        { title: "Attendance Management System", tech: "PHP | MySQL", desc: "A web application built with PHP & MySQL to automate student, faculty, and admin attendance tracking. Features include user authentication, email verification via PHPMailer, and role-based access control." },
                        { title: "Exploratory Data Analysis — Iris Dataset", tech: "Python | Pandas", desc: "Performed comprehensive EDA on the classic Iris dataset. Analyzed patterns, correlations, and class distributions. Visualized insights using histograms, pair plots, and heatmaps." }
                      ].map((project, i) => (
                        <div key={i} className="p-6 md:p-8 rounded-[1.5rem] md:rounded-[2.5rem] bg-gradient-to-br from-slate-900 to-black border border-white/5 space-y-4">
                          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2">
                            <h4 className="text-lg md:text-xl font-black text-white">{project.title}</h4>
                            <span className="inline-block px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[9px] md:text-[10px] font-black uppercase tracking-widest w-fit">{project.tech}</span>
                          </div>
                          <p className="text-slate-400 text-xs md:text-sm leading-relaxed">{project.desc}</p>
                        </div>
                      ))}
                    </div>
                  </section>
                </div>
              </div>
            </div>
          </div>
        )}

        {view === 'contact-admin' && (
          <div className="pt-24 md:pt-32 pb-24 px-6 md:px-12 flex flex-col items-center min-h-[90vh]">
            <button 
              onClick={() => setView('login')}
              className="group flex items-center gap-2 mb-10 text-slate-500 hover:text-white transition-colors self-start max-w-7xl mx-auto"
            >
              <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-bold">Back to login</span>
            </button>

            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-md bg-[#0a0f1d]/80 border-2 border-purple-500/30 rounded-[2.5rem] backdrop-blur-2xl p-10 space-y-8 relative z-10"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
                  <Mail size={28} />
                </div>
                <div>
                  <h2 className="text-3xl font-black tracking-tighter text-white">Contact Admin</h2>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Request Platform Access</p>
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 ml-1">Email Address</label>
                  <input 
                    type="email" 
                    placeholder="your@email.com" 
                    className="w-full bg-[#161b2c] border border-white/5 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-white/20 transition-all text-white"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 ml-1">Desired User ID / Name</label>
                  <input 
                    type="text" 
                    placeholder="johndoe123" 
                    className="w-full bg-[#161b2c] border border-white/5 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-white/20 transition-all text-white"
                    value={contactForm.userId}
                    onChange={(e) => setContactForm({ ...contactForm, userId: e.target.value })}
                  />
                </div>
              </div>

              {contactStatus && (
                <p className={cn(
                  "text-[10px] font-black uppercase tracking-widest text-center py-3 rounded-xl",
                  contactStatus.type === 'success' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                )}>
                  {contactStatus.message}
                </p>
              )}

              <button 
                onClick={handleContactAdmin}
                disabled={isSubmittingContact}
                className="w-full py-5 bg-gradient-to-r from-purple-600 to-blue-700 rounded-2xl font-black text-white text-sm shadow-2xl shadow-purple-500/20 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
              >
                {isSubmittingContact ? 'Sending...' : 'Notify Admin'} 
                <Send size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          </div>
        )}

        {view === 'login' && (
          <div className="min-h-[calc(100vh-64px)] flex flex-col items-center justify-center p-6 relative overflow-hidden">
            {/* Background Glow */}
            <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full blur-[120px] opacity-20 pointer-events-none ${loginType === 'admin' ? 'bg-purple-600' : 'bg-teal-500'}`} />
            
            <button 
              onClick={() => setView('landing')}
              className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 group relative z-10"
            >
              <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-bold">Back to selection</span>
            </button>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`w-full max-w-md bg-[#0a0f1d]/80 border-2 rounded-[2.5rem] backdrop-blur-2xl p-10 space-y-8 relative z-10 ${loginType === 'admin' ? 'border-purple-500/30' : 'border-teal-500/30'}`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${loginType === 'admin' ? 'bg-purple-500/10 text-purple-500' : 'bg-teal-500/10 text-teal-500'}`}>
                  {loginType === 'admin' ? <ShieldCheck size={28} /> : <UserIcon size={28} />}
                </div>
                <h2 className="text-3xl font-black tracking-tighter text-white">
                  {loginType === 'admin' ? 'Admin Login' : 'Student Login'}
                </h2>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 ml-1">Username</label>
                  <input 
                    type="text" 
                    placeholder={loginType === 'admin' ? 'admin' : 'student'} 
                    className="w-full bg-[#161b2c] border border-white/5 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-white/20 transition-all text-white placeholder:text-slate-600"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-400 ml-1">Password</label>
                  <div className="relative">
                    <input 
                      type={showPassword ? "text" : "password"} 
                      placeholder="••••••••" 
                      className="w-full bg-[#161b2c] border border-white/5 rounded-xl px-5 py-4 text-sm font-bold outline-none focus:border-white/20 transition-all text-white placeholder:text-slate-600"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
                    />
                    <button 
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>
                
                {loginError && (
                  <div className="space-y-3">
                    <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center bg-red-500/10 p-3 rounded-xl leading-relaxed border border-red-500/20">
                      {loginError}
                    </p>
                    <button 
                      onClick={() => setView('contact-admin')}
                      className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-white hover:bg-white/10 transition-all flex items-center justify-center gap-2"
                    >
                      <Info size={14} /> Contact Admin For Access
                    </button>
                  </div>
                )}

                <button 
                  onClick={handleLogin}
                  disabled={isLoggingIn}
                  className={`w-full py-4 rounded-xl font-black text-sm transition-all flex items-center justify-center gap-2 group disabled:opacity-50 ${
                    loginType === 'admin' 
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white shadow-xl shadow-purple-600/20' 
                    : 'bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white shadow-xl shadow-teal-500/20'
                  }`}
                >
                  {isLoggingIn ? (
                    <>Connecting... <Activity size={18} className="animate-spin" /></>
                  ) : (
                    <>Sign In <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
                  )}
                </button>

                <div className="bg-white/5 border border-white/5 p-6 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-purple-500 animate-pulse" />
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest leading-none">System Access Protocol</p>
                  </div>
                  <div className="space-y-4">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-relaxed">
                      The system requires access to the admin login box for full capability activation.
                    </p>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest leading-relaxed border-t border-white/5 pt-3">
                      Access is strictly required for the admin&apos;s responsibilities and platform oversight.
                    </p>
                    <p className="text-[9px] font-black text-purple-400 uppercase tracking-widest leading-relaxed bg-purple-500/5 p-3 rounded-xl border border-purple-500/10">
                      Please connect via the official channel for higher privilege candidates and authorized access keys.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>

            <footer className="mt-12 text-slate-600 text-[10px] font-medium">
              Powered by LearnHub LMS PLATFORM | vs-code-craft | code_with_vrush • Built for static hosting with future backend support
            </footer>
          </div>
        )}

        {view === 'dashboard' && (
          <div className="pt-32 md:pt-40 pb-32 px-6 md:px-12 max-w-7xl mx-auto space-y-12">
            {/* Search & Actions */}
            <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white/5 p-4 rounded-[2rem] border border-white/5">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input 
                  type="text"
                  placeholder="Search your courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-black/20 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-sm font-bold outline-none focus:border-blue-500/50 transition-all"
                />
              </div>
              <div className="flex items-center gap-2 w-full md:w-auto">
                <button 
                  onClick={handleSyncCourses}
                  disabled={isSyncing}
                  title="Sync Courses"
                  className={cn(
                    "flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-white/5 border border-white/10 text-slate-400 font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-white/10 hover:text-white transition-all transform active:scale-95 disabled:opacity-50",
                    isSyncing && "animate-pulse"
                  )}
                >
                  <Database size={16} className={cn(isSyncing && "animate-spin")} /> 
                  {isSyncing ? 'Syncing...' : 'Sync Data'}
                </button>
                {isAdmin && (
                  <button onClick={() => setView('admin')} className="flex-1 md:flex-none flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20">
                    <Settings size={16} /> Admin Panel
                  </button>
                )}
              </div>
            </div>

            {/* Course Grid */}
            {!hasLoadedDefault && courses.length === 0 ? (
              <DashboardSkeleton />
            ) : filteredCourses.length > 0 ? (
              <motion.div 
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
              >
                {filteredCourses.map((course, index) => {
                  const isPublic = course.isPublic !== false;
                  return (
                    <motion.div 
                      key={course.id} 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      whileHover={isPublic ? { y: -5 } : {}}
                      className={cn(
                        "bg-[#0a0f1d] border border-white/5 rounded-[2.5rem] overflow-hidden group transition-all flex flex-col",
                        isPublic ? "hover:border-blue-500/30" : "opacity-80 grayscale-[0.5]"
                      )}
                      onClick={() => !isPublic && setPopupMessage("Course Coming Soon! We're putting the finishing touches on this course. Stay tuned!")}
                    >
                      <div className="aspect-video relative overflow-hidden">
                        <Image 
                          src={course.thumbnailUrl || 'https://picsum.photos/seed/placeholder/400/225'} 
                          alt={course.title} 
                          fill 
                          priority={index < 3}
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className={cn(
                            "object-cover transition-transform duration-700",
                            isPublic && "group-hover:scale-110"
                          )}
                          referrerPolicy="no-referrer" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0f1d] via-transparent to-transparent opacity-60" />
                        
                        {/* Status Badge */}
                        <div className={cn(
                          "absolute top-4 right-4 px-3 py-1 backdrop-blur-md border rounded-full text-[9px] font-black uppercase tracking-widest",
                          isPublic 
                            ? "bg-black/60 border-white/10 text-white" 
                            : "bg-amber-500/20 border-amber-500/30 text-amber-500"
                        )}>
                          {isPublic ? `${course.progress || 0}% Complete` : 'Coming Soon'}
                        </div>
                      </div>

                      <div className="p-8 space-y-6 flex-1 flex flex-col">
                        <div className="space-y-2">
                          <div className={cn(
                            "text-[9px] font-black uppercase tracking-widest",
                            isPublic ? "text-blue-500" : "text-amber-500"
                          )}>
                            {course.batch || 'General'}
                          </div>
                          <h3 className={cn(
                            "font-black text-xl tracking-tight transition-colors",
                            isPublic ? "text-white group-hover:text-blue-400" : "text-slate-400"
                          )}>
                            {course.title}
                          </h3>
                          <p className="text-slate-500 text-xs line-clamp-2 leading-relaxed">{course.description}</p>
                        </div>

                        <div className="space-y-4 mt-auto">
                          {/* Progress Bar */}
                          {isPublic && (
                            <div className="space-y-2">
                              <div className="flex justify-between text-[8px] font-black text-slate-500 uppercase tracking-widest">
                                <span>Progress</span>
                                <span>{course.progress || 0}%</span>
                              </div>
                              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                <motion.div 
                                  initial={{ width: 0 }}
                                  animate={{ width: `${course.progress || 0}%` }}
                                  className="h-full bg-gradient-to-r from-blue-600 to-purple-600"
                                />
                              </div>
                            </div>
                          )}

                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isPublic) {
                                handleContinueLearning(course);
                              } else {
                                setPopupMessage("Course Coming Soon! We're putting the finishing touches on this course. Stay tuned!");
                              }
                            }}
                            className={cn(
                              "w-full py-4 border rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all flex items-center justify-center gap-2 group/btn",
                              isPublic 
                                ? "bg-white/5 border-white/10 text-white hover:bg-blue-600 hover:border-blue-600" 
                                : "bg-amber-500/5 border-amber-500/10 text-amber-500/60 hover:bg-amber-500/10 hover:text-amber-500 hover:border-amber-500/20"
                            )}
                          >
                            {!isPublic ? (
                              <>
                                <Lock size={14} /> Coming Soon
                              </>
                            ) : (
                              <>
                                {(course.progress || 0) > 0 ? 'Resume Learning' : 'Start Learning'}
                                <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </motion.div>
            ) : (
              <div className="py-20 text-center space-y-6">
                <div className="w-20 h-20 bg-white/5 rounded-full flex items-center justify-center mx-auto text-slate-600">
                  <Database size={32} />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-white">No courses found</h3>
                  <p className="text-slate-500 text-sm max-w-xs mx-auto">If you are expecting courses to be here, please click the sync button below to load them from the system.</p>
                </div>
                <button 
                  onClick={handleSyncCourses}
                  disabled={isSyncing}
                  className="px-8 py-4 bg-blue-600 text-white rounded-2xl font-black text-[10px] uppercase tracking-[0.2em] hover:bg-blue-500 transition-all shadow-xl shadow-blue-600/20 flex items-center gap-3 mx-auto disabled:opacity-50"
                >
                  <Database size={16} className={cn(isSyncing && "animate-spin")} />
                  {isSyncing ? 'Loading System Modules...' : 'Sync System Modules'}
                </button>
              </div>
            )}
          </div>
        )}

        {view === 'admin' && isAdmin && (
          <AdminPanel onBack={() => setView('dashboard')} />
        )}

        {view === 'admin' && !isAdmin && (
          <div className="min-h-screen flex items-center justify-center">
            <div className="text-center space-y-4">
              <div className="w-20 h-20 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-500">
                <Lock size={40} />
              </div>
              <h2 className="text-2xl font-black tracking-tighter">Access Denied</h2>
              <p className="text-slate-500 text-sm">You do not have permission to view this page.</p>
              <button onClick={() => setView('dashboard')} className="px-6 py-2 bg-blue-600 text-white rounded-xl font-bold text-xs uppercase tracking-widest">
                Return to Dashboard
              </button>
            </div>
          </div>
        )}

        {view === 'course-view' && selectedCourse && (
          <LearningView 
            course={selectedCourse} 
            onBack={() => setView('dashboard')} 
          />
        )}
      </main>

      {editingCourse && (
        <EditCourseModal 
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          course={editingCourse}
          onSave={handleSaveCourse}
        />
      )}

      {/* Global Popup Notification */}
      <AnimatePresence>
        {popupMessage && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPopupMessage(null)}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-[#0a0f1d] border border-amber-500/30 rounded-[2.5rem] p-10 max-w-sm w-full text-center space-y-6 shadow-2xl shadow-amber-500/10"
            >
              <div className="w-20 h-20 bg-amber-500/10 rounded-3xl flex items-center justify-center mx-auto text-amber-500">
                <Zap size={40} className="animate-pulse" />
              </div>
              <div className="space-y-2">
                <h3 className="text-2xl font-black text-white tracking-tighter">Coming Soon!</h3>
                <p className="text-slate-400 text-sm leading-relaxed">
                  {popupMessage}
                </p>
              </div>
              <button 
                onClick={() => setPopupMessage(null)}
                className="w-full py-4 bg-amber-500 text-black font-black rounded-2xl text-[10px] uppercase tracking-[0.2em] hover:bg-amber-400 transition-all shadow-xl shadow-amber-500/20"
              >
                Got it!
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
