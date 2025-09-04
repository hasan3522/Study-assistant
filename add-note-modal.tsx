import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { dataService } from "@/lib/data-service";
import { useToast } from "@/hooks/use-toast";

interface AddNoteModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AddNoteModal({ isOpen, onClose }: AddNoteModalProps) {
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const createNoteMutation = useMutation({
    mutationFn: ({ title, content }: { title: string; content: string }) => 
      dataService.createNote({ title, content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notes"] });
      toast({ title: "تم إضافة الملاحظة بنجاح" });
      setNoteTitle("");
      setNoteContent("");
      onClose();
    },
    onError: () => {
      toast({ title: "فشل في إضافة الملاحظة", variant: "destructive" });
    }
  });

  const handleSave = () => {
    if (noteTitle.trim() && noteContent.trim()) {
      createNoteMutation.mutate({ 
        title: noteTitle.trim(), 
        content: noteContent.trim() 
      });
    }
  };

  const handleClose = () => {
    setNoteTitle("");
    setNoteContent("");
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
          data-testid="modal-add-note"
        >
          <motion.div
            className="bg-card rounded-2xl p-6 w-full max-w-sm"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            <h3 className="font-bold text-lg mb-4 text-center">إضافة ملاحظة جديدة</h3>
            
            <Input
              type="text"
              placeholder="عنوان الملاحظة"
              value={noteTitle}
              onChange={(e) => setNoteTitle(e.target.value)}
              className="w-full mb-3"
              data-testid="input-note-title"
            />
            
            <Textarea
              placeholder="محتوى الملاحظة"
              value={noteContent}
              onChange={(e) => setNoteContent(e.target.value)}
              rows={3}
              className="w-full mb-4 resize-none"
              data-testid="textarea-note-content"
            />
            
            <div className="flex gap-3">
              <Button 
                onClick={handleSave}
                disabled={!noteTitle.trim() || !noteContent.trim() || createNoteMutation.isPending}
                className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-save-note"
              >
                {createNoteMutation.isPending ? "..." : "حفظ"}
              </Button>
              <Button 
                variant="secondary"
                onClick={handleClose}
                className="flex-1"
                data-testid="button-cancel-note"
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
