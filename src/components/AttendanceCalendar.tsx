import { motion } from "framer-motion";
import { Calendar as CalendarIcon, CheckCircle, XCircle } from "lucide-react";
import { Student, AttendanceRecord } from "./AttendanceTracker";

interface AttendanceCalendarProps {
  student: Student;
}

export const AttendanceCalendar = ({ student }: AttendanceCalendarProps) => {
  // Generate calendar for current month
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();
  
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

  const getAttendanceForDate = (date: Date): AttendanceRecord | null => {
    const dateString = date.toISOString().split('T')[0];
    return student.attendanceRecords.find(record => record.date === dateString) || null;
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

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="bg-card border border-border rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-success">{presentCount}</div>
          <div className="text-sm text-muted-foreground">Present Days</div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-destructive">{totalCount - presentCount}</div>
          <div className="text-sm text-muted-foreground">Absent Days</div>
        </div>
        <div className="bg-card border border-border rounded-lg p-4 text-center">
          <div className={`text-2xl font-bold ${
            percentage >= 75 ? 'text-success' : 
            percentage >= 50 ? 'text-primary' : 'text-destructive'
          }`}>
            {percentage}%
          </div>
          <div className="text-sm text-muted-foreground">Attendance Rate</div>
        </div>
      </motion.div>

      {/* Calendar Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="text-center"
      >
        <h3 className="text-xl font-semibold text-foreground mb-2 flex items-center justify-center gap-2">
          <CalendarIcon className="h-5 w-5" />
          {monthNames[currentMonth]} {currentYear}
        </h3>
      </motion.div>

      {/* Calendar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card border border-border rounded-lg p-4"
      >
        {/* Day Headers */}
        <div className="grid grid-cols-7 gap-2 mb-4">
          {dayNames.map((day) => (
            <div key={day} className="text-center text-sm font-medium text-muted-foreground py-2">
              {day}
            </div>
          ))}
        </div>

        {/* Calendar Days */}
        <div className="grid grid-cols-7 gap-2">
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
                  relative aspect-square flex items-center justify-center rounded-lg text-sm
                  transition-all duration-200 hover:scale-105
                  ${isInCurrentMonth ? 'text-foreground' : 'text-muted-foreground/50'}
                  ${isToday ? 'ring-2 ring-primary font-bold' : ''}
                  ${!isInCurrentMonth ? 'opacity-50' : ''}
                `}
              >
                <span className="relative z-10">{day.getDate()}</span>
                
                {/* Attendance Status Indicator */}
                {attendance && isInCurrentMonth && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3 + index * 0.01 }}
                    className={`
                      absolute inset-0 rounded-lg border-2 flex items-center justify-center
                      ${attendance.status === 'present' 
                        ? 'bg-success/20 border-success' 
                        : 'bg-destructive/20 border-destructive'
                      }
                    `}
                  >
                    {attendance.status === 'present' ? (
                      <CheckCircle className="h-3 w-3 text-success absolute top-1 right-1" />
                    ) : (
                      <XCircle className="h-3 w-3 text-destructive absolute top-1 right-1" />
                    )}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </div>
      </motion.div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex justify-center gap-6 text-sm"
      >
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-success bg-success/20"></div>
          <span className="text-muted-foreground">Present</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border-2 border-destructive bg-destructive/20"></div>
          <span className="text-muted-foreground">Absent</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded border border-muted-foreground/30"></div>
          <span className="text-muted-foreground">No data</span>
        </div>
      </motion.div>
    </div>
  );
};