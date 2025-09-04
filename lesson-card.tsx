import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Slider } from "@/components/ui/slider";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { dataService } from "@/lib/data-service";
import { useToast } from "@/hooks/use-toast";
import type { Lesson } from "@shared/schema";

interface LessonCardProps {
  lesson: Lesson;
}

export default function LessonCard({ lesson }: LessonCardProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [editName, setEditName] = useState(lesson.name);
  const [memorizationValue, setMemorizationValue] = useState([lesson.memorized]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    setMemorizationValue([lesson.memorized]);
  }, [lesson.memorized]);

  const updateLessonMutation = useMutation({
    mutationFn: (updates: Partial<Lesson>) => dataService.updateLesson(lesson.id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/units", lesson.unitId, "lessons"] });
    },
    onError: () => {
      toast({ title: "فشل في تحديث الدرس", variant: "destructive" });
    }
  });

  const deleteLessonMutation = useMutation({
    mutationFn: () => dataService.deleteLesson(lesson.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/units", lesson.unitId, "lessons"] });
      toast({ title: "تم حذف الدرس بنجاح" });
    },
    onError: () => {
      toast({ title: "فشل في حذف الدرس", variant: "destructive" });
    }
  });

  const handleNameUpdate = () => {
    if (editName.trim() && editName !== lesson.name) {
      updateLessonMutation.mutate({ name: editName.trim() });
    }
    setIsEditingName(false);
  };

  const handleStatusChange = (field: 'completed' | 'reviewed', value: boolean) => {
    updateLessonMutation.mutate({ [field]: value });
    
    if (field === 'completed' && value) {
      // Show completion animation
      toast({ title: "🎉 أحسنت! تم إنجاز الدرس" });
    }
  };

  const handleMemorizationChange = (value: number[]) => {
    setMemorizationValue(value);
    updateLessonMutation.mutate({ memorized: value[0] });
  };

  const handleDelete = () => {
    if (confirm('هل تريد حذف هذا الدرس؟')) {
      deleteLessonMutation.mutate();
    }
  };

  const getMemorizationColor = (value: number) => {
    if (value >= 80) return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300';
    if (value >= 60) return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300';
    return 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300';
  };

  return (
    <motion.div
      className="modern-card p-6 rounded-2xl shadow-xl border border-border bg-gradient-to-br from-white to-blue-50 dark:from-gray-800 dark:to-blue-900/20"
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.02, y: -3, boxShadow: "0 20px 40px rgba(0,0,0,0.1)" }}
      transition={{ type: "spring", stiffness: 150 }}
      data-testid={`lesson-card-${lesson.id}`}
    >
      <div className="flex justify-between items-start mb-3">
        {isEditingName ? (
          <input
            type="text"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            onBlur={handleNameUpdate}
            onKeyDown={(e) => e.key === 'Enter' && handleNameUpdate()}
            className="flex-1 text-sm font-semibold bg-transparent border-b border-primary focus:outline-none"
            autoFocus
            data-testid={`input-lesson-name-${lesson.id}`}
          />
        ) : (
          <h4 
            className="font-semibold text-sm flex-1 cursor-text"
            onClick={() => setIsEditingName(true)}
            data-testid={`text-lesson-name-${lesson.id}`}
          >
            {lesson.name}
          </h4>
        )}
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-red-500 hover:text-red-700 h-auto p-1 mr-2"
          onClick={handleDelete}
          disabled={deleteLessonMutation.isPending}
          data-testid={`button-delete-lesson-${lesson.id}`}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
      
      <div className="grid grid-cols-2 gap-3 mb-4">
        <motion.label 
          className="flex items-center cursor-pointer p-2 rounded-lg bg-green-50 dark:bg-green-900/20 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Checkbox 
            checked={lesson.completed}
            onCheckedChange={(checked) => handleStatusChange('completed', checked as boolean)}
            className="ml-2"
            data-testid={`checkbox-completed-${lesson.id}`}
          />
          <span className="text-xs font-medium text-green-700 dark:text-green-300">أنهيت الدرس</span>
        </motion.label>
        
        <motion.label 
          className="flex items-center cursor-pointer p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <Checkbox 
            checked={lesson.reviewed}
            onCheckedChange={(checked) => handleStatusChange('reviewed', checked as boolean)}
            className="ml-2"
            data-testid={`checkbox-reviewed-${lesson.id}`}
          />
          <span className="text-xs font-medium text-blue-700 dark:text-blue-300">راجعته</span>
        </motion.label>
      </div>

      <div className="mb-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-semibold text-purple-600 dark:text-purple-400">نسبة الحفظ</span>
          <motion.span 
            className="text-sm font-bold text-purple-600 dark:text-purple-400 bg-purple-100 dark:bg-purple-900/30 px-2 py-1 rounded-full" 
            data-testid={`text-memorization-${lesson.id}`}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 0.3 }}
          >
            {memorizationValue[0]}%
          </motion.span>
        </div>
        
        <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-xl">
          <Slider
            value={memorizationValue}
            onValueChange={handleMemorizationChange}
            max={100}
            step={5}
            className="w-full"
            data-testid={`slider-memorization-${lesson.id}`}
          />
        </div>
      </div>

      <div className="flex items-center justify-center mt-4">
        <motion.div 
          className={`w-12 h-12 rounded-full flex items-center justify-center text-sm font-bold shadow-lg ${getMemorizationColor(memorizationValue[0])}`}
          animate={{ 
            scale: [1, 1.15, 1],
            rotate: [0, 10, -10, 0]
          }}
          transition={{ 
            duration: 0.6,
            type: "spring",
            stiffness: 200
          }}
          whileHover={{ scale: 1.2, y: -2 }}
          data-testid={`progress-circle-${lesson.id}`}
        >
          <div className="flex flex-col items-center">
            <span className="text-xs leading-none">{memorizationValue[0]}%</span>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
