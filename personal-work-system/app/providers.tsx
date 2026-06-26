'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';

// Types
export interface Task {
  id: string;
  title: string;
  description: string;
  status: 'todo' | 'in-progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  date: string;
  recurring?: 'weekly' | 'daily' | 'none';
  recurringDays?: number[]; // 0-6 for Sun-Sat
  recurring_override?: { [date: string]: boolean }; // true means skip that day
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface FileEntry {
  id: string;
  name: string;
  type: 'folder' | 'file';
  parentId: string | null;
  content?: string; // base64 for files
  createdAt: string;
}

export interface HistoryEntry {
  id: string;
  action: string;
  timestamp: string;
  data: any;
}

export interface ClassSchedule {
  id: string;
  subject: string;
  day: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday';
  startTime: string;
  endTime: string;
  room: string;
  instructor?: string;
  notes?: string;
  calendarEventIds?: string[];
  createdAt: string;
}

export interface Credential {
  id: string;
  title: string;
  username: string;
  password: string;
  website?: string;
  notes?: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  bio: string;
  avatar: string;
  joinDate: string;
  credentials?: Credential[];
}

// Context Types
interface AppContextType {
  userProfile: UserProfile;
  updateUserProfile: (profile: Partial<UserProfile>) => void;
  addCredential: (credential: Omit<Credential, 'id' | 'createdAt'>) => void;
  updateCredential: (id: string, credential: Partial<Credential>) => void;
  deleteCredential: (id: string) => void;
}

interface TaskContextType {
  tasks: Task[];
  addTask: (task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (id: string, task: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  getTasksByStatus: (status: Task['status']) => Task[];
}

interface CalendarContextType {
  events: CalendarEvent[];
  addEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  updateEvent: (id: string, event: Partial<CalendarEvent>) => void;
  deleteEvent: (id: string) => void;
  getEventsByDate: (date: string) => CalendarEvent[];
  toggleRecurringOverride: (eventId: string, date: string) => void;
}

interface NotesContextType {
  notes: Note[];
  addNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateNote: (id: string, note: Partial<Note>) => void;
  deleteNote: (id: string) => void;
}

interface FilesContextType {
  files: FileEntry[];
  addFile: (file: Omit<FileEntry, 'id' | 'createdAt'>) => void;
  updateFile: (id: string, file: Partial<FileEntry>) => void;
  deleteFile: (id: string) => void;
  getFilesByParent: (parentId: string | null) => FileEntry[];
}

interface HistoryContextType {
  history: HistoryEntry[];
  addHistoryEntry: (action: string, data: any) => void;
  clearHistory: () => void;
  undo: () => void;
}

interface ClassScheduleContextType {
  schedules: ClassSchedule[];
  addSchedule: (schedule: Omit<ClassSchedule, 'id' | 'createdAt'>) => void;
  updateSchedule: (id: string, schedule: Partial<ClassSchedule>) => void;
  deleteSchedule: (id: string) => void;
  getSchedulesByDay: (day: ClassSchedule['day']) => ClassSchedule[];
}

// Create Contexts
const AppContext = createContext<AppContextType | undefined>(undefined);
const TaskContext = createContext<TaskContextType | undefined>(undefined);
const CalendarContext = createContext<CalendarContextType | undefined>(undefined);
const NotesContext = createContext<NotesContextType | undefined>(undefined);
const FilesContext = createContext<FilesContextType | undefined>(undefined);
const HistoryContext = createContext<HistoryContextType | undefined>(undefined);
const ClassScheduleContext = createContext<ClassScheduleContextType | undefined>(undefined);

// App Context Provider
export function AppProvider({ children }: { children: ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile>({
    name: 'Alex Chen',
    email: 'alex@example.com',
    bio: 'Student & Creative',
    avatar: '👤',
    joinDate: new Date().toISOString(),
    credentials: [],
  });

  useEffect(() => {
    const saved = localStorage.getItem('userProfile');
    if (saved) {
      try {
        setUserProfile(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load profile:', e);
      }
    }
  }, []);

  const updateUserProfile = useCallback((profile: Partial<UserProfile>) => {
    setUserProfile((prev) => {
      const updated = { ...prev, ...profile };
      localStorage.setItem('userProfile', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const addCredential = useCallback((credential: Omit<Credential, 'id' | 'createdAt'>) => {
    setUserProfile((prev) => {
      const newCredential: Credential = {
        ...credential,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      const updated = {
        ...prev,
        credentials: [...(prev.credentials || []), newCredential],
      };
      localStorage.setItem('userProfile', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateCredential = useCallback((id: string, credential: Partial<Credential>) => {
    setUserProfile((prev) => {
      const updated = {
        ...prev,
        credentials: (prev.credentials || []).map((c) =>
          c.id === id ? { ...c, ...credential } : c
        ),
      };
      localStorage.setItem('userProfile', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteCredential = useCallback((id: string) => {
    setUserProfile((prev) => {
      const updated = {
        ...prev,
        credentials: (prev.credentials || []).filter((c) => c.id !== id),
      };
      localStorage.setItem('userProfile', JSON.stringify(updated));
      return updated;
    });
  }, []);

  return (
    <AppContext.Provider value={{ userProfile, updateUserProfile, addCredential, updateCredential, deleteCredential }}>
      {children}
    </AppContext.Provider>
  );
}

// Task Context Provider
export function TaskProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('tasks');
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load tasks:', e);
      }
    }
  }, []);

  const updateLocalStorage = useCallback((newTasks: Task[]) => {
    localStorage.setItem('tasks', JSON.stringify(newTasks));
    setTasks(newTasks);
  }, []);

  const addTask = useCallback((task: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newTask: Task = {
      ...task,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    updateLocalStorage([...tasks, newTask]);
  }, [tasks, updateLocalStorage]);

  const updateTask = useCallback((id: string, updatedTask: Partial<Task>) => {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, ...updatedTask, updatedAt: new Date().toISOString() } : t
    );
    updateLocalStorage(updated);
  }, [tasks, updateLocalStorage]);

  const deleteTask = useCallback((id: string) => {
    updateLocalStorage(tasks.filter((t) => t.id !== id));
  }, [tasks, updateLocalStorage]);

  const getTasksByStatus = useCallback((status: Task['status']) => {
    return tasks.filter((t) => t.status === status);
  }, [tasks]);

  return (
    <TaskContext.Provider value={{ tasks, addTask, updateTask, deleteTask, getTasksByStatus }}>
      {children}
    </TaskContext.Provider>
  );
}

// Calendar Context Provider
export function CalendarProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('calendarEvents');
    if (saved) {
      try {
        setEvents(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load events:', e);
      }
    }
  }, []);

  const updateLocalStorage = useCallback((newEvents: CalendarEvent[]) => {
    localStorage.setItem('calendarEvents', JSON.stringify(newEvents));
    setEvents(newEvents);
  }, []);

  const addEvent = useCallback((event: Omit<CalendarEvent, 'id'>) => {
    const newEvent: CalendarEvent = {
      ...event,
      id: Date.now().toString(),
    };
    updateLocalStorage([...events, newEvent]);
  }, [events, updateLocalStorage]);

  const updateEvent = useCallback((id: string, updatedEvent: Partial<CalendarEvent>) => {
    const updated = events.map((e) => (e.id === id ? { ...e, ...updatedEvent } : e));
    updateLocalStorage(updated);
  }, [events, updateLocalStorage]);

  const deleteEvent = useCallback((id: string) => {
    updateLocalStorage(events.filter((e) => e.id !== id));
  }, [events, updateLocalStorage]);

  const getEventsByDate = useCallback((date: string) => {
    return events.filter((e) => {
      if (e.date === date) {
        // Check if this day is not overridden
        if (e.recurring_override && e.recurring_override[date]) {
          return false;
        }
        return true;
      }
      if (e.recurring && e.recurringDays) {
        const eventDate = new Date(e.date);
        const checkDate = new Date(date);
        const dayOfWeek = checkDate.getDay();
        if (e.recurringDays.includes(dayOfWeek)) {
          if (eventDate <= checkDate) {
            if (e.recurring_override && e.recurring_override[date]) {
              return false;
            }
            return true;
          }
        }
      }
      return false;
    });
  }, [events]);

  const toggleRecurringOverride = useCallback((eventId: string, date: string) => {
    const updated = events.map((e) => {
      if (e.id === eventId) {
        const overrides = e.recurring_override || {};
        overrides[date] = !overrides[date];
        return { ...e, recurring_override: overrides };
      }
      return e;
    });
    updateLocalStorage(updated);
  }, [events, updateLocalStorage]);

  return (
    <CalendarContext.Provider value={{ events, addEvent, updateEvent, deleteEvent, getEventsByDate, toggleRecurringOverride }}>
      {children}
    </CalendarContext.Provider>
  );
}

// Notes Context Provider
export function NotesProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('notes');
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load notes:', e);
      }
    }
  }, []);

  const updateLocalStorage = useCallback((newNotes: Note[]) => {
    localStorage.setItem('notes', JSON.stringify(newNotes));
    setNotes(newNotes);
  }, []);

  const addNote = useCallback((note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => {
    const newNote: Note = {
      ...note,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    updateLocalStorage([...notes, newNote]);
  }, [notes, updateLocalStorage]);

  const updateNote = useCallback((id: string, updatedNote: Partial<Note>) => {
    const updated = notes.map((n) =>
      n.id === id ? { ...n, ...updatedNote, updatedAt: new Date().toISOString() } : n
    );
    updateLocalStorage(updated);
  }, [notes, updateLocalStorage]);

  const deleteNote = useCallback((id: string) => {
    updateLocalStorage(notes.filter((n) => n.id !== id));
  }, [notes, updateLocalStorage]);

  return (
    <NotesContext.Provider value={{ notes, addNote, updateNote, deleteNote }}>
      {children}
    </NotesContext.Provider>
  );
}

// Files Context Provider
export function FilesProvider({ children }: { children: ReactNode }) {
  const [files, setFiles] = useState<FileEntry[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('files');
    if (saved) {
      try {
        setFiles(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load files:', e);
      }
    }
  }, []);

  const updateLocalStorage = useCallback((newFiles: FileEntry[]) => {
    localStorage.setItem('files', JSON.stringify(newFiles));
    setFiles(newFiles);
  }, []);

  const addFile = useCallback((file: Omit<FileEntry, 'id' | 'createdAt'>) => {
    const newFile: FileEntry = {
      ...file,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    updateLocalStorage([...files, newFile]);
  }, [files, updateLocalStorage]);

  const updateFile = useCallback((id: string, updatedFile: Partial<FileEntry>) => {
    const updated = files.map((f) => (f.id === id ? { ...f, ...updatedFile } : f));
    updateLocalStorage(updated);
  }, [files, updateLocalStorage]);

  const deleteFile = useCallback((id: string) => {
    updateLocalStorage(files.filter((f) => f.id !== id));
  }, [files, updateLocalStorage]);

  const getFilesByParent = useCallback((parentId: string | null) => {
    return files.filter((f) => f.parentId === parentId);
  }, [files]);

  return (
    <FilesContext.Provider value={{ files, addFile, updateFile, deleteFile, getFilesByParent }}>
      {children}
    </FilesContext.Provider>
  );
}

// History Context Provider
export function HistoryProvider({ children }: { children: ReactNode }) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load history:', e);
      }
    }
  }, []);

  const addHistoryEntry = useCallback((action: string, data: any) => {
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      action,
      timestamp: new Date().toISOString(),
      data,
    };
    const updated = [entry, ...history].slice(0, 50); // Keep last 50 entries
    localStorage.setItem('history', JSON.stringify(updated));
    setHistory(updated);
  }, [history]);

  const clearHistory = useCallback(() => {
    localStorage.setItem('history', JSON.stringify([]));
    setHistory([]);
  }, []);

  const undo = useCallback(() => {
    if (history.length > 0) {
      const previous = history[0];
      const updated = history.slice(1);
      localStorage.setItem('history', JSON.stringify(updated));
      setHistory(updated);
    }
  }, [history]);

  return (
    <HistoryContext.Provider value={{ history, addHistoryEntry, clearHistory, undo }}>
      {children}
    </HistoryContext.Provider>
  );
}

// Class Schedule Context Provider
export function ClassScheduleProvider({ children }: { children: ReactNode }) {
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('classSchedules');
    if (saved) {
      try {
        setSchedules(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load class schedules:', e);
      }
    }
  }, []);

  const addSchedule = useCallback((schedule: Omit<ClassSchedule, 'id' | 'createdAt'>) => {
    const newSchedule: ClassSchedule = {
      ...schedule,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    const updated = [...schedules, newSchedule];
    localStorage.setItem('classSchedules', JSON.stringify(updated));
    setSchedules(updated);
  }, [schedules]);

  const updateSchedule = useCallback((id: string, schedule: Partial<ClassSchedule>) => {
    const updated = schedules.map((s) => (s.id === id ? { ...s, ...schedule } : s));
    localStorage.setItem('classSchedules', JSON.stringify(updated));
    setSchedules(updated);
  }, [schedules]);

  const deleteSchedule = useCallback((id: string) => {
    const updated = schedules.filter((s) => s.id !== id);
    localStorage.setItem('classSchedules', JSON.stringify(updated));
    setSchedules(updated);
  }, [schedules]);

  const getSchedulesByDay = useCallback(
    (day: ClassSchedule['day']) => {
      return schedules.filter((s) => s.day === day).sort((a, b) => a.startTime.localeCompare(b.startTime));
    },
    [schedules]
  );

  return (
    <ClassScheduleContext.Provider value={{ schedules, addSchedule, updateSchedule, deleteSchedule, getSchedulesByDay }}>
      {children}
    </ClassScheduleContext.Provider>
  );
}

// Custom Hooks
export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) throw new Error('useTasks must be used within TaskProvider');
  return context;
}

export function useCalendar() {
  const context = useContext(CalendarContext);
  if (!context) throw new Error('useCalendar must be used within CalendarProvider');
  return context;
}

export function useNotes() {
  const context = useContext(NotesContext);
  if (!context) throw new Error('useNotes must be used within NotesProvider');
  return context;
}

export function useFiles() {
  const context = useContext(FilesContext);
  if (!context) throw new Error('useFiles must be used within FilesProvider');
  return context;
}

export function useHistory() {
  const context = useContext(HistoryContext);
  if (!context) throw new Error('useHistory must be used within HistoryProvider');
  return context;
}

export function useClassSchedule() {
  const context = useContext(ClassScheduleContext);
  if (!context) throw new Error('useClassSchedule must be used within ClassScheduleProvider');
  return context;
}
