import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Calendar, Search, Settings, RefreshCw } from "lucide-react";
import { AttendanceCalendar } from "./AttendanceCalendar";
import { useToast } from "@/hooks/use-toast";

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  attendanceRecords: AttendanceRecord[];
}

export interface AttendanceRecord {
  date: string;
  status: 'present' | 'absent';
}

const AttendanceTracker = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [showSettings, setShowSettings] = useState(false);
  const { toast } = useToast();

  // Mock data for demonstration
  useEffect(() => {
    const mockData: Student[] = [
      {
        id: "1",
        name: "Adnan",
        rollNumber: "001",
        attendanceRecords: [
          { date: "2024-01-15", status: "present" },
          { date: "2024-01-16", status: "present" },
          { date: "2024-01-17", status: "absent" },
          { date: "2024-01-18", status: "present" },
          { date: "2024-01-19", status: "present" },
        ]
      },
      {
        id: "2",
        name: "Athul Krishna",
        rollNumber: "002",
        attendanceRecords: [
          { date: "2024-01-15", status: "present" },
          { date: "2024-01-16", status: "absent" },
          { date: "2024-01-17", status: "present" },
          { date: "2024-01-18", status: "present" },
          { date: "2024-01-19", status: "absent" },
        ]
      },
      {
        id: "3",
        name: "Karthik P",
        rollNumber: "003",
        attendanceRecords: [
          { date: "2024-01-15", status: "present" },
          { date: "2024-01-16", status: "present" },
          { date: "2024-01-17", status: "present" },
          { date: "2024-01-18", status: "absent" },
          { date: "2024-01-19", status: "present" },
        ]
      },
    ];

    setTimeout(() => {
      setStudents(mockData);
      setFilteredStudents(mockData);
      setIsLoading(false);
    }, 1000);
  }, []);

  useEffect(() => {
    const filtered = students.filter(student =>
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNumber.includes(searchQuery)
    );
    setFilteredStudents(filtered);
  }, [searchQuery, students]);

  const getTodayStatus = (student: Student) => {
    const today = new Date().toISOString().split('T')[0];
    const todayRecord = student.attendanceRecords.find(record => record.date === today);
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

  const handleRefresh = () => {
    setIsLoading(true);
    toast({
      title: "Refreshing data...",
      description: "Fetching latest attendance data from Google Sheets",
    });
    
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      toast({
        title: "Data refreshed",
        description: "Attendance data has been updated successfully",
      });
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50"
      >
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 }}
            >
              <h1 className="text-3xl font-bold bg-gradient-primary bg-clip-text text-transparent">
                Inspire The Pioneer
              </h1>
              <p className="text-muted-foreground mt-1">Attendance Tracker</p>
            </motion.div>
            
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={handleRefresh}
                disabled={isLoading}
                className="hidden sm:flex"
              >
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowSettings(true)}
                className="hidden sm:flex"
              >
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </div>
          </div>

          {/* Search Bar */}
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 relative max-w-md"
          >
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search students..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </motion.div>
        </div>
      </motion.header>

      {/* Students List */}
      <main className="container mx-auto px-4 py-8">
        {isLoading ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[...Array(6)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="shadow-card animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
                    <div className="flex justify-between items-center">
                      <div className="h-6 bg-muted rounded w-16"></div>
                      <div className="h-4 bg-muted rounded w-12"></div>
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
            className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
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
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ y: -4 }}
                    className="cursor-pointer"
                    onClick={() => setSelectedStudent(student)}
                  >
                    <Card className="shadow-card hover:shadow-elevated transition-all duration-300 border-border/50 hover:border-primary/20">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="font-semibold text-lg text-foreground">
                              {student.name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              Roll: {student.rollNumber}
                            </p>
                          </div>
                          <Badge 
                            variant={todayStatus === 'present' ? 'default' : 'destructive'}
                            className={todayStatus === 'present' ? 'bg-success hover:bg-success/80' : ''}
                          >
                            {todayStatus === 'present' ? 'Present' : 
                             todayStatus === 'absent' ? 'Absent' : 'Unknown'}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Calendar className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground">
                              {present}/{total} days
                            </span>
                          </div>
                          <span className={`text-sm font-medium ${
                            percentage >= 75 ? 'text-success' : 
                            percentage >= 50 ? 'text-primary' : 'text-destructive'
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

        {!isLoading && filteredStudents.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="text-6xl mb-4">📚</div>
            <h3 className="text-lg font-medium text-foreground mb-2">
              No students found
            </h3>
            <p className="text-muted-foreground">
              Try adjusting your search query
            </p>
          </motion.div>
        )}
      </main>

      {/* Student Details Modal */}
      <Dialog open={!!selectedStudent} onOpenChange={() => setSelectedStudent(null)}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl">
              {selectedStudent?.name} - Attendance History
            </DialogTitle>
          </DialogHeader>
          {selectedStudent && (
            <AttendanceCalendar student={selectedStudent} />
          )}
        </DialogContent>
      </Dialog>

      {/* Settings Modal Placeholder */}
      <Dialog open={showSettings} onOpenChange={setShowSettings}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Settings</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-muted-foreground">
              Google Sheets integration settings will be implemented here.
            </p>
            <div className="mt-4 space-y-2">
              <div>
                <label className="text-sm font-medium">Sheet ID</label>
                <Input placeholder="Enter your Google Sheet ID" className="mt-1" />
              </div>
              <div>
                <label className="text-sm font-medium">API Key</label>
                <Input placeholder="Enter your Google Sheets API key" className="mt-1" />
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AttendanceTracker;