import { motion } from "framer-motion";
import { Calendar as CalendarIcon, CheckCircle, XCircle, ChevronLeft, ChevronRight } from "lucide-react";
import { Student, AttendanceRecord } from "./AttendanceTracker";
import { useState } from "react";

interface AttendanceCalendarProps {
  student: Student;
}

export const AttendanceCalendar = ({ student }: AttendanceCalendarProps) => {
  // State for current month and year
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth());
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  
  // Get today's date for reference
  const today = new Date();
  
  // Navigation functions
  const goToPreviousMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };
  
  const goToNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };
  
  const goToToday = () => {
    const today = new Date();
    setCurrentMonth(today.getMonth());
    setCurrentYear(today.getFullYear());
  };
  
  // Keyboard navigation
  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowLeft') {
      goToPreviousMonth();
    } else if (event.key === 'ArrowRight') {
      goToNextMonth();
    } else if (event.key === 'Home') {
      goToToday();
    }
  };
  
  const firstDayOfMonth = new Date(currentYear, currentMonth, 1);
  const lastDayOfMonth = new Date(currentYear, currentMonth + 1, 0);
  const startDate = new Date(firstDayOfMonth);
  startDate.setDate(startDate.getDate() - firstDayOfMonth.getDay());
  
  const endDate = new Date(lastDayOfMonth);
  endDate.setDate(endDate.getDate() + (6 - lastDayOfMonth.getDay()));

  const days = [];
  const currentDate = new Date(startDate);
  
  while (currentDate <= endDate) {
    days.push(new Date(currentDate));
    currentDate.setDate(currentDate.getDate() + 1);
  }

  // Helper function to normalize dates for comparison
  const normalizeDate = (dateStr: string): string => {
    if (!dateStr) return '';
    
    // Try to parse the date string and return in YYYY-MM-DD format
    try {
      // If it's already in YYYY-MM-DD format
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        return dateStr;
      }
      
      // Try parsing as DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY
      if (/^\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4}$/.test(dateStr)) {
        const parts = dateStr.split(/[\/\-\.]/);
        if (parts.length === 3) {
          const day = parts[0].padStart(2, '0');
          const month = parts[1].padStart(2, '0');
          const year = parts[2];
          return `${year}-${month}-${day}`;
        }
      }
      
      // Try parsing as MM/DD/YYYY or MM-DD-YYYY or MM.DD.YYYY
      if (/^\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{4}$/.test(dateStr)) {
        const parts = dateStr.split(/[\/\-\.]/);
        if (parts.length === 3) {
          const month = parts[0].padStart(2, '0');
          const day = parts[1].padStart(2, '0');
          const year = parts[2];
          return `${year}-${month}-${day}`;
        }
      }
      
      // Try parsing with 2-digit year
      if (/^\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]\d{2}$/.test(dateStr)) {
        const parts = dateStr.split(/[\/\-\.]/);
        if (parts.length === 3) {
          const day = parts[0].padStart(2, '0');
          const month = parts[1].padStart(2, '0');
          const year = '20' + parts[2]; // Assume 20xx
          return `${year}-${month}-${day}`;
        }
      }
      
      // Try parsing as a Date object and use local date
      const date = new Date(dateStr);
      if (!isNaN(date.getTime())) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
      }
      
      return dateStr; // Return as-is if we can't parse it
    } catch (error) {
      console.warn('Error normalizing date:', dateStr, error);
      return dateStr;
    }
  };

  const getAttendanceForDate = (date: Date): AttendanceRecord | null => {
    // Use local date instead of UTC to avoid timezone issues
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const targetDate = `${year}-${month}-${day}`;
    
    // Debug logging
    console.log('Calendar date:', date.toDateString(), '-> Target:', targetDate);
    console.log('Available records:', student.attendanceRecords.map(r => ({ date: r.date, normalized: normalizeDate(r.date) })));
    
    return student.attendanceRecords.find(record => {
      const normalizedRecordDate = normalizeDate(record.date);
      const match = normalizedRecordDate === targetDate;
      if (match) {
        console.log('✅ Match found:', record.date, '->', normalizedRecordDate, '=', targetDate);
      }
      return match;
    }) || null;
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === currentMonth;
  };

  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  const presentCount = student.attendanceRecords.filter(record => record.status === 'present').length;
  const totalCount = student.attendanceRecords.length;
  const percentage = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;

  // Debug: Log all attendance records to help with troubleshooting
  console.log('All attendance records for', student.name, ':', student.attendanceRecords);
  
  // Debug: Show what dates are in the calendar
  console.log('Calendar dates for current month:', days.slice(0, 7).map(d => d.toDateString()));


  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4"
      >
        <div className="bg-slate-800/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-3 sm:p-4 text-center shadow-xl">
          <div className="text-xl sm:text-2xl font-bold text-green-400">{presentCount}</div>
          <div className="text-xs sm:text-sm text-slate-400">Present Days</div>
        </div>
        <div className="bg-slate-800/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-3 sm:p-4 text-center shadow-xl">
          <div className="text-xl sm:text-2xl font-bold text-red-400">{totalCount - presentCount}</div>
          <div className="text-xs sm:text-sm text-slate-400">Absent Days</div>
        </div>
        <div className="bg-slate-800/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-3 sm:p-4 text-center shadow-xl">
          <div className={`text-xl sm:text-2xl font-bold ${
            percentage >= 75 ? 'text-green-400' : 
            percentage >= 50 ? 'text-blue-400' : 'text-red-400'
          }`}>
            {percentage}%
          </div>
          <div className="text-xs sm:text-sm text-slate-400">Attendance Rate</div>
        </div>
      </motion.div>

      {/* Calendar Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-center"
      >
        <div className="flex items-center justify-between mb-4">
          {/* Previous Month Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={goToPreviousMonth}
            className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 transition-colors duration-200 text-slate-300 hover:text-slate-100 flex-shrink-0"
            aria-label="Previous month"
          >
            <ChevronLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </motion.button>
          
          {/* Month and Year */}
          <div className="flex items-center gap-2 flex-1 justify-center min-w-0">
            <CalendarIcon className="h-4 w-4 sm:h-5 sm:w-5 text-slate-300 flex-shrink-0" />
            <h3 className="text-base sm:text-lg md:text-xl font-semibold text-slate-100 truncate">
              {monthNames[currentMonth]} {currentYear}
            </h3>
            {currentMonth === today.getMonth() && currentYear === today.getFullYear() && (
              <div className="w-2 h-2 bg-blue-400 rounded-full flex-shrink-0" title="Current month" />
            )}
          </div>
          
          {/* Next Month Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={goToNextMonth}
            className="p-2 rounded-lg bg-slate-700/50 hover:bg-slate-600/50 transition-colors duration-200 text-slate-300 hover:text-slate-100 flex-shrink-0"
            aria-label="Next month"
          >
            <ChevronRight className="h-4 w-4 sm:h-5 sm:w-5" />
          </motion.button>
        </div>
        
        {/* Today Button */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={goToToday}
          className={`px-4 py-2 text-xs sm:text-sm rounded-lg transition-colors duration-200 border ${
            currentMonth === today.getMonth() && currentYear === today.getFullYear()
              ? 'bg-blue-500/30 text-blue-200 border-blue-400/50'
              : 'bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 hover:text-blue-200 border-blue-500/30'
          }`}
        >
          {currentMonth === today.getMonth() && currentYear === today.getFullYear() 
            ? 'Current Month' 
            : 'Go to Today'
          }
        </motion.button>
      </motion.div>

      {/* Calendar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-slate-800/80 backdrop-blur-sm border border-slate-700/50 rounded-lg p-3 sm:p-4 shadow-xl focus:outline-none focus:ring-2 focus:ring-blue-400/30"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 mb-3 sm:mb-4">
          {dayNames.map((day) => (
            <div key={day} className="text-center text-xs sm:text-sm font-medium text-slate-400 py-1 sm:py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2">
          {days.map((day, index) => {
            const attendance = getAttendanceForDate(day);
            const isToday = day.toDateString() === today.toDateString();
            const isInCurrentMonth = isCurrentMonth(day);
            
            return (
              <motion.div
                key={day.toISOString()}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.01 }}
                className={`
                  relative aspect-square flex items-center justify-center rounded-lg text-xs sm:text-sm
                  transition-all duration-200 hover:scale-105 cursor-pointer
                  ${isInCurrentMonth ? 'text-slate-100' : 'text-slate-500'}
                  ${isToday ? 'ring-2 ring-blue-400 font-bold' : ''}
                  ${!isInCurrentMonth ? 'opacity-50' : ''}
                `}
              >
                <span className={`relative z-10 ${attendance && isInCurrentMonth ? 'font-semibold' : ''}`}>
                  {day.getDate()}
                </span>
                
                {/* Attendance Status Background */}
                {attendance && isInCurrentMonth && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.01 }}
                    className={`
                      absolute inset-0 rounded-lg border-2 flex items-center justify-center
                      ${attendance.status === 'present' 
                        ? 'bg-green-500/40 border-green-400 shadow-lg shadow-green-500/30' 
                        : 'bg-red-500/40 border-red-400 shadow-lg shadow-red-500/30'
                      }
                    `}
                  >
                    {/* Status Icon */}
                    <div className="absolute top-0.5 right-0.5">
                      {attendance.status === 'present' ? (
                        <CheckCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-green-300" />
                      ) : (
                        <XCircle className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-red-300" />
                      )}
                    </div>
                  </motion.div>
                )}
                
                {/* Today indicator for days without attendance */}
                {isToday && !attendance && (
                  <div className="absolute inset-0 rounded-lg border-2 border-blue-400/50 bg-blue-500/10" />
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

    </div>
  );
};