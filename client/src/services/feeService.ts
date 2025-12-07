import type { Fee, InsertFee, Block, FeeStatus, PaginatedResponse } from "@shared/schema";
import { mockFees, mockStudents } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let fees = [...mockFees];

export const feeService = {
  async getAll(params?: {
    page?: number;
    pageSize?: number;
    block?: Block;
    status?: FeeStatus;
    search?: string;
    studentId?: string;
  }): Promise<PaginatedResponse<Fee>> {
    await delay(400);
    
    let filtered = [...fees];
    
    if (params?.block) {
      filtered = filtered.filter(f => f.block === params.block);
    }
    
    if (params?.status) {
      filtered = filtered.filter(f => f.status === params.status);
    }
    
    if (params?.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(f =>
        f.studentIdNumber.toLowerCase().includes(search) ||
        f.studentName.toLowerCase().includes(search)
      );
    }

    if (params?.studentId) {
      const sid = params.studentId;
      filtered = filtered.filter(f => f.studentId === sid || f.studentIdNumber === sid);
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
  
  async getByStudentId(studentId: string): Promise<Fee | null> {
    await delay(300);
    return fees.find(f => f.studentId === studentId || f.studentIdNumber === studentId) || null;
  },
  
  async create(data: InsertFee): Promise<Fee> {
    await delay(600);
    const student = mockStudents.find(s => s.id === data.studentId);
    if (!student) throw new Error("Student not found");
    
    const newFee: Fee = {
      id: `f-${Date.now()}`,
      studentId: data.studentId,
      studentName: student.name,
      studentIdNumber: student.studentId,
      block: student.block,
      totalAmount: data.totalAmount,
      paidAmount: 0,
      dueDate: data.dueDate,
      status: "pending",
      createdAt: new Date().toISOString(),
    };
    fees.push(newFee);
    return newFee;
  },
  
  async recordPayment(id: string, amount: number): Promise<Fee> {
    await delay(500);
    const index = fees.findIndex(f => f.id === id);
    if (index === -1) throw new Error("Fee record not found");
    
    const newPaidAmount = fees[index].paidAmount + amount;
    const status: FeeStatus = newPaidAmount >= fees[index].totalAmount ? "paid" : "pending";
    
    fees[index] = { ...fees[index], paidAmount: newPaidAmount, status };
    return fees[index];
  },
  
  async updateStatus(id: string, status: FeeStatus): Promise<Fee> {
    await delay(400);
    const index = fees.findIndex(f => f.id === id);
    if (index === -1) throw new Error("Fee record not found");
    
    fees[index] = { ...fees[index], status };
    return fees[index];
  },
  
  async getStats(): Promise<{ total: number; paid: number; pending: number; overdue: number }> {
    await delay(300);
    return {
      total: fees.reduce((acc, f) => acc + f.totalAmount, 0),
      paid: fees.filter(f => f.status === "paid").reduce((acc, f) => acc + f.paidAmount, 0),
      pending: fees.filter(f => f.status === "pending").reduce((acc, f) => acc + (f.totalAmount - f.paidAmount), 0),
      overdue: fees.filter(f => f.status === "overdue").reduce((acc, f) => acc + (f.totalAmount - f.paidAmount), 0),
    };
  },
};
