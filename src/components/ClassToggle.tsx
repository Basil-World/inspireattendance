import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAttendance, ClassType } from '@/contexts/AttendanceContext';
import { GraduationCap, Users } from 'lucide-react';

const ClassToggle: React.FC = () => {
  const { currentClass, setCurrentClass, students, isLoading } = useAttendance();

  const handleClassChange = (classType: ClassType) => {
    if (classType !== currentClass) {
      setCurrentClass(classType);
    }
  };

  const getClassDisplayName = (classType: ClassType) => {
    return classType === 'plus-one' ? 'Plus One' : 'Plus Two';
  };

  const getClassIcon = (classType: ClassType) => {
    return classType === 'plus-one' ? <GraduationCap className="h-4 w-4" /> : <Users className="h-4 w-4" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-1 bg-slate-800/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-1 shadow-lg w-full sm:w-auto"
    >
      {(['plus-one', 'plus-two'] as ClassType[]).map((classType) => (
        <Button
          key={classType}
          variant={currentClass === classType ? 'default' : 'ghost'}
          size="sm"
          onClick={() => handleClassChange(classType)}
          disabled={isLoading}
          className={`relative transition-all duration-200 text-xs flex-1 sm:flex-none h-8 sm:h-9 ${
            currentClass === classType
              ? 'bg-blue-500 text-white shadow-lg hover:bg-blue-600'
              : 'hover:bg-slate-700 text-slate-300 hover:text-slate-100'
          }`}
        >
          <motion.div
            className="flex items-center justify-center gap-1 sm:gap-2 w-full"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <span className="hidden sm:inline">{getClassIcon(classType)}</span>
            <span className="font-medium truncate">
              {classType === 'plus-one' ? 'Plus One' : 'Plus Two'}
            </span>
            {currentClass === classType && !isLoading && (
              <Badge variant="secondary" className="ml-1 text-xs bg-blue-500/20 text-blue-300 border-blue-400/30 hidden sm:inline-flex">
                {students.length}
              </Badge>
            )}
          </motion.div>
          
          {currentClass === classType && (
            <motion.div
              layoutId="activeClass"
              className="absolute inset-0 bg-blue-500/20 rounded-md -z-10"
              initial={false}
              transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
            />
          )}
        </Button>
      ))}
    </motion.div>
  );
};

export default ClassToggle;
