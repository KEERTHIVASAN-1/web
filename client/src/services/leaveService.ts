import type { Leave, InsertLeave, Block, LeaveStatus, PaginatedResponse } from "@shared/schema";
import { mockLeaves, mockStudents } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let leaves = [...mockLeaves];

export const leaveService = {
  async getAll(params?: {
    page?: number;
    pageSize?: number;
    block?: Block;
    status?: LeaveStatus;
    search?: string;
    studentId?: string;
  }): Promise<PaginatedResponse<Leave>> {
    await delay(400);
    
    let filtered = [...leaves];
    
    if (params?.block) {
      filtered = filtered.filter(l => l.block === params.block);
    }
    
    if (params?.status) {
      filtered = filtered.filter(l => l.status === params.status);
    }
    
    if (params?.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(l =>
        l.studentIdNumber.toLowerCase().includes(search) ||
        l.studentName.toLowerCase().includes(search)
      );
    }

    if (params?.studentId) {
      const sid = params.studentId;
      filtered = filtered.filter(l => l.studentId === sid || l.studentIdNumber === sid);
    }
    
    const page = params?.page || 1;
    const pageSize = params?.pageSize || 10;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    
    return {
      data: filtered.slice(start, end),
      total: filtered.length,
      page,
      pageSize,
      totalPages: Math.ceil(filtered.length / pageSize),
    };
  },
  
  async getByStudent(studentId: string): Promise<Leave[]> {
    await delay(400);
    return leaves.filter(l => l.studentId === studentId || l.studentIdNumber === studentId);
  },
  
  async create(studentId: string, data: InsertLeave): Promise<Leave> {
    await delay(600);
    const student = mockStudents.find(s => s.id === studentId);
    if (!student) throw new Error("Student not found");
    
    const newLeave: Leave = {
      id: `l-${Date.now()}`,
      studentId,
      studentIdNumber: student.studentId,
      studentName: student.name,
      block: student.block,
      roomNumber: student.roomNumber || "",
      startDate: data.startDate,
      endDate: data.endDate,
      reason: data.reason,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    leaves.unshift(newLeave);
    return newLeave;
  },
  
  async updateStatus(id: string, status: LeaveStatus, approvedBy?: string): Promise<Leave> {
    await delay(500);
    const index = leaves.findIndex(l => l.id === id);
    if (index === -1) throw new Error("Leave record not found");
    
    leaves[index] = { ...leaves[index], status, approvedBy };
    return leaves[index];
  },
  
  async getPendingByBlock(block: Block): Promise<Leave[]> {
    await delay(400);
    return leaves.filter(l => l.block === block && l.status === "pending");
  },
};
