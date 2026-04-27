# Task Module Implementation Documentation

This document explains the technical implementation, architecture, and currently identified issues of the **Task** feature in the LearnHub LMS.

## 1. Feature Overview
The Task feature allows instructors to define custom instructional activities that are not restricted to video or automated quizzes. Tasks can include rich text content (instructions), external resources for download, or embedded page structures.

## 2. Technical Implementation

### Data Schema (`lib/store.ts`)
Tasks are defined as a specific `ContentType` within the lesson structure.
```typescript
export type ContentType = 'VIDEO' | 'PDF' | 'QUIZ' | 'TASK' | 'ASSIGNMENT';

export interface TaskData {
  type: 'PDF' | 'PAGE';
  content?: string;     // HTML content for 'PAGE' type tasks
  downloadUrl?: string; // Link to external resources
  fileName?: string;    // Name of the resource file
}

export interface Lesson {
  id: string;
  title: string;
  type: ContentType;
  taskData?: TaskData;
  // ... other fields
}
```

### UI Components (`components/CourseView.tsx`)
The `TaskView` component handles the display of task content.

```tsx
const TaskView = ({ data, onComplete }: { data: TaskData, onComplete: () => void }) => {
  const hasCompleted = useRef(false);

  useEffect(() => {
    // Production Fix: Use a ref guard to ensure idempotency.
    // This prevents double-triggering in Strict Mode or during unrelated re-renders.
    if (!hasCompleted.current) {
      onComplete();
      hasCompleted.current = true;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const sanitizedContent = data.content ? DOMPurify.sanitize(data.content, {
    FORBID_TAGS: ['script', 'iframe'],
  }) : '';

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {data.content && (
        <div 
          className="prose prose-invert max-w-none mb-8"
          dangerouslySetInnerHTML={{ __html: sanitizedContent }} 
        />
      )}
      {data.downloadUrl && (
        <a 
          href={data.downloadUrl} 
          download={data.fileName || 'resource'}
          target="_blank" 
          className="flex items-center gap-3 p-4 bg-white/5 border border-white/10 rounded-2xl hover:bg-white/10 transition-all group"
        >
          <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
            <Download size={24} />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Download Resource</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-widest">External Link</p>
          </div>
        </a>
      )}
      
      {/* Explicit Completion Button for better UX */}
      <div className="mt-12 flex flex-col items-center">
        <button 
          onClick={onComplete}
          className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
        >
          Mark as Completed
        </button>
      </div>
    </div>
  );
};
```

## 3. Logic & Patterns

### Input (Definition)
Tasks are defined in JSON course files at `/lib/default-codes/`.
- **Title**: What the student sees in the sidebar.
- **Content**: The instructions or reading material (HTML strings).
- **Resources**: Links to documentation or tool setups.

### Output (Synchronization)
- **State Change**: `onComplete()` callback triggered by the component.
- **Persistence**: Updates Zustand store `updateLessonStatus` to `COMPLETED`.
- **Progress tracking**: Integrated into the course percentage calculation.

## 4. Detailed Error Audit & Analysis

### A. Maximum Update Depth Exceeded
- **Log**: `Uncaught Error: Maximum update depth exceeded...`
- **Cause**: Dependency instability in `useEffect`. If `onComplete` is not perfectly memoized, it triggers re-renders, which triggers the effect again.
- **Solution**: Use `[]` as dependency array AND a **`useRef` guard** to ensure the logic is idempotent. This makes the system resilient to Strict Mode and parent re-renders.

### B. Unexpected Token '<' (HTML instead of JS)
- **Log**: `Uncaught SyntaxError: Unexpected token '<'`
- **Cause**: The server is serving `index.html` (starts with `<`) for a request that expects a `.js` chunk. Usually happens when a asset is missing or 404 handler falls through.

### C. ChunkLoadError (React-Quill-New)
- **Log**: `Uncaught ChunkLoadError: Loading chunk ... react-quill-new ... failed.`
- **Reason**: SSR issues with browser-only libraries.
- **Fix Path**: Must use `next/dynamic` with `ssr: false` and a `loading` fallback to ensure the chunk is requested only on the client.

### D. JSON Token Errors
- **Log**: `Invalid or unexpected token`
- **Cause**: Smart quotes (`“”`) or unescaped backslashes in the course JSON content.

## 5. Summary of Ideas
The Task module bridges Passive Consumption and Active Production. The current focus is moving from **automatic completion** to **deliberate completion** using explicit user intent (buttons) to prevent state loops and improve student accountability.
