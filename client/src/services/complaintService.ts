import type { Complaint, InsertComplaint, Block, ComplaintStatus, PaginatedResponse } from "@shared/schema";
import { mockComplaints, mockStudents } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let complaints = [...mockComplaints];
let complaintCounter = complaints.length;

export const complaintService = {
  async getAll(params?: {
    page?: number;
    pageSize?: number;
    block?: Block;
    status?: ComplaintStatus;
    search?: string;
    studentId?: string;
  }): Promise<PaginatedResponse<Complaint>> {
    await delay(400);
    
    let filtered = [...complaints];
    
    if (params?.block) {
      filtered = filtered.filter(c => c.block === params.block);
    }
    
    if (params?.status) {
      filtered = filtered.filter(c => c.status === params.status);
    }
    
    if (params?.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(c =>
        c.complaintId.toLowerCase().includes(search) ||
        c.studentIdNumber.toLowerCase().includes(search) ||
        c.studentName.toLowerCase().includes(search) ||
        c.title.toLowerCase().includes(search)
      );
    }

    if (params?.studentId) {
      const sid = params.studentId;
      filtered = filtered.filter(c => c.studentId === sid || c.studentIdNumber === sid);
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
  
  async getById(id: string): Promise<Complaint | null> {
    await delay(300);
    return complaints.find(c => c.id === id || c.complaintId === id) || null;
  },
  
  async getByStudent(studentId: string): Promise<Complaint[]> {
    await delay(400);
    return complaints.filter(c => c.studentId === studentId || c.studentIdNumber === studentId);
  },
  
  async create(studentId: string, data: InsertComplaint): Promise<Complaint> {
    await delay(600);
    const student = mockStudents.find(s => s.id === studentId);
    if (!student) throw new Error("Student not found");
    
    complaintCounter++;
    const newComplaint: Complaint = {
      id: `c-${Date.now()}`,
      complaintId: `CMPL${String(complaintCounter).padStart(3, "0")}`,
      studentId,
      studentIdNumber: student.studentId,
      studentName: student.name,
      studentMobile: student.mobile,
      block: student.block,
      roomNumber: student.roomNumber || "",
      category: data.category,
      title: data.title,
      description: data.description,
      status: "new",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    complaints.unshift(newComplaint);
    return newComplaint;
  },
  
  async updateStatus(id: string, status: ComplaintStatus, adminNote?: string): Promise<Complaint> {
    await delay(500);
    const index = complaints.findIndex(c => c.id === id);
    if (index === -1) throw new Error("Complaint not found");
    
    complaints[index] = {
      ...complaints[index],
      status,
      adminNote: adminNote || complaints[index].adminNote,
      updatedAt: new Date().toISOString(),
    };
    return complaints[index];
  },
  
  async getStats(): Promise<{ new: number; inProgress: number; resolved: number; total: number }> {
    await delay(300);
    return {
      new: complaints.filter(c => c.status === "new").length,
      inProgress: complaints.filter(c => c.status === "in_progress").length,
      resolved: complaints.filter(c => c.status === "resolved").length,
      total: complaints.length,
    };
  },
};
