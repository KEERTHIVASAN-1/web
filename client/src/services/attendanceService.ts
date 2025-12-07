import type { Attendance, AttendanceRecord, Block, AttendanceStatus, PaginatedResponse } from "@shared/schema";
import { mockAttendance, mockStudents } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let attendanceRecords = [...mockAttendance];

export const attendanceService = {
  async getByDate(date: string, block?: Block): Promise<Attendance[]> {
    await delay(400);
    let records = attendanceRecords.filter(a => a.date === date);
    if (block) records = records.filter(a => a.block === block);
    return records;
  },
  
  async getByStudent(studentId: string, month?: string): Promise<Attendance[]> {
    await delay(400);
    let records = attendanceRecords.filter(a => a.studentId === studentId || a.studentIdNumber === studentId);
    if (month) {
      records = records.filter(a => a.date.startsWith(month));
    }
    return records;
  },
  
  async getStudentsForAttendance(block: Block, date: string): Promise<AttendanceRecord[]> {
    await delay(400);
    const blockStudents = mockStudents.filter(s => s.block === block && s.status === "active");
    const existingRecords = attendanceRecords.filter(a => a.block === block && a.date === date);
    
    return blockStudents.map(student => {
      const existing = existingRecords.find(a => a.studentId === student.id);
      return {
        studentId: student.id,
        studentIdNumber: student.studentId,
        studentName: student.name,
        roomNumber: student.roomNumber || "",
        status: existing?.status || "present",
      };
    });
  },
  
  async markBulkAttendance(
    block: Block,
    date: string,
    records: AttendanceRecord[],
    markedBy: string
  ): Promise<Attendance[]> {
    await delay(600);
    
    const existingIds = attendanceRecords
      .filter(a => a.block === block && a.date === date)
      .map(a => a.studentId);
    
    attendanceRecords = attendanceRecords.filter(
      a => !(a.block === block && a.date === date)
    );
    
    const newRecords: Attendance[] = records.map((record, i) => ({
      id: `att-${Date.now()}-${i}`,
      studentId: record.studentId,
      studentIdNumber: record.studentIdNumber,
      studentName: record.studentName,
      block,
      roomNumber: record.roomNumber,
      date,
      status: record.status,
      markedBy,
      createdAt: new Date().toISOString(),
    }));
    
    attendanceRecords.push(...newRecords);
    return newRecords;
  },
  
  async getStats(block?: Block, month?: string): Promise<{
    totalDays: number;
    averageAttendance: number;
    presentCount: number;
    absentCount: number;
  }> {
    await delay(300);
    let records = [...attendanceRecords];
    if (block) records = records.filter(a => a.block === block);
    if (month) records = records.filter(a => a.date.startsWith(month));
    
    const presentCount = records.filter(a => a.status === "present").length;
    const total = records.length;
    
    return {
      totalDays: new Set(records.map(a => a.date)).size,
      averageAttendance: total > 0 ? Math.round((presentCount / total) * 100) : 0,
      presentCount,
      absentCount: total - presentCount,
    };
  },
};
