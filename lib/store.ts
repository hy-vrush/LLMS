import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type ContentType = 'VIDEO' | 'PDF' | 'QUIZ' | 'TASK' | 'ASSIGNMENT';
export type SourceType = 'DYNAMIC' | 'STATIC';
export type VideoSource = 'DIRECT' | 'YOUTUBE' | 'CLOUDINARY' | 'GOOGLE_DRIVE';

export type LessonStatus = 'CLICKED' | 'WATCHED' | 'COMPLETED';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
}

export interface QuizData {
  questions: QuizQuestion[];
}

export interface TaskAction {
  id: string;
  label: string;
  type: 'LINK' | 'DOWNLOAD' | 'COPY' | 'JS' | 'FILE';
  value: string;
  fileName?: string;
  extension?: string;
  fileData?: string; // Base64 or Blob URL for session
}

export interface CodeSnippet {
  id: string;
  code: string;
  language?: string;
  title?: string;
  allowCopy?: boolean;
  allowDownload?: boolean;
  fileName?: string;
  extension?: string;
}

export interface TaskData {
  type: 'PDF' | 'PAGE';
  content?: string;
  url?: string;
  downloadUrl?: string;
  fileName?: string;
  actions?: TaskAction[];
  codeSnippets?: CodeSnippet[];
}

export interface Lesson {
  id: string;
  title: string;
  type: ContentType;
  source: SourceType;
  videoSource?: VideoSource;
  url: string;
  localPath?: string;
  isLocked: boolean;
  status?: LessonStatus;
  duration?: string;
  quizData?: QuizData;
  taskData?: TaskData;
}

export interface Module {
  id: string;
  title: string;
  defaultType: SourceType;
  lessons: Lesson[];
  googleSheetId?: string;
  isLocked?: boolean;
}

export interface Course {
  id: string;
  title: string;
  batch: string;
  thumbnailUrl: string;
  description: string;
  modules: Module[];
  isPublished: boolean;
  isPublic?: boolean;
  googleSheetId?: string;
  progress?: number;
  isDefault?: boolean;
  priority?: number;
  lastVisited?: number;
}

interface StorageItem {
  id: string;
  name: string;
  value: string;
  type: 'Cookie' | 'LocalStorage' | 'SessionStorage';
  size: string;
}

interface User {
  id: string;
  username: string;
  name: string;
  email: string;
  password?: string;
  role: 'STUDENT' | 'ADMIN';
  createdAt: string;
}

interface SyncItem {
  name: string;
  status: 'LOADED' | 'PENDING' | 'ERROR';
  timestamp: string;
}

interface LMSState {
  courses: Course[];
  users: User[];
  isAdmin: boolean;
  sheetLink: string;
  storageUsage: string;
  clientStorage: StorageItem[];
  syncHistory: SyncItem[];
  isLoaded: boolean;
  hasLoadedDefault: boolean;
  
  setAdmin: (isAdmin: boolean) => void;
  setSheetLink: (link: string) => void;
  syncWithSheets: () => void;
  addCourse: (course: Course) => void;
  updateCourse: (course: Course) => void;
  deleteCourse: (id: string) => void;
  addUser: (username: string, name: string, email: string, password?: string, role?: 'STUDENT' | 'ADMIN') => { success: boolean, error?: string };
  deleteUser: (id: string) => void;
  clearDuplicates: () => void;
  updateLessonStatus: (courseId: string, moduleId: string, lessonId: string, status: LessonStatus) => void;
  updateLessonDuration: (courseId: string, moduleId: string, lessonId: string, duration: string) => void;
  deleteStorageItem: (id: string, type: string) => void;
  refreshClientStorage: () => void;
  resetToDefault: () => Promise<void>;
  fetchDefaultCourses: (force?: boolean) => Promise<void>;
}

