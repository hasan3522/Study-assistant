import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { dataService } from "@/lib/data-service";
import { useToast } from "@/hooks/use-toast";

interface AddLessonModalProps {
  isOpen: boolean;
  onClose: () => void;
  unitId: string;
}

export default function AddLessonModal({ isOpen, onClose, unitId }: AddLessonModalProps) {
  const [lessonName, setLessonName] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createLessonMutation = useMutation({
    mutationFn: (name: string) => dataService.createLesson({
      name,
      unitId,
      completed: false,
      memorized: 0,
      reviewed: false
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/units", unitId, "lessons"] });
      toast({ title: "تم إضافة الدرس بنجاح" });
      setLessonName("");
      onClose();
    },
    onError: () => {
      toast({ title: "فشل في إضافة الدرس", variant: "destructive" });
    }
  });

  const handleSave = () => {
    if (lessonName.trim()) {
      createLessonMutation.mutate(lessonName.trim());
    }
  };

  const handleClose = () => {
    setLessonName("");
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
          data-testid="modal-add-lesson"
        >
          <motion.div
            className="bg-card rounded-2xl p-6 w-full max-w-sm"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <h3 className="font-bold text-lg mb-4 text-center">إضافة درس جديد</h3>
            
            <Input
              type="text"
              placeholder="اسم الدرس"
              value={lessonName}
              onChange={(e) => setLessonName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="w-full mb-4"
              autoFocus
              data-testid="input-lesson-name"
            />
            
            <div className="flex gap-3">
              <Button 
                onClick={handleSave}
                disabled={!lessonName.trim() || createLessonMutation.isPending}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-save-lesson"
              >
                {createLessonMutation.isPending ? "..." : "حفظ"}
              </Button>
              <Button 
                variant="secondary"
                onClick={handleClose}
                className="flex-1"
                data-testid="button-cancel-lesson"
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
