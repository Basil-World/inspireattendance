import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Student } from '@/types/attendance';
import { GoogleSheetsService, SheetStudent, initializeGoogleSheets } from '@/services/googleSheets';

export type ClassType = 'plus-one' | 'plus-two';

interface AttendanceContextType {
  currentClass: ClassType;
  setCurrentClass: (classType: ClassType) => void;
  students: Student[];
  isLoading: boolean;
  error: string | null;
  refreshData: () => Promise<void>;
  isConfigured: boolean;
  configureSheets: (sheetId: string, apiKey: string) => void;
}

const AttendanceContext = createContext<AttendanceContextType | undefined>(undefined);

interface AttendanceProviderProps {
  children: ReactNode;
}

export const AttendanceProvider: React.FC<AttendanceProviderProps> = ({ children }) => {
  const [currentClass, setCurrentClass] = useState<ClassType>("plus-one");
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isConfigured, setIsConfigured] = useState(false);
  const [sheetsService, setSheetsService] = useState<GoogleSheetsService | null>(null);

  // Default configuration - you can modify these or make them configurable
  const SHEET_IDS = {
    "plus-one": "1eLEY8EXD758obmzU9XZg5jxGWc2L43V7kLTir-fmH_Q",
    "plus-two": "1-ZKvIvNBuc-OWfc4H1ptBZLI7Nv6Uis2ClqGtaFn3I4"
  };
  const DEFAULT_API_KEY = "AIzaSyD56Y_J-GVpM_6gU3s45EeiqB3luyLi7YA";
  const SHEET_NAMES = {
    "plus-one": "Sheet1",
    "plus-two": "Sheet1"  // Changed from Sheet2 to Sheet1 for plus-two
  };

  useEffect(() => {
    // Combined initialization and data fetching to ensure proper sequence
    const initializeAndFetch = async () => {
      setIsLoading(true); // Set loading state immediately
      setStudents([]); // Clear current data
      
      try {
        // First configure the sheets service
        const service = initializeGoogleSheets(SHEET_IDS[currentClass], DEFAULT_API_KEY);
        setSheetsService(service);
        
        // Test the connection before proceeding
        const connectionTest = await service.testConnection();
        if (!connectionTest.success) {
          throw new Error(connectionTest.error || "Failed to connect to Google Sheets");
        }
        
        // Connection successful, now fetch the data
        const [dateHeaders, sheetStudents] = await Promise.all([
          service.getDateHeaders(currentClass),
          service.getStudentData(currentClass)
        ]);
        
        if (!sheetStudents || sheetStudents.length === 0) {
          throw new Error("No student data found. Please check the sheet format.");
        }
        
        const convertedStudents = sheetStudents.map(sheetStudent => 
          convertSheetStudentToStudent(sheetStudent, dateHeaders)
        );
        
        setStudents(convertedStudents);
        setIsConfigured(true);
        setError(null);
      } catch (err) {
        console.error("Error in initialization:", err);
        const errorMessage = err instanceof Error ? err.message : "Failed to initialize";
        setError(errorMessage);
        setIsConfigured(false);
        setStudents([]);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAndFetch();
  }, [currentClass]); // Only depend on currentClass changes

  const configureSheets = async (sheetId: string, apiKey: string) => {
    try {
      const service = initializeGoogleSheets(sheetId, apiKey);
      setSheetsService(service);
      
      // Test the connection
      const connectionTest = await service.testConnection();
      if (connectionTest.success) {
        setIsConfigured(true);
        setError(null);
      } else {
        setError(connectionTest.error || "Failed to connect to Google Sheets");
        setIsConfigured(false);
      }
    } catch (err) {
      setError("Failed to configure Google Sheets service");
      setIsConfigured(false);
    }
  };

  const convertSheetStudentToStudent = (sheetStudent: SheetStudent, dateHeaders: string[]): Student => {
    // Create attendance records from the sheet data
    const attendanceRecords = [];
    
    if (sheetStudent.attendanceData && dateHeaders.length > 0) {
      // Match attendance data with date headers
      for (let i = 0; i < Math.min(sheetStudent.attendanceData.length, dateHeaders.length); i++) {
        const attendanceStatus = sheetStudent.attendanceData[i];
        const dateHeader = dateHeaders[i];
        
        if (attendanceStatus && attendanceStatus.trim() !== "" && dateHeader) {
          // Convert "p" to "present" and "a" to "absent"
          const status = attendanceStatus.toLowerCase().trim() === "p" ? "present" : "absent";
          attendanceRecords.push({
            date: dateHeader,
            status: status as "present" | "absent"
          });
        }
      }
    }

    return {
      id: sheetStudent.rollNumber || Math.random().toString(),
      name: sheetStudent.name,
      rollNumber: sheetStudent.rollNumber,
      attendanceRecords: attendanceRecords
    };
  };

  const refreshData = async () => {
    // Force a re-render by changing the currentClass to itself
    // This will trigger the useEffect and reload the data
    setCurrentClass(currentClass);
  };

  const value: AttendanceContextType = {
    currentClass,
    setCurrentClass,
    students,
    isLoading,
    error,
    refreshData,
    isConfigured,
    configureSheets,
  };

  return (
    <AttendanceContext.Provider value={value}>
      {children}
    </AttendanceContext.Provider>
  );
};

export const useAttendance = () => {
  const context = useContext(AttendanceContext);
  if (context === undefined) {
    throw new Error("useAttendance must be used within an AttendanceProvider");
  }
  return context;
};
