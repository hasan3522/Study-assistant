import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { dataService } from "@/lib/data-service";
import { useToast } from "@/hooks/use-toast";

interface AddUnitModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjectId: string;
}

export default function AddUnitModal({ isOpen, onClose, subjectId }: AddUnitModalProps) {
  const [unitName, setUnitName] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createUnitMutation = useMutation({
    mutationFn: (name: string) => dataService.createUnit({
      name,
      subjectId,
      lessonsCount: 0
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subjects"] });
      toast({ title: "تم إضافة الوحدة بنجاح" });
      setUnitName("");
      onClose();
    },
    onError: () => {
      toast({ title: "فشل في إضافة الوحدة", variant: "destructive" });
    }
  });

  const handleSave = () => {
    if (unitName.trim()) {
      createUnitMutation.mutate(unitName.trim());
    }
  };

  const handleClose = () => {
    setUnitName("");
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
          data-testid="modal-add-unit"
        >
          <motion.div
            className="bg-card rounded-2xl p-6 w-full max-w-sm"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <h3 className="font-bold text-lg mb-4 text-center">إضافة وحدة جديدة</h3>
            
            <Input
              type="text"
              placeholder="اسم الوحدة"
              value={unitName}
              onChange={(e) => setUnitName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              className="w-full mb-4"
              autoFocus
              data-testid="input-unit-name"
            />
            
            <div className="flex gap-3">
              <Button 
                onClick={handleSave}
                disabled={!unitName.trim() || createUnitMutation.isPending}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-save-unit"
              >
                {createUnitMutation.isPending ? "..." : "حفظ"}
              </Button>
              <Button 
                variant="secondary"
                onClick={handleClose}
                className="flex-1"
                data-testid="button-cancel-unit"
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
