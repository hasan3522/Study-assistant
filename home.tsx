import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Settings, BookOpen, StickyNote, CheckSquare, BarChart3, Plus, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { dataService } from "@/lib/data-service";
import SubjectCard from "@/components/subject-card";
import UnitCard from "@/components/unit-card";
import LessonCard from "@/components/lesson-card";
import AddUnitModal from "@/components/add-unit-modal";
import AddLessonModal from "@/components/add-lesson-modal";
import AddNoteModal from "@/components/add-note-modal";
import AddTaskModal from "@/components/add-task-modal";
import SettingsModal from "@/components/settings-modal";
import type { Subject, Unit, Lesson, Note, Task } from "@shared/schema";

type TabType = "subjects" | "notes" | "tasks" | "progress" | "about";
type ViewType = "subjects" | "units" | "lessons";

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabType>("subjects");
  const [currentView, setCurrentView] = useState<ViewType>("subjects");
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  
  // Modal states
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [showAddLessonModal, setShowAddLessonModal] = useState(false);
  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [showAddTaskModal, setShowAddTaskModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);

  // Data queries
  const { data: subjects = [] } = useQuery({
    queryKey: ["/api/subjects"],
    queryFn: () => dataService.getSubjects(),
  });

  const { data: units = [] } = useQuery({
    queryKey: ["/api/subjects", selectedSubject?.id, "units"],
    queryFn: () => selectedSubject ? dataService.getUnitsBySubject(selectedSubject.id) : Promise.resolve([]),
    enabled: !!selectedSubject,
  });

  const { data: lessons = [] } = useQuery({
    queryKey: ["/api/units", selectedUnit?.id, "lessons"],
    queryFn: () => selectedUnit ? dataService.getLessonsByUnit(selectedUnit.id) : Promise.resolve([]),
    enabled: !!selectedUnit,
  });

  const { data: notes = [] } = useQuery({
    queryKey: ["/api/notes"],
    queryFn: () => dataService.getNotes(),
    enabled: activeTab === "notes",
  });

  const tasksQuery = useQuery({
    queryKey: ["/api/tasks"],
    queryFn: () => dataService.getTasks(),
    enabled: activeTab === "tasks",
  });
  const tasks = tasksQuery.data || [];

  const handleSubjectClick = (subject: Subject) => {
    setSelectedSubject(subject);
    setCurrentView("units");
  };

  const handleUnitClick = (unit: Unit) => {
    setSelectedUnit(unit);
    setCurrentView("lessons");
  };

  const handleBackToSubjects = () => {
    setSelectedSubject(null);
    setCurrentView("subjects");
  };

  const handleBackToUnits = () => {
    setSelectedUnit(null);
    setCurrentView("units");
  };

  const calculateProgress = () => {
    const totalLessons = subjects.reduce((acc, subject) => {
      return acc + (subject.unitsCount || 0);
    }, 0);
    
    const completedLessons = lessons.filter(lesson => lesson.completed).length;
    return totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
  };

  const calculateMemorizationProgress = () => {
    if (lessons.length === 0) return 0;
    const totalMemorization = lessons.reduce((acc, lesson) => acc + (lesson.memorized || 0), 0);
    return Math.round(totalMemorization / lessons.length);
  };

  const tabs = [
    { id: "subjects", label: "المواد", icon: BookOpen },
    { id: "notes", label: "الملاحظات", icon: StickyNote },
    { id: "tasks", label: "المهام", icon: CheckSquare },
    { id: "progress", label: "التقدم", icon: BarChart3 },
    { id: "about", label: "حول التطبيق", icon: Info },
  ];

  return (
    <div className="max-w-md mx-auto bg-gradient-to-br from-emerald-50 to-green-50 dark:from-emerald-900 dark:to-green-800 min-h-screen relative overflow-hidden">
      {/* Header */}
      <motion.header 
        className="text-center py-6 px-4 bg-gradient-to-br from-emerald-600 via-green-500 to-teal-500 text-white shadow-2xl relative overflow-hidden"
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
      >
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"></div>
        <div className="absolute top-2 left-4 w-3 h-3 bg-white/30 rounded-full animate-pulse"></div>
        <div className="absolute bottom-3 right-6 w-2 h-2 bg-white/40 rounded-full"></div>
        
        <motion.h1 
          className="text-2xl font-bold font-arabic mb-2 relative z-10" 
          data-testid="app-title"
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
        >
          مساعدك الدراسي
        </motion.h1>
        
        <div className="flex justify-between items-center relative z-10">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 15 }}
            whileTap={{ scale: 0.9 }}
          >
            <Button 
              variant="ghost" 
              size="sm" 
              className="p-3 hover:bg-white/20 text-white hover:text-white rounded-full backdrop-blur-sm"
              onClick={() => setShowSettingsModal(true)}
              data-testid="button-settings"
            >
              <Settings className="w-5 h-5" />
            </Button>
          </motion.div>
          
          <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-full px-3 py-1">
            <motion.span 
              className="text-sm opacity-90"
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
            >
              📚
            </motion.span>
            <span className="text-xs opacity-90 font-medium">v1.0</span>
          </div>
        </div>
      </motion.header>

      {/* Navigation Tabs */}
      <nav className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg shadow-lg border-b border-border/50">
        <div className="flex justify-around py-3 px-2">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <motion.div
                key={tab.id}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <Button
                  variant="ghost"
                  className={`nav-tab py-3 px-4 rounded-2xl font-medium text-sm transition-all duration-300 ${
                    isActive 
                      ? "bg-gradient-to-r from-emerald-500 to-green-500 text-white shadow-lg scale-105" 
                      : "hover:bg-gray-100 dark:hover:bg-gray-700 hover:scale-105"
                  }`}
                  onClick={() => setActiveTab(tab.id as TabType)}
                  data-testid={`tab-${tab.id}`}
                >
                  <motion.div
                    animate={isActive ? { rotate: 360 } : { rotate: 0 }}
                    transition={{ duration: 0.5 }}
                  >
                    <Icon className="w-5 h-5 ml-1" />
                  </motion.div>
                  {tab.label}
                </Button>
              </motion.div>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="p-3 pb-20">
        <AnimatePresence mode="wait">
          {activeTab === "subjects" && (
            <motion.div
              key="subjects"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              {currentView === "subjects" && (
                <div className="grid grid-cols-2 gap-3">
                  {subjects.map((subject) => (
                    <SubjectCard
                      key={subject.id}
                      subject={subject}
                      onClick={() => handleSubjectClick(subject)}
                    />
                  ))}
                </div>
              )}

              {currentView === "units" && selectedSubject && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Button 
                      variant="ghost" 
                      onClick={handleBackToSubjects}
                      className="flex items-center text-primary font-medium text-sm"
                      data-testid="button-back-subjects"
                    >
                      <span className="mr-2">←</span>العودة للمواد
                    </Button>
                    <h2 className="font-bold text-lg" data-testid="text-subject-title">
                      {selectedSubject.name} {selectedSubject.emoji}
                    </h2>
                  </div>
                  
                  <Button 
                    className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground p-3 rounded-xl font-medium shadow-md hover:shadow-lg transition-all duration-200"
                    onClick={() => setShowAddUnitModal(true)}
                    data-testid="button-add-unit"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة وحدة جديدة
                  </Button>

                  <div className="space-y-3">
                    {units.map((unit) => (
                      <UnitCard
                        key={unit.id}
                        unit={unit}
                        onClick={() => handleUnitClick(unit)}
                      />
                    ))}
                  </div>
                </div>
              )}

              {currentView === "lessons" && selectedUnit && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Button 
                      variant="ghost" 
                      onClick={handleBackToUnits}
                      className="flex items-center text-primary font-medium text-sm"
                      data-testid="button-back-units"
                    >
                      <span className="mr-2">←</span>العودة للوحدات
                    </Button>
                    <h2 className="font-bold text-lg" data-testid="text-unit-title">
                      {selectedUnit.name}
                    </h2>
                  </div>
                  
                  <Button 
                    className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground p-3 rounded-xl font-medium shadow-md hover:shadow-lg transition-all duration-200"
                    onClick={() => setShowAddLessonModal(true)}
                    data-testid="button-add-lesson"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    إضافة درس جديد
                  </Button>

                  <div className="space-y-3">
                    {lessons.map((lesson) => (
                      <LessonCard
                        key={lesson.id}
                        lesson={lesson}
                      />
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === "notes" && (
            <motion.div
              key="notes"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-4">
                <Button 
                  className="w-full bg-gradient-to-r from-primary to-accent text-primary-foreground p-3 rounded-xl font-medium shadow-md hover:shadow-lg transition-all duration-200"
                  onClick={() => setShowAddNoteModal(true)}
                  data-testid="button-add-note"
                >
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة ملاحظة جديدة
                </Button>
              </div>
              
              <div className="grid grid-cols-1 gap-4">
                {notes.map((note, index) => {
                  const colors = [
                    'bg-gradient-to-br from-yellow-200 to-yellow-300 border-yellow-400 dark:from-yellow-800 dark:to-yellow-900 dark:border-yellow-600',
                    'bg-gradient-to-br from-blue-200 to-blue-300 border-blue-400 dark:from-blue-800 dark:to-blue-900 dark:border-blue-600',
                    'bg-gradient-to-br from-green-200 to-green-300 border-green-400 dark:from-green-800 dark:to-green-900 dark:border-green-600',
                    'bg-gradient-to-br from-pink-200 to-pink-300 border-pink-400 dark:from-pink-800 dark:to-pink-900 dark:border-pink-600'
                  ];
                  const colorClass = colors[index % colors.length];
                  
                  return (
                    <motion.div
                      key={note.id}
                      className={`note-card-3d ${colorClass} p-6 rounded-2xl shadow-2xl border-r-4 relative transform-gpu`}
                      initial={{ opacity: 0, y: 30, rotate: -8, scale: 0.8, rotateY: -20 }}
                      animate={{ opacity: 1, y: 0, rotate: index % 2 === 0 ? -3 : 2, scale: 1, rotateY: 0 }}
                      transition={{ delay: index * 0.15, type: "spring", stiffness: 100, damping: 12 }}
                      whileHover={{ 
                        rotate: 0, 
                        scale: 1.05, 
                        z: 20,
                        rotateY: 5,
                        rotateX: 2,
                        transition: { type: "spring", stiffness: 300, damping: 20 }
                      }}
                      data-testid={`note-card-${note.id}`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold text-sm">{note.title}</h4>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-500 hover:text-red-700 h-auto p-1"
                          onClick={() => dataService.deleteNote(note.id)}
                          data-testid={`button-delete-note-${note.id}`}
                        >
                          🗑️
                        </Button>
                      </div>
                      <p className="text-xs text-gray-700 dark:text-gray-300">{note.content}</p>
                      <p className="text-xs text-muted-foreground mt-2">
                        {note.createdAt ? new Date(note.createdAt).toLocaleDateString('ar-SA') : ''}
                      </p>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          )}

          {activeTab === "tasks" && (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="mb-4">
                <Button 
                  className="w-full bg-gradient-to-r from-emerald-500 to-green-500 text-white p-3 rounded-xl font-medium shadow-md hover:shadow-lg transition-all duration-200"
                  onClick={() => setShowAddTaskModal(true)}
                  data-testid="button-add-task"
                >
                  <Plus className="w-4 h-4 ml-2" />
                  إضافة مهمة جديدة
                </Button>
              </div>
              
              <div className="space-y-4">
                {tasks.map((task, index) => (
                  <motion.div
                    key={task.id}
                    className={`modern-card p-5 rounded-2xl shadow-xl border border-border transition-all duration-300 ${task.completed ? 'task-completion opacity-75' : ''}`}
                    initial={{ opacity: 0, x: -20, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ delay: index * 0.1, type: "spring", stiffness: 120 }}
                    whileHover={{ scale: 1.02, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}
                    data-testid={`task-card-${task.id}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <motion.input 
                          type="checkbox" 
                          checked={task.completed || false}
                          onChange={async (e) => {
                            await dataService.updateTask(task.id, { completed: e.target.checked });
                            await tasksQuery.refetch();
                            if (e.target.checked) {
                              // Trigger confetti-like effect
                              const element = e.target.closest('.modern-card');
                              if (element) {
                                element.classList.add('task-completion');
                                setTimeout(() => element.classList.remove('task-completion'), 600);
                              }
                            }
                          }}
                          className="ml-3 w-6 h-6 text-primary rounded-lg focus:ring-primary transition-all duration-200"
                          whileTap={{ scale: 1.2 }}
                          data-testid={`checkbox-task-${task.id}`}
                        />
                        <span className={`text-base font-medium transition-all duration-300 ${task.completed ? 'line-through text-muted-foreground' : 'text-foreground'}`}>
                          {task.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={`px-3 py-1 rounded-full text-xs font-medium ${
                          task.priority === 'عالية' ? 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300' :
                          task.priority === 'متوسطة' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300' :
                          'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                        }`}>
                          {task.priority}
                        </div>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-500 hover:text-red-700 h-auto p-2 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20"
                          onClick={async () => {
                            await dataService.deleteTask(task.id);
                            await tasksQuery.refetch();
                          }}
                          data-testid={`button-delete-task-${task.id}`}
                        >
                          🗑️
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      {task.createdAt ? new Date(task.createdAt).toLocaleDateString('ar-SA') : ''}
                    </p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === "progress" && (
            <motion.div
              key="progress"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="space-y-5">
                <motion.div 
                  className="bg-gradient-to-r from-emerald-500 via-green-500 to-teal-500 p-6 rounded-3xl text-white shadow-2xl relative overflow-hidden"
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 120 }}
                  whileHover={{ scale: 1.02 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-r from-white/10 to-transparent"></div>
                  <div className="flex items-center justify-between relative z-10">
                    <div>
                      <motion.h3 
                        className="font-bold text-2xl mb-1" 
                        data-testid="text-overall-progress"
                        initial={{ scale: 0.5 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                      >
                        {calculateProgress()}%
                      </motion.h3>
                      <p className="text-sm opacity-90 font-medium">نسبة الإنجاز العامة</p>
                    </div>
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                    >
                      <BarChart3 className="w-10 h-10 opacity-90" />
                    </motion.div>
                  </div>
                </motion.div>

                <div className="grid grid-cols-2 gap-4">
                  <motion.div 
                    className="modern-card p-5 rounded-2xl shadow-xl text-center border border-border bg-gradient-to-br from-emerald-50 to-emerald-100 dark:from-emerald-900/20 dark:to-emerald-800/20"
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 150 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                  >
                    <motion.div 
                      className="text-emerald-600 dark:text-emerald-400 text-2xl font-bold mb-1" 
                      data-testid="text-completed-lessons"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.4, type: "spring", stiffness: 200 }}
                    >
                      {lessons.filter(l => l.completed).length}
                    </motion.div>
                    <p className="text-sm font-medium text-emerald-700 dark:text-emerald-300">دروس مكتملة</p>
                  </motion.div>
                  <motion.div 
                    className="modern-card p-5 rounded-2xl shadow-xl text-center border border-border bg-gradient-to-br from-violet-50 to-violet-100 dark:from-violet-900/20 dark:to-violet-800/20"
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 150 }}
                    whileHover={{ scale: 1.05, y: -5 }}
                  >
                    <motion.div 
                      className="text-violet-600 dark:text-violet-400 text-2xl font-bold mb-1" 
                      data-testid="text-memorization-progress"
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.5, type: "spring", stiffness: 200 }}
                    >
                      {calculateMemorizationProgress()}%
                    </motion.div>
                    <p className="text-sm font-medium text-violet-700 dark:text-violet-300">نسبة الحفظ</p>
                  </motion.div>
                </div>

                <motion.div 
                  className="modern-card p-6 rounded-3xl shadow-xl border border-border"
                  initial={{ y: 30, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.4, type: "spring", stiffness: 120 }}
                  whileHover={{ y: -2 }}
                >
                  <h3 className="font-bold mb-4 text-base text-center">التقدم حسب المادة</h3>
                  <div className="space-y-4">
                    {subjects.map((subject, index) => (
                      <motion.div 
                        key={subject.id} 
                        className="flex justify-between items-center p-3 rounded-xl bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-700"
                        initial={{ x: -20, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        transition={{ delay: 0.6 + index * 0.1 }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <div className="flex items-center">
                          <span className="text-lg ml-2">{subject.emoji}</span>
                          <span className="text-sm font-medium">{subject.name}</span>
                        </div>
                        <div className="flex items-center">
                          <div className="w-24 bg-gray-200 dark:bg-gray-600 rounded-full h-3 ml-3 overflow-hidden">
                            <motion.div 
                              className="bg-gradient-to-r from-emerald-500 to-green-500 h-3 rounded-full"
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, (subject.unitsCount || 0) * 20)}%` }}
                              transition={{ delay: 0.7 + index * 0.1, duration: 0.8, ease: "easeOut" }}
                            />
                          </div>
                          <span className="text-xs font-bold text-primary min-w-[35px] text-center">
                            {Math.min(100, (subject.unitsCount || 0) * 20)}%
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {activeTab === "about" && (
            <motion.div
              key="about"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <div className="space-y-6 p-4">
                <motion.div 
                  className="modern-card p-8 rounded-3xl shadow-2xl border border-border bg-gradient-to-br from-emerald-50 to-green-100 dark:from-emerald-900/20 dark:to-green-800/20"
                  initial={{ scale: 0.9, opacity: 0, y: 20 }}
                  animate={{ scale: 1, opacity: 1, y: 0 }}
                  transition={{ delay: 0.1, type: "spring", stiffness: 120 }}
                >
                  <div className="text-center mb-6">
                    <motion.h2 
                      className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-2"
                      initial={{ scale: 0.5 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                    >
                      📚 مساعدك الدراسي 📚
                    </motion.h2>
                    <p className="text-sm text-emerald-600 dark:text-emerald-500 font-medium">
                      تطبيقك الشامل لإدارة الدراسة والتعلم
                    </p>
                  </div>

                  <div className="space-y-5">
                    <motion.div 
                      className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md"
                      initial={{ x: -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.3 }}
                    >
                      <h3 className="font-bold text-lg mb-3 text-emerald-700 dark:text-emerald-400">🎯 ما يمكنك فعله:</h3>
                      <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <p>📖 تنظيم مواد دراستك في أقسام وموضوعات</p>
                        <p>📝 إضافة وحدات ودروس لكل مادة</p>
                        <p>🧠 تتبع نسبة الحفظ لكل درس</p>
                        <p>📋 كتابة الملاحظات وتنظيمها</p>
                        <p>✅ إدارة المهام والواجبات</p>
                        <p>📊 مراقبة تقدمك الدراسي</p>
                      </div>
                    </motion.div>

                    <motion.div 
                      className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md"
                      initial={{ x: 20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.4 }}
                    >
                      <h3 className="font-bold text-lg mb-3 text-emerald-700 dark:text-emerald-400">📱 كيفية الاستخدام:</h3>
                      <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <p>1️⃣ اختر المادة التي تريد دراستها</p>
                        <p>2️⃣ أضف الوحدات والدروس</p>
                        <p>3️⃣ تتبع نسبة حفظك للدروس</p>
                        <p>4️⃣ اكتب ملاحظاتك ومهامك</p>
                        <p>5️⃣ راقب تقدمك من قسم التقدم</p>
                      </div>
                    </motion.div>

                    <motion.div 
                      className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-md"
                      initial={{ y: 20, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.5 }}
                    >
                      <h3 className="font-bold text-lg mb-3 text-emerald-700 dark:text-emerald-400">⚡ مميزات التطبيق:</h3>
                      <div className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                        <p>🌙 دعم الوضع الليلي والنهاري</p>
                        <p>🎨 تصميم حديث وجذاب</p>
                        <p>📱 متوافق مع الأجهزة المحمولة</p>
                        <p>🔄 حفظ تلقائي للبيانات</p>
                        <p>📈 إحصائيات مفصلة عن التقدم</p>
                        <p>🎯 واجهة بسيطة وسهلة الاستخدام</p>
                      </div>
                    </motion.div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer Credit */}
      <motion.footer 
        className="absolute bottom-0 left-0 right-0 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border-t border-border/50 p-4 text-center backdrop-blur-sm"
        initial={{ y: 50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        <motion.p 
          className="text-sm font-medium bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent" 
          data-testid="text-credit"
          animate={{ opacity: [0.7, 1, 0.7] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          تم تطويره بواسطة: حسن المحمد
        </motion.p>
      </motion.footer>

      {/* Modals */}
      <AddUnitModal 
        isOpen={showAddUnitModal} 
        onClose={() => setShowAddUnitModal(false)}
        subjectId={selectedSubject?.id || ""}
      />
      
      <AddLessonModal 
        isOpen={showAddLessonModal} 
        onClose={() => setShowAddLessonModal(false)}
        unitId={selectedUnit?.id || ""}
      />
      
      <AddNoteModal 
        isOpen={showAddNoteModal} 
        onClose={() => setShowAddNoteModal(false)}
      />
      
      <AddTaskModal 
        isOpen={showAddTaskModal} 
        onClose={() => setShowAddTaskModal(false)}
      />
      
      <SettingsModal 
        isOpen={showSettingsModal} 
        onClose={() => setShowSettingsModal(false)}
      />
    </div>
  );
}
