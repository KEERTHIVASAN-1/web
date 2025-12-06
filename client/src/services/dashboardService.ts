import type { AdminDashboardStats, WardenDashboardStats, StudentDashboardStats, MonthlyChartData, Block } from "@shared/schema";
import { mockAdminDashboardStats, getWardenDashboardStats, getStudentDashboardStats, mockMonthlyChartData } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const dashboardService = {
  async getAdminStats(): Promise<AdminDashboardStats> {
    await delay(500);
    return { ...mockAdminDashboardStats };
  },
  
  async getWardenStats(block: Block): Promise<WardenDashboardStats> {
    await delay(500);
    return getWardenDashboardStats(block);
  },
  
  async getStudentStats(studentId: string): Promise<StudentDashboardStats | null> {
    await delay(500);
    return getStudentDashboardStats(studentId);
  },
  
  async getMonthlyChartData(): Promise<MonthlyChartData[]> {
    await delay(400);
    return [...mockMonthlyChartData];
  },
};
