import { type Subject, type InsertSubject, type Unit, type InsertUnit, type Lesson, type InsertLesson, type Note, type InsertNote, type Task, type InsertTask } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Subjects
  getSubjects(): Promise<Subject[]>;
  createSubject(subject: InsertSubject): Promise<Subject>;
  
  // Units
  getUnitsBySubject(subjectId: string): Promise<Unit[]>;
  createUnit(unit: InsertUnit): Promise<Unit>;
  updateUnit(id: string, unit: Partial<Unit>): Promise<Unit>;
  deleteUnit(id: string): Promise<void>;
  
  // Lessons
  getLessonsByUnit(unitId: string): Promise<Lesson[]>;
  createLesson(lesson: InsertLesson): Promise<Lesson>;
  updateLesson(id: string, lesson: Partial<Lesson>): Promise<Lesson>;
  deleteLesson(id: string): Promise<void>;
  
  // Notes
  getNotes(): Promise<Note[]>;
  createNote(note: InsertNote): Promise<Note>;
  deleteNote(id: string): Promise<void>;
  
  // Tasks
  getTasks(): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, task: Partial<Task>): Promise<Task>;
  deleteTask(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private subjects: Map<string, Subject> = new Map();
  private units: Map<string, Unit> = new Map();
  private lessons: Map<string, Lesson> = new Map();
  private notes: Map<string, Note> = new Map();
  private tasks: Map<string, Task> = new Map();

  constructor() {
    // Initialize with default subjects
    this.initializeDefaultSubjects();
  }

  private initializeDefaultSubjects() {
    const defaultSubjects = [
      { name: 'رياضيات', emoji: '➕', key: 'math' },
      { name: 'فيزياء', emoji: '⚡', key: 'physics' },
      { name: 'كيمياء', emoji: '⚗️', key: 'chemistry' },
      { name: 'علوم', emoji: '🌍', key: 'science' },
      { name: 'تربية إسلامية', emoji: '📖', key: 'islamic' },
      { name: 'اللغة الإنجليزية', emoji: '🇬🇧', key: 'english' }
    ];

    defaultSubjects.forEach(subjectData => {
      const id = randomUUID();
      const subject: Subject = {
        id,
        name: subjectData.name,
        emoji: subjectData.emoji,
        key: subjectData.key,
        unitsCount: 0,
        createdAt: new Date()
      };
      this.subjects.set(id, subject);
    });
  }

  async getSubjects(): Promise<Subject[]> {
    return Array.from(this.subjects.values()).sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createSubject(insertSubject: InsertSubject): Promise<Subject> {
    const id = randomUUID();
    const subject: Subject = {
      ...insertSubject,
      id,
      unitsCount: 0,
      createdAt: new Date()
    };
    this.subjects.set(id, subject);
    return subject;
  }

  async getUnitsBySubject(subjectId: string): Promise<Unit[]> {
    return Array.from(this.units.values())
      .filter(unit => unit.subjectId === subjectId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createUnit(insertUnit: InsertUnit): Promise<Unit> {
    const id = randomUUID();
    const unit: Unit = {
      ...insertUnit,
      id,
      lessonsCount: 0,
      createdAt: new Date()
    };
    this.units.set(id, unit);
    
    // Update subject units count
    const subject = this.subjects.get(insertUnit.subjectId);
    if (subject) {
      subject.unitsCount = (subject.unitsCount || 0) + 1;
    }
    
    return unit;
  }

  async updateUnit(id: string, updates: Partial<Unit>): Promise<Unit> {
    const unit = this.units.get(id);
    if (!unit) throw new Error("Unit not found");
    
    const updatedUnit = { ...unit, ...updates };
    this.units.set(id, updatedUnit);
    return updatedUnit;
  }

  async deleteUnit(id: string): Promise<void> {
    const unit = this.units.get(id);
    if (!unit) throw new Error("Unit not found");
    
    // Delete all lessons in this unit
    const lessonsToDelete = Array.from(this.lessons.values()).filter(lesson => lesson.unitId === id);
    lessonsToDelete.forEach(lesson => this.lessons.delete(lesson.id));
    
    // Update subject units count
    const subject = this.subjects.get(unit.subjectId);
    if (subject) {
      subject.unitsCount = Math.max(0, (subject.unitsCount || 1) - 1);
    }
    
    this.units.delete(id);
  }

  async getLessonsByUnit(unitId: string): Promise<Lesson[]> {
    return Array.from(this.lessons.values())
      .filter(lesson => lesson.unitId === unitId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createLesson(insertLesson: InsertLesson): Promise<Lesson> {
    const id = randomUUID();
    const lesson: Lesson = {
      ...insertLesson,
      id,
      createdAt: new Date()
    };
    this.lessons.set(id, lesson);
    
    // Update unit lessons count
    const unit = this.units.get(insertLesson.unitId);
    if (unit) {
      unit.lessonsCount = (unit.lessonsCount || 0) + 1;
    }
    
    return lesson;
  }

  async updateLesson(id: string, updates: Partial<Lesson>): Promise<Lesson> {
    const lesson = this.lessons.get(id);
    if (!lesson) throw new Error("Lesson not found");
    
    const updatedLesson = { ...lesson, ...updates };
    this.lessons.set(id, updatedLesson);
    return updatedLesson;
  }

  async deleteLesson(id: string): Promise<void> {
    const lesson = this.lessons.get(id);
    if (!lesson) throw new Error("Lesson not found");
    
    // Update unit lessons count
    const unit = this.units.get(lesson.unitId);
    if (unit) {
      unit.lessonsCount = Math.max(0, (unit.lessonsCount || 1) - 1);
    }
    
    this.lessons.delete(id);
  }

  async getNotes(): Promise<Note[]> {
    return Array.from(this.notes.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createNote(insertNote: InsertNote): Promise<Note> {
    const id = randomUUID();
    const note: Note = {
      ...insertNote,
      id,
      createdAt: new Date()
    };
    this.notes.set(id, note);
    return note;
  }

  async deleteNote(id: string): Promise<void> {
    this.notes.delete(id);
  }

  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values()).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = randomUUID();
    const task: Task = {
      ...insertTask,
      id,
      createdAt: new Date()
    };
    this.tasks.set(id, task);
    return task;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task> {
    const task = this.tasks.get(id);
    if (!task) throw new Error("Task not found");
    
    const updatedTask = { ...task, ...updates };
    this.tasks.set(id, updatedTask);
    return updatedTask;
  }

  async deleteTask(id: string): Promise<void> {
    this.tasks.delete(id);
  }
}

export const storage = new MemStorage();
