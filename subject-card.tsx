import { motion } from "framer-motion";
import type { Subject } from "@shared/schema";

interface SubjectCardProps {
  subject: Subject;
  onClick: () => void;
}

const getSubjectGradient = (key: string) => {
  const gradients: Record<string, string> = {
    math: "gradient-math",
    physics: "gradient-physics", 
    chemistry: "gradient-chemistry",
    science: "gradient-science",
    islamic: "gradient-islamic",
    english: "gradient-english"
  };
  return gradients[key] || "gradient-math";
};

const getSubjectPattern = (key: string) => {
  const patterns: Record<string, string> = {
    math: "math-pattern",
    physics: "physics-pattern",
    chemistry: "chemistry-pattern",
    science: "science-pattern",
    islamic: "islamic-pattern",
    english: "english-pattern"
  };
  return patterns[key] || "";
};

export default function SubjectCard({ subject, onClick }: SubjectCardProps) {
  return (
    <motion.div
      className={`subject-card ripple-effect ${getSubjectGradient(subject.key)} rounded-3xl p-6 shadow-2xl transform hover:scale-105 transition-all duration-300 relative overflow-hidden cursor-pointer`}
      onClick={onClick}
      whileHover={{ scale: 1.08, rotateY: 5 }}
      whileTap={{ scale: 0.95 }}
      initial={{ opacity: 0, y: 20, rotateY: -10 }}
      animate={{ opacity: 1, y: 0, rotateY: 0 }}
      transition={{ duration: 0.5, type: "spring", stiffness: 100 }}
      data-testid={`subject-card-${subject.key}`}
    >
      <div className={`subject-pattern ${getSubjectPattern(subject.key)}`}></div>
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent pointer-events-none"></div>
      <div className="relative z-10">
        <div className="text-white text-3xl mb-2 floating-animation">{subject.emoji}</div>
        <h3 className="text-white font-bold text-base mb-2 drop-shadow-lg" data-testid={`text-subject-name-${subject.key}`}>
          {subject.name}
        </h3>
        <div className="bg-white/20 backdrop-blur-sm rounded-full px-3 py-1 inline-block">
          <p className="text-white text-xs font-medium" data-testid={`text-units-count-${subject.key}`}>
            {subject.unitsCount || 0} وحدات
          </p>
        </div>
      </div>
      <div className="absolute top-2 left-2 w-3 h-3 bg-white/30 rounded-full animate-pulse"></div>
      <div className="absolute bottom-3 right-3 w-2 h-2 bg-white/40 rounded-full"></div>
    </motion.div>
  );
}
