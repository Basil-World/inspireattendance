export interface AttendanceRecord {
  date: string;
  status: 'present' | 'absent';
}

export interface Student {
  id: string;
  name: string;
  rollNumber: string;
  attendanceRecords: AttendanceRecord[];
}