export const useLMSStore = create<LMSState>()(
  persist(
    (set, get) => ({
      courses: [],
      users: [
        { id: 'demo-student', username: 'student', name: 'Demo Student', email: 'student@example.com', role: 'STUDENT', createdAt: new Date().toISOString() }
      ],
      isAdmin: false,
      sheetLink: '',
      storageUsage: '1.2 GB / 5 GB',
      clientStorage: [],
      syncHistory: [],
      isLoaded: false,
      hasLoadedDefault: false,

      setAdmin: (isAdmin) => set({ isAdmin }),
      setSheetLink: (link) => set({ sheetLink: link }),
      syncWithSheets: () => {
        console.log('Syncing with sheets:', get().sheetLink);
      },
      addCourse: (course) => set((state) => {
        const courses = state.courses || [];
        if (courses.some(c => c.id === course.id)) return state;
        return { courses: [...courses, course] };
      }),
      updateCourse: (course) => set((state) => ({
        courses: (state.courses || []).map(c => c.id === course.id ? course : c)
      })),
      deleteCourse: (id) => set((state) => ({
        courses: (state.courses || []).filter(c => c.id !== id)
      })),
      addUser: (username, name, email, password, role = 'STUDENT') => {
        const state = get();
        const users = state.users || [];
        
        if (users.some(u => u.email === email)) {
          return { success: false, error: 'User already created with this email' };
        }
        if (users.some(u => u.username === username)) {
          return { success: false, error: 'Username already taken' };
        }

        const id = Math.random().toString(36).substr(2, 9);
        
        set((state) => ({
          users: [...(state.users || []), {
            id,
            username,
            name,
            email,
            password,
            role,
            createdAt: new Date().toISOString()
          }]
        }));
        
        return { success: true };
      },
      deleteUser: (id) => set((state) => ({
        users: state.users.filter(u => u.id !== id)
      })),
      clearDuplicates: () => set((state) => {
        const courses = state.courses || [];
        const uniqueCourses = Array.from(new Map(courses.map(c => [c.id, c])).values());
        if (uniqueCourses.length === courses.length) return state;
        return { courses: uniqueCourses };
      }),
      updateLessonStatus: (courseId, moduleId, lessonId, status) => set((state) => ({
        courses: (state.courses || []).map(course => {
          if (course.id !== courseId) return course;
          
          const updatedModules = (course.modules || []).map(module => {
            if (module.id !== moduleId) return module;
            return {
              ...module,
              lessons: (module.lessons || []).map(lesson => {
                if (lesson.id !== lessonId) return lesson;
                
                // Prevent redundant updates if already completed
                if (lesson.status === 'COMPLETED' && status !== 'COMPLETED') {
                  // Allow potentially "downgrading" from COMPLETED to WATCHED/CLICKED?
                  // Usually, once COMPLETED, we stay COMPLETED unless strictly needed.
                  // The statusOrder check below handles most cases, but this is an explicit gate.
                }

                const statusOrder = { 'CLICKED': 1, 'WATCHED': 2, 'COMPLETED': 3 };
                const currentStatus = lesson.status || 'CLICKED';
                if (statusOrder[status] > (statusOrder[currentStatus as keyof typeof statusOrder] || 0)) {
                  return { ...lesson, status };
                }
                return lesson;
              })
            };
          });

          const allLessons = updatedModules.flatMap(m => m.lessons || []);
          const completedLessons = allLessons.filter(l => l.status === 'COMPLETED').length;
          const totalLessons = allLessons.length;
          const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

          return {
            ...course,
            modules: updatedModules,
            progress
          };
        })
      })),
      updateLessonDuration: (courseId, moduleId, lessonId, duration) => set((state) => ({
        courses: (state.courses || []).map(course => {
          if (course.id !== courseId) return course;
          return {
            ...course,
            modules: (course.modules || []).map(module => {
              if (module.id !== moduleId) return module;
              return {
                ...module,
                lessons: (module.lessons || []).map(lesson => {
                  if (lesson.id !== lessonId) return lesson;
                  return { ...lesson, duration };
                })
              };
            })
          };
        })
      })),
      deleteStorageItem: (id, type) => {
        if (type === 'Cookie') {
          document.cookie = `${id}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;`;
        } else if (type === 'LocalStorage') {
          localStorage.removeItem(id);
        } else if (type === 'SessionStorage') {
          sessionStorage.removeItem(id);
        }
        get().refreshClientStorage();
      },
      refreshClientStorage: () => {
        const storage: StorageItem[] = [];

        // Cookies
        document.cookie.split(';').filter(c => c.trim() !== '').forEach(c => {
          const [name, value] = c.split('=').map(s => s.trim());
          storage.push({
            id: name,
            name,
            value,
            type: 'Cookie',
            size: `${(name.length + value.length)} bytes`
          });
        });

        // LocalStorage
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key) {
            const value = localStorage.getItem(key) || '';
            storage.push({
              id: key,
              name: key,
              value: value.length > 100 ? value.substring(0, 100) + '...' : value,
              type: 'LocalStorage',
              size: `${(key.length + value.length)} bytes`
            });
          }
        }

        // SessionStorage
        for (let i = 0; i < sessionStorage.length; i++) {
          const key = sessionStorage.key(i);
          if (key) {
            const value = sessionStorage.getItem(key) || '';
            storage.push({
              id: key,
              name: key,
              value: value.length > 100 ? value.substring(0, 100) + '...' : value,
              type: 'SessionStorage',
              size: `${(key.length + value.length)} bytes`
            });
          }
        }

        set({ clientStorage: storage });
      },
      fetchDefaultCourses: async (force = false) => {
        if (!force && get().hasLoadedDefault && get().courses.length > 0) return;
        
        try {
          const response = await fetch('/api/courses');
          if (!response.ok) throw new Error('Failed to fetch courses');
          const data = await response.json();
          
          const history: SyncItem[] = data.map((c: any) => ({
            name: c.title,
            status: 'LOADED',
            timestamp: new Date().toISOString()
          }));

          set((state) => {
            const currentCourses = [...(state.courses || [])];
            const updatedFromDefaults = data.map((defaultCourse: Course) => {
              const existingIndex = currentCourses.findIndex(c => c.id === defaultCourse.id);
              if (existingIndex !== -1) {
                const existingCourse = currentCourses[existingIndex];
                currentCourses.splice(existingIndex, 1);
                return {
                  ...defaultCourse,
                  isDefault: true,
                  progress: existingCourse.progress ?? 0,
                  modules: defaultCourse.modules.map(defMod => {
                    const exMod = (existingCourse.modules || []).find(m => m.id === defMod.id);
                    if (!exMod) return defMod;
                    return {
                      ...defMod,
                      lessons: defMod.lessons.map(defLess => {
                        const exLess = (exMod.lessons || []).find(l => l.id === defLess.id);
                        return exLess ? { ...defLess, status: exLess.status } : defLess;
                      })
                    };
                  })
                };
              }
              return { ...defaultCourse, isDefault: true };
            });

            return { 
              courses: [...updatedFromDefaults, ...currentCourses],
              hasLoadedDefault: true,
              syncHistory: history
            };
          });
        } catch (error) {
          console.error('Error fetching default courses:', error);
          set({ syncHistory: [{ name: 'System Scan', status: 'ERROR', timestamp: new Date().toISOString() }] });
        }
      },
      resetToDefault: async () => {
        try {
          const response = await fetch('/api/courses');
          if (!response.ok) throw new Error('Failed to fetch courses');
          const data = await response.json();
          set({
            courses: data as Course[],
            hasLoadedDefault: true
          });
        } catch (error) {
          console.error('Error resetting to default:', error);
        }
      }
    }),
    {
      name: 'study-lms-storage',
    }
  )
);
