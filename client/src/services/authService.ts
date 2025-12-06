import type { AuthUser, UserRole, Block } from "@shared/schema";
import { mockStudents, mockWardens } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const authService = {
  async login(email: string, password: string, role: UserRole): Promise<AuthUser> {
    await delay(800);
    
    if (role === "admin") {
      if (email === "admin@hostel.edu" && password === "admin123") {
        return {
          id: "admin-1",
          email: "admin@hostel.edu",
          role: "admin",
          name: "System Administrator",
          mobile: "9999999999",
        };
      }
      throw new Error("Invalid admin credentials");
    }
    
    if (role === "warden") {
      const warden = mockWardens.find(w => w.email === email);
      if (warden && password === "warden123") {
        return {
          id: warden.id,
          email: warden.email,
          role: "warden",
          name: warden.name,
          mobile: warden.mobile,
          block: warden.block,
        };
      }
      throw new Error("Invalid warden credentials");
    }
    
    if (role === "student") {
      const student = mockStudents.find(s => s.email === email && s.status === "active");
      if (student && password === "student123") {
        return {
          id: student.id,
          email: student.email,
          role: "student",
          name: student.name,
          mobile: student.mobile,
          block: student.block,
          studentId: student.studentId,
        };
      }
      throw new Error("Invalid student credentials");
    }
    
    throw new Error("Invalid role");
  },
  
  async logout(): Promise<void> {
    await delay(300);
  },
  
  async getCurrentUser(): Promise<AuthUser | null> {
    await delay(200);
    return null;
  },
};
