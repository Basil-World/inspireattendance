import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar, Search, RefreshCw, AlertCircle, Users, TrendingUp, CheckCircle, XCircle, HelpCircle } from "lucide-react";
import { AttendanceCalendar } from "./AttendanceCalendar";
import ClassToggle from "./ClassToggle";
import { useAttendance } from "@/contexts/AttendanceContext";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { Student, AttendanceRecord } from "@/types/attendance";

// Types moved to shared file to avoid circular dependencies

const AttendanceTracker = () => {
  const { 
    students, 
    isLoading, 
    error, 
    refreshData, 
    currentClass, 
    isConfigured
  } = useAttendance();
  
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { toast } = useToast();

  // Filter students based on search query
  useEffect(() => {
    const filtered = students.filter(student =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNumber.includes(searchQuery)
    );
    setFilteredStudents(filtered);
  }, [searchQuery, students]);

  // Date normalization helper (same as in AttendanceCalendar)
  const normalizeDate = (dateStr: string): string => {
    if (!dateStr) return '';
    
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

  const getTodayStatus = (student: Student) => {
    // Use local date instead of UTC to avoid timezone issues
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    const todayStr = `${year}-${month}-${day}`;
    
    const todayRecord = student.attendanceRecords.find(record => {
      const normalizedRecordDate = normalizeDate(record.date);
      return normalizedRecordDate === todayStr;
    });
    
    return todayRecord?.status || 'unknown';
  };

  const getAttendanceCount = (student: Student) => {
    const presentCount = student.attendanceRecords.filter(record => record.status === 'present').length;
    const totalCount = student.attendanceRecords.length;
    return { present: presentCount, total: totalCount };
  };

  const getAttendancePercentage = (student: Student) => {
    const { present, total } = getAttendanceCount(student);
    return total > 0 ? Math.round((present / total) * 100) : 0;
  };

  const handleRefresh = async () => {
    toast({
      title: "Refreshing data...",
      description: "Fetching latest attendance data from Google Sheets",
    });
    
    try {
      await refreshData();
      toast({
        title: "Data refreshed",
        description: "Attendance data has been updated successfully",
      });
    } catch (error) {
      toast({
        title: "Refresh failed",
        description: "Failed to fetch data from Google Sheets",
        variant: "destructive",
      });
    }
  };

  // Calculate overall statistics
  const getOverallStats = () => {
    const totalStudents = students.length;
    const presentToday = students.filter(student => getTodayStatus(student) === 'present').length;
    const averageAttendance = students.length > 0 
      ? Math.round(students.reduce((acc, student) => acc + getAttendancePercentage(student), 0) / students.length)
      : 0;
    
    return { totalStudents, presentToday, averageAttendance };
  };

  const stats = getOverallStats();

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-slate-900/95 backdrop-blur-xl border-b border-slate-700/50 sticky top-0 z-50 shadow-2xl"
      >
        <div className="container mx-auto px-3 py-3 sm:px-4 sm:py-6">
          {/* Mobile-first layout */}
          <div className="space-y-3 sm:space-y-0">
            {/* Top row: Title and Refresh */}
            <div className="flex items-center justify-between">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="flex-1 min-w-0"
              >
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent truncate">
                  Inspire The Pioneer
                </h1>
                <p className="text-slate-300 text-xs sm:text-sm">Attendance Tracker</p>
              </motion.div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
                className="ml-3 flex-shrink-0 h-8 w-8 sm:h-9 sm:w-auto sm:px-3"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline sm:ml-2">Refresh</span>
              </Button>
            </div>

            {/* Second row: Class Toggle and Search */}
            <div className="flex flex-col space-y-3 sm:flex-row sm:items-center sm:justify-between sm:space-y-0">
              <div className="w-full sm:w-auto">
                <ClassToggle />
              </div>
              
              {/* Search Bar */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="w-full sm:max-w-md"
              >
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search students..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 h-10 bg-slate-800/80 border-slate-600 focus:ring-2 focus:ring-blue-400/30 text-slate-100 placeholder:text-slate-400 text-sm no-zoom touch-target"
                  />
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </motion.header>

      {/* Error Alert */}
      {error && (
        <div className="container mx-auto px-4 pt-4">
          <Alert variant="destructive" className="border-red-500/50 bg-red-900/20 text-red-100">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <p className="font-medium">{error}</p>
                {error.includes('Access denied') && (
                  <div className="text-sm space-y-1">
                    <p>To fix this issue:</p>
                    <ol className="list-decimal list-inside space-y-1 ml-2">
                      <li>Make sure your Google Sheet is publicly accessible (Anyone with the link can view)</li>
                      <li>Enable the Google Sheets API in your Google Cloud Console</li>
                      <li>Ensure your API key has the necessary permissions</li>
                      <li>Check that the sheet ID is correct</li>
                    </ol>
                  </div>
                )}
              </div>
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Statistics Cards */}
      {!isLoading && students.length > 0 && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="container mx-auto px-3 py-4 sm:px-4 sm:py-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6">
            <Card className="bg-slate-800/80 backdrop-blur-sm border-slate-700/50 shadow-xl">
              <CardContent className="p-3 sm:p-6">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="p-2 bg-blue-500/20 rounded-lg flex-shrink-0">
                    <Users className="h-4 w-4 sm:h-5 sm:w-5 text-blue-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm text-slate-300 truncate">Total Students</p>
                    <p className="text-lg sm:text-2xl font-bold text-slate-100">{stats.totalStudents}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/80 backdrop-blur-sm border-slate-700/50 shadow-xl">
              <CardContent className="p-3 sm:p-6">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="p-2 bg-green-500/20 rounded-lg flex-shrink-0">
                    <TrendingUp className="h-4 w-4 sm:h-5 sm:w-5 text-green-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm text-slate-300 truncate">Present Today</p>
                    <p className="text-lg sm:text-2xl font-bold text-slate-100">{stats.presentToday}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800/80 backdrop-blur-sm border-slate-700/50 shadow-xl">
              <CardContent className="p-3 sm:p-6">
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="p-2 bg-purple-500/20 rounded-lg flex-shrink-0">
                    <Calendar className="h-4 w-4 sm:h-5 sm:w-5 text-purple-400" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs sm:text-sm text-slate-300 truncate">Avg. Attendance</p>
                    <p className="text-lg sm:text-2xl font-bold text-slate-100">{stats.averageAttendance}%</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      )}

      {/* Students List */}
      <main className="container mx-auto px-3 pb-6 sm:px-4 sm:pb-8">
        {isLoading ? (
          <div className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="bg-slate-800/80 backdrop-blur-sm border-slate-700/50 animate-pulse shadow-xl">
                  <CardContent className="p-3 sm:p-6">
                    <div className="h-4 bg-slate-700 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-slate-700 rounded w-1/2 mb-3"></div>
                    <div className="flex justify-between items-center">
                      <div className="h-5 bg-slate-700 rounded w-16"></div>
                      <div className="h-4 bg-slate-700 rounded w-12"></div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
          >
            <AnimatePresence>
              {filteredStudents.map((student, index) => {
                const todayStatus = getTodayStatus(student);
                const { present, total } = getAttendanceCount(student);
                const percentage = getAttendancePercentage(student);
                
                return (
                  <motion.div
                    key={student.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.03 }}
                    whileHover={{ y: -1, scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="cursor-pointer active:scale-95"
                    onClick={() => setSelectedStudent(student)}
                  >
                    <Card className="bg-slate-800/90 backdrop-blur-sm border-slate-700/50 hover:border-blue-400/50 transition-all duration-300 shadow-xl hover:shadow-2xl group">
                      <CardContent className="p-3 sm:p-6">
                        <div className="flex items-start justify-between mb-2 sm:mb-3">
                          <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-sm sm:text-base md:text-lg text-slate-100 truncate leading-tight mb-1">
                              {student.name}
                            </h3>
                          </div>
                          {/* Today's Status Badge */}
                          <motion.div
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.1 }}
                            className={`px-2 py-0.5 rounded-full text-xs font-medium flex-shrink-0 flex items-center gap-1 ml-2 ${
                              todayStatus === 'present' 
                                ? 'bg-green-500/20 text-green-300 border border-green-400/30' 
                                : todayStatus === 'absent'
                                ? 'bg-red-500/20 text-red-300 border border-red-400/30'
                                : 'bg-slate-500/20 text-slate-400 border border-slate-500/30'
                            }`}
                          >
                            {todayStatus === 'present' ? (
                              <>
                                <CheckCircle className="h-3 w-3" />
                                <span>Present</span>
                              </>
                            ) : todayStatus === 'absent' ? (
                              <>
                                <XCircle className="h-3 w-3" />
                                <span>Absent</span>
                              </>
                            ) : (
                              <>
                                <HelpCircle className="h-3 w-3" />
                                <span>No Data</span>
                              </>
                            )}
                          </motion.div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="h-3 w-3 text-slate-400 flex-shrink-0" />
                            <span className="text-xs text-slate-400">
                              {present}/{total}
                            </span>
                          </div>
                          <span className={`text-xs font-semibold ${
                            percentage >= 75 ? 'text-green-400' : 
                            percentage >= 50 ? 'text-blue-400' : 'text-red-400'
                          }`}>
                            {percentage}%
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {!isLoading && filteredStudents.length === 0 && !error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8 sm:py-12 px-4"
          >
            <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">📚</div>
            <h3 className="text-base sm:text-lg font-medium text-slate-100 mb-2">
              No students found
            </h3>
            <p className="text-sm sm:text-base text-slate-400 max-w-md mx-auto">
              {searchQuery ? 'Try adjusting your search query' : 'No student data found in Google Sheets. Please check your sheet has data in the correct format.'}
            </p>
          </motion.div>
        )}

        {!isLoading && filteredStudents.length === 0 && error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-8 sm:py-12 px-4"
          >
            <div className="text-4xl sm:text-6xl mb-3 sm:mb-4">⚠️</div>
            <h3 className="text-base sm:text-lg font-medium text-slate-100 mb-2">
              Unable to load data
            </h3>
            <p className="text-sm sm:text-base text-slate-400 max-w-md mx-auto">
              Please check your Google Sheets configuration and try again.
            </p>
          </motion.div>
        )}
      </main>

      {/* Student Details Modal */}
      <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
        <DialogContent className="max-w-4xl max-h-[95vh] sm:max-h-[90vh] overflow-y-auto bg-slate-900 border-slate-700 mx-2 sm:mx-0 mobile-scroll">
          <DialogHeader className="pb-3">
            <DialogTitle className="text-lg sm:text-xl text-slate-100 pr-8">
              {selectedStudent?.name} - Attendance History
            </DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <div className="px-1 sm:px-0">
              <AttendanceCalendar student={selectedStudent} />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AttendanceTracker;