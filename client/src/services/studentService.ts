import type { Student, InsertStudent, Block, PaginatedResponse } from "@shared/schema";
import { mockStudents } from "./mockData";
import { generateStudentId } from "@/lib/utils/studentId";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let students = [...mockStudents];

export const studentService = {
  async getAll(params?: {
    page?: number;
    pageSize?: number;
    search?: string;
    block?: Block;
    status?: string;
    feeStatus?: string;
  }): Promise<PaginatedResponse<Student>> {
    await delay(500);
    
    let filtered = [...students];
    
    if (params?.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(s =>
        s.studentId.toLowerCase().includes(search) ||
        s.name.toLowerCase().includes(search) ||
        s.roomNumber?.toLowerCase().includes(search)
      );
    }
    
    if (params?.block) {
      filtered = filtered.filter(s => s.block === params.block);
    }
    
    if (params?.status) {
      filtered = filtered.filter(s => s.status === params.status);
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
  
  async getById(id: string): Promise<Student | null> {
    await delay(300);
    return students.find(s => s.id === id || s.studentId === id) || null;
  },
  
  async getByBlock(block: Block): Promise<Student[]> {
    await delay(400);
    return students.filter(s => s.block === block && s.status === "active");
  },
  
  async create(data: InsertStudent): Promise<Student> {
    await delay(600);
    const studentId = generateStudentId(data.block);
    const newStudent: Student = {
      id: `s-${Date.now()}`,
      studentId,
      userId: `su-${Date.now()}`,
      name: data.name,
      email: data.email,
      mobile: data.mobile,
      parentMobile: data.parentMobile,
      address: data.address,
      block: data.block,
      roomId: data.roomId,
      roomNumber: data.roomId ? students.find(s => s.roomId === data.roomId)?.roomNumber : undefined,
      admissionDate: data.admissionDate,
      status: "active",
      createdAt: new Date().toISOString(),
    };
    students.unshift(newStudent);
    return newStudent;
  },
  
  async update(id: string, data: Partial<InsertStudent>): Promise<Student> {
    await delay(500);
    const index = students.findIndex(s => s.id === id);
    if (index === -1) throw new Error("Student not found");
    
    students[index] = { ...students[index], ...data };
    return students[index];
  },
  
  async allocateRoom(studentId: string, roomId: string, roomNumber: string, bedNumber: number): Promise<Student> {
    await delay(500);
    const index = students.findIndex(s => s.id === studentId);
    if (index === -1) throw new Error("Student not found");
    
    students[index] = { ...students[index], roomId, roomNumber, bedNumber };
    return students[index];
  },
  
  async removeFromHostel(id: string): Promise<Student> {
    await delay(500);
    const index = students.findIndex(s => s.id === id);
    if (index === -1) throw new Error("Student not found");
    
    students[index] = { ...students[index], status: "removed", roomId: undefined, roomNumber: undefined };
    return students[index];
  },
  
  async searchByStudentId(studentId: string): Promise<Student | null> {
    await delay(300);
    return students.find(s => s.studentId === studentId && s.status === "active") || null;
  },
};
