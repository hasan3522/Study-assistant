import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { dataService } from "@/lib/data-service";
import { useToast } from "@/hooks/use-toast";

interface AddTaskModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddTaskModal({ isOpen, onClose }: AddTaskModalProps) {
  const [taskName, setTaskName] = useState("");
  const [taskPriority, setTaskPriority] = useState("متوسطة");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createTaskMutation = useMutation({
    mutationFn: ({ name, priority }: { name: string; priority: string }) => 
      dataService.createTask({ name, priority, completed: false }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({ title: "تم إضافة المهمة بنجاح" });
      setTaskName("");
      setTaskPriority("متوسطة");
      onClose();
    },
    onError: () => {
      toast({ title: "فشل في إضافة المهمة", variant: "destructive" });
    }
  });

  const handleSave = () => {
    if (taskName.trim()) {
      createTaskMutation.mutate({ 
        name: taskName.trim(), 
        priority: taskPriority 
      });
    }
  };

  const handleClose = () => {
    setTaskName("");
    setTaskPriority("متوسطة");
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          data-testid="modal-add-task"
        >
          <motion.div
            className="bg-card rounded-2xl p-6 w-full max-w-sm"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <h3 className="font-bold text-lg mb-4 text-center">إضافة مهمة جديدة</h3>
            
            <Input
              type="text"
              placeholder="اسم المهمة"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              className="w-full mb-3"
              data-testid="input-task-name"
            />
            
            <Select value={taskPriority} onValueChange={setTaskPriority}>
              <SelectTrigger className="w-full mb-4" data-testid="select-task-priority">
                <SelectValue placeholder="اختر الأولوية" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="عالية">أولوية عالية</SelectItem>
                <SelectItem value="متوسطة">أولوية متوسطة</SelectItem>
                <SelectItem value="منخفضة">أولوية منخفضة</SelectItem>
              </SelectContent>
            </Select>
            
            <div className="flex gap-3">
              <Button 
                onClick={handleSave}
                disabled={!taskName.trim() || createTaskMutation.isPending}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-save-task"
              >
                {createTaskMutation.isPending ? "..." : "حفظ"}
              </Button>
              <Button 
                variant="secondary"
                onClick={handleClose}
                className="flex-1"
                data-testid="button-cancel-task"
              >
                إلغاء
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
