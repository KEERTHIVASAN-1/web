import type { Notification, InsertNotification, Block, PaginatedResponse } from "@shared/schema";
import { mockNotifications } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let notifications = [...mockNotifications];

export const notificationService = {
  async getAll(params?: {
    page?: number;
    pageSize?: number;
    targetType?: string;
  }): Promise<PaginatedResponse<Notification>> {
    await delay(400);
    
    let filtered = [...notifications];
    
    if (params?.targetType) {
      filtered = filtered.filter(n => n.targetType === params.targetType);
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
  
  async getForStudent(studentId: string, block: Block): Promise<Notification[]> {
    await delay(400);
    return notifications.filter(n =>
      n.targetType === "all_students" ||
      (n.targetType === "block_students" && n.targetBlock === block) ||
      (n.targetType === "individual" && n.targetId === studentId)
    );
  },
  
  async getForWarden(wardenId: string, block: Block): Promise<Notification[]> {
    await delay(400);
    return notifications.filter(n =>
      n.targetType === "all_wardens" ||
      (n.targetType === "block_warden" && n.targetBlock === block)
    );
  },
  
  async create(data: InsertNotification, sentBy: string, sentByName: string): Promise<Notification> {
    await delay(600);
    
    const newNotification: Notification = {
      id: `n-${Date.now()}`,
      title: data.title,
      message: data.message,
      targetType: data.targetType,
      targetBlock: data.targetBlock,
      targetId: data.targetId,
      sentBy,
      sentByName,
      createdAt: new Date().toISOString(),
      read: false,
    };
    notifications.unshift(newNotification);
    return newNotification;
  },
  
  async markAsRead(id: string): Promise<Notification> {
    await delay(300);
    const index = notifications.findIndex(n => n.id === id);
    if (index === -1) throw new Error("Notification not found");
    
    notifications[index] = { ...notifications[index], read: true };
    return notifications[index];
  },
  
  async markAllAsRead(userId: string): Promise<void> {
    await delay(400);
    notifications = notifications.map(n => ({ ...n, read: true }));
  },
  
  async getUnreadCount(userId: string, block?: Block): Promise<number> {
    await delay(200);
    return notifications.filter(n => !n.read).length;
  },
};
