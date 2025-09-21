import { ClassType } from "@/contexts/AttendanceContext";
import { retryFetch } from "@/lib/fetch-utils";

export interface SheetStudent {
  name: string;
  rollNumber: string;
  attendanceData: string[]; // Array of attendance status for each date column (B, C, D, etc.)
  // Add more fields as needed based on your sheet structure
}

export class GoogleSheetsService {
  private sheetId: string;
  private apiKey: string;

  constructor(sheetId: string, apiKey: string) {
    this.sheetId = sheetId;
    this.apiKey = apiKey;
  }

  private async fetchValues(range: string) {
    try {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${this.sheetId}/values/${encodeURIComponent(range)}?key=${this.apiKey}`;
      console.log('Fetching from URL:', url); // Debug log
      
      const res = await retryFetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/json',
        },
        mode: 'cors',
        cache: 'no-cache',
      });
      
      if (!res.ok) {
        const text = await res.text();
        console.error('API Error Response:', text); // Debug log
        
        // Handle specific error cases
        if (res.status === 403) {
          throw new Error('Access denied. Please check if the Google Sheets API is enabled and the sheet is publicly accessible.');
        } else if (res.status === 400) {
          throw new Error('Invalid request. Please check the sheet ID and range.');
        } else if (res.status === 404) {
          throw new Error('Sheet not found. Please check the sheet ID and ensure the sheet exists.');
        }
        
        throw new Error(`Google Sheets API error (${res.status}): ${text}`);
      }
      
      const data = await res.json();
      return data as { values?: string[][] };
    } catch (error) {
      console.error('Fetch error:', error);
      throw error;
    }
  }

  async getDateHeaders(className: 'plus-one' | 'plus-two'): Promise<string[]> {
    try {
      const sheetName = 'Sheet1'; // Both sheets use Sheet1
      // Fetch the first row to get date headers (B1, C1, D1, etc.)
      const range = `${sheetName}!B1:Z1`;
      const data = await this.fetchValues(range);
      const headers = data.values?.[0] || [];
      return headers.filter(header => header && header.trim() !== ''); // Filter out empty headers
    } catch (error) {
      console.error('Error fetching date headers from Google Sheets:', error);
      return [];
    }
  }

  async getStudentData(className: 'plus-one' | 'plus-two'): Promise<SheetStudent[]> {
    try {
      const sheetName = 'Sheet1'; // Both sheets use Sheet1
      // Use different ranges based on class type
      const range = className === 'plus-two' 
        ? `${sheetName}!A2:Z74` // Plus Two: up to 73 students (A2:A74)
        : `${sheetName}!A2:Z60`; // Plus One: up to 58 students
      console.log(`Fetching data from sheet: ${this.sheetId}, range: ${range}`); // Debug log
      const data = await this.fetchValues(range);
      const rows = data.values;
      if (!rows || rows.length === 0) {
        console.log('No data found in the response'); // Debug log
        return [];
      }

      const students: SheetStudent[] = [];
      for (let i = 0; i < rows.length; i++) {
        const row = rows[i];
        if (row && row.length > 0 && row[0]) { // Check if name exists
          const student: SheetStudent = {
            name: row[0] || '',
            rollNumber: (i + 1).toString().padStart(3, '0'), // Generate roll number based on position
            attendanceData: row.slice(1), // Store all attendance data from columns B onwards
          };
          students.push(student);
        }
      }
      return students;
    } catch (error) {
      console.error('Error fetching data from Google Sheets:', error);
      throw new Error('Failed to fetch student data from Google Sheets');
    }
  }

  async getAttendanceData(className: 'plus-one' | 'plus-two', studentRollNumber: string) {
    try {
      const sheetName = 'Sheet1'; // Both sheets use Sheet1
      const range = `${sheetName}!A:Z`;
      const data = await this.fetchValues(range);
      return data.values || [];
    } catch (error) {
      console.error('Error fetching attendance data:', error);
      throw new Error('Failed to fetch attendance data');
    }
  }

  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      // Test with a simple range to check if the API is accessible
      const testRange = 'Sheet1!A1:A1';
      await this.fetchValues(testRange);
      return { success: true };
    } catch (error) {
      console.error('Connection test failed:', error);
      return { 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      };
    }
  }
}

// Create a singleton instance
let sheetsService: GoogleSheetsService | null = null;

export const initializeGoogleSheets = (sheetId: string, apiKey: string) => {
  sheetsService = new GoogleSheetsService(sheetId, apiKey);
  return sheetsService;
};

export const getGoogleSheetsService = () => {
  if (!sheetsService) {
    throw new Error('Google Sheets service not initialized. Call initializeGoogleSheets first.');
  }
  return sheetsService;
};
