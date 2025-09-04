import { apiRequest } from "./queryClient";
import type { Subject, Unit, Lesson, Note, Task, InsertUnit, InsertLesson, InsertNote, InsertTask } from "@shared/schema";

export const dataService = {
  // Subjects
  getSubjects: async (): Promise<Subject[]> => {
    const response = await apiRequest("GET", "/api/subjects");
    return response.json();
  },

  // Units
  getUnitsBySubject: async (subjectId: string): Promise<Unit[]> => {
    const response = await apiRequest("GET", `/api/subjects/${subjectId}/units`);
    return response.json();
  },

  createUnit: async (unit: InsertUnit): Promise<Unit> => {
    const response = await apiRequest("POST", "/api/units", unit);
    return response.json();
  },

  updateUnit: async (id: string, updates: Partial<Unit>): Promise<Unit> => {
    const response = await apiRequest("PUT", `/api/units/${id}`, updates);
    return response.json();
  },

  deleteUnit: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/units/${id}`);
  },

  // Lessons
  getLessonsByUnit: async (unitId: string): Promise<Lesson[]> => {
    const response = await apiRequest("GET", `/api/units/${unitId}/lessons`);
    return response.json();
  },

  createLesson: async (lesson: InsertLesson): Promise<Lesson> => {
    const response = await apiRequest("POST", "/api/lessons", lesson);
    return response.json();
  },

  updateLesson: async (id: string, updates: Partial<Lesson>): Promise<Lesson> => {
    const response = await apiRequest("PUT", `/api/lessons/${id}`, updates);
    return response.json();
  },

  deleteLesson: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/lessons/${id}`);
  },

  // Notes
  getNotes: async (): Promise<Note[]> => {
    const response = await apiRequest("GET", "/api/notes");
    return response.json();
  },

  createNote: async (note: InsertNote): Promise<Note> => {
    const response = await apiRequest("POST", "/api/notes", note);
    return response.json();
  },

  deleteNote: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/notes/${id}`);
  },

  // Tasks
  getTasks: async (): Promise<Task[]> => {
    const response = await apiRequest("GET", "/api/tasks");
    return response.json();
  },

  createTask: async (task: InsertTask): Promise<Task> => {
    const response = await apiRequest("POST", "/api/tasks", task);
    return response.json();
  },

  updateTask: async (id: string, updates: Partial<Task>): Promise<Task> => {
    const response = await apiRequest("PUT", `/api/tasks/${id}`, updates);
    return response.json();
  },

  deleteTask: async (id: string): Promise<void> => {
    await apiRequest("DELETE", `/api/tasks/${id}`);
  },
};
