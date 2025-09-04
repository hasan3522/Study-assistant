import { useState } from "react";
import { motion } from "framer-motion";
import { Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { dataService } from "@/lib/data-service";
import { useToast } from "@/hooks/use-toast";
import type { Unit } from "@shared/schema";

interface UnitCardProps {
  unit: Unit;
  onClick: () => void;
}

export default function UnitCard({ unit, onClick }: UnitCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(unit.name);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateUnitMutation = useMutation({
    mutationFn: (updates: { name: string }) => dataService.updateUnit(unit.id, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({ title: "تم تحديث الوحدة بنجاح" });
      setIsEditing(false);
    },
    onError: () => {
      toast({ title: "فشل في تحديث الوحدة", variant: "destructive" });
    }
  });

  const deleteUnitMutation = useMutation({
    mutationFn: () => dataService.deleteUnit(unit.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({ title: "تم حذف الوحدة بنجاح" });
    },
    onError: () => {
      toast({ title: "فشل في حذف الوحدة", variant: "destructive" });
    }
  });

  const handleSaveEdit = () => {
    if (editName.trim() && editName !== unit.name) {
      updateUnitMutation.mutate({ name: editName.trim() });
    } else {
      setIsEditing(false);
      setEditName(unit.name);
    }
  };

  const handleDelete = () => {
    if (confirm('هل تريد حذف هذه الوحدة وجميع دروسها؟')) {
      deleteUnitMutation.mutate();
    }
  };

  const calculateProgress = () => {
    // This would be calculated based on completed lessons
    return Math.min(100, (unit.lessonsCount || 0) * 25);
  };

  return (
    <motion.div
      className="modern-card p-6 rounded-2xl shadow-xl border border-border hover:shadow-2xl transition-all duration-300 bg-gradient-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900"
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      whileHover={{ scale: 1.03, y: -5, boxShadow: "0 25px 50px rgba(0,0,0,0.15)" }}
      transition={{ type: "spring", stiffness: 120 }}
      data-testid={`unit-card-${unit.id}`}
    >
      <div className="flex justify-between items-center">
        <div className="flex-1">
          {isEditing ? (
            <div className="flex gap-2">
              <Input 
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit()}
                className="text-sm h-8"
                autoFocus
                data-testid={`input-edit-unit-${unit.id}`}
              />
              <Button 
                size="sm" 
                onClick={handleSaveEdit}
                disabled={updateUnitMutation.isPending}
                data-testid={`button-save-unit-${unit.id}`}
              >
                ✓
              </Button>
            </div>
          ) : (
            <div 
              className="cursor-pointer"
              onClick={(e) => {
                if (!e.target.closest('.edit-button') && !e.target.closest('.delete-button')) {
                  onClick();
                }
              }}
            >
              <h4 className="font-semibold text-sm mb-1" data-testid={`text-unit-name-${unit.id}`}>
                {unit.name}
              </h4>
              <p className="text-xs text-muted-foreground" data-testid={`text-lessons-count-${unit.id}`}>
                {unit.lessonsCount || 0} دروس
              </p>
            </div>
          )}
        </div>
        
        {!isEditing && (
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="edit-button text-primary hover:text-primary/80 h-auto p-1"
              onClick={(e) => {
                e.stopPropagation();
                setIsEditing(true);
              }}
              data-testid={`button-edit-unit-${unit.id}`}
            >
              <Edit className="w-4 h-4" />
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="delete-button text-red-500 hover:text-red-700 h-auto p-1"
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              disabled={deleteUnitMutation.isPending}
              data-testid={`button-delete-unit-${unit.id}`}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
      
      <div className="mt-4">
        <div className="flex justify-between items-center mb-2">
          <span className="text-xs font-medium text-muted-foreground">التقدم</span>
          <span className="text-xs font-bold text-primary">{calculateProgress()}%</span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
          <motion.div 
            className="bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-500 h-3 rounded-full relative"
            initial={{ width: 0 }}
            animate={{ width: `${calculateProgress()}%` }}
            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
          >
            <div className="absolute inset-0 bg-gradient-to-r from-white/30 to-transparent"></div>
          </motion.div>
        </div>
        <p className="text-xs text-center text-muted-foreground mt-2 font-medium" data-testid={`text-unit-progress-${unit.id}`}>
          {calculateProgress()}% مكتمل
        </p>
      </div>
    </motion.div>
  );
}
