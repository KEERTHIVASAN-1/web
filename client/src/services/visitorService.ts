import type { Visitor, InsertVisitor, Block, PaginatedResponse } from "@shared/schema";
import { mockVisitors, mockStudents } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let visitors = [...mockVisitors];

export const visitorService = {
  async getAll(params?: {
    page?: number;
    pageSize?: number;
    block?: Block;
    date?: string;
    search?: string;
    studentId?: string;
  }): Promise<PaginatedResponse<Visitor>> {
    await delay(400);
    
    let filtered = [...visitors];
    
    if (params?.block) {
      filtered = filtered.filter(v => v.block === params.block);
    }
    
    if (params?.date) {
      filtered = filtered.filter(v => v.createdAt.startsWith(params.date as string));
    }

    if (params?.studentId) {
      const sid = params.studentId;
      filtered = filtered.filter(v => v.studentId === sid || v.studentIdNumber === sid);
    }
    
    if (params?.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(v =>
        v.visitorName.toLowerCase().includes(search) ||
        v.studentIdNumber.toLowerCase().includes(search) ||
        v.studentName.toLowerCase().includes(search)
      );
    }
    
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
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
  
  async getByStudent(studentId: string): Promise<Visitor[]> {
    await delay(400);
    return visitors.filter(v => v.studentId === studentId || v.studentIdNumber === studentId);
  },
  
  async checkIn(data: InsertVisitor): Promise<Visitor> {
    await delay(600);
    const student = mockStudents.find(s => s.studentId === data.studentIdNumber && s.status === "active");
    if (!student) throw new Error("Student not found with the given ID");
    
    const newVisitor: Visitor = {
      id: `v-${Date.now()}`,
      visitorName: data.visitorName,
      studentId: student.id,
      studentIdNumber: student.studentId,
      studentName: student.name,
      block: student.block,
      purpose: data.purpose,
      inTime: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    visitors.unshift(newVisitor);
    return newVisitor;
  },
  
  async checkOut(id: string): Promise<Visitor> {
    await delay(400);
    const index = visitors.findIndex(v => v.id === id);
    if (index === -1) throw new Error("Visitor not found");
    
    visitors[index] = { ...visitors[index], outTime: new Date().toISOString() };
    return visitors[index];
  },
  
  async getTodayByBlock(block: Block): Promise<Visitor[]> {
    await delay(400);
    const today = new Date().toISOString().split("T")[0];
    return visitors.filter(v => v.block === block && v.createdAt.startsWith(today));
  },
};
