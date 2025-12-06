import type { Room, InsertRoom, Block, PaginatedResponse } from "@shared/schema";
import { mockRooms } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let rooms = [...mockRooms];

export const roomService = {
  async getAll(params?: {
    page?: number;
    pageSize?: number;
    block?: Block;
    search?: string;
  }): Promise<PaginatedResponse<Room>> {
    await delay(400);
    
    let filtered = [...rooms];
    
    if (params?.block) {
      filtered = filtered.filter(r => r.block === params.block);
    }
    
    if (params?.search) {
      const search = params.search.toLowerCase();
      filtered = filtered.filter(r => r.roomNumber.toLowerCase().includes(search));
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
  
  async getById(id: string): Promise<Room | null> {
    await delay(300);
    return rooms.find(r => r.id === id) || null;
  },
  
  async getByBlock(block: Block): Promise<Room[]> {
    await delay(400);
    return rooms.filter(r => r.block === block);
  },
  
  async getAvailable(block?: Block): Promise<Room[]> {
    await delay(400);
    let available = rooms.filter(r => r.occupied < r.capacity);
    if (block) available = available.filter(r => r.block === block);
    return available;
  },
  
  async create(data: InsertRoom): Promise<Room> {
    await delay(600);
    const existing = rooms.find(r => r.block === data.block && r.roomNumber === data.roomNumber);
    if (existing) throw new Error(`Room ${data.roomNumber} already exists in Block ${data.block}`);
    
    const newRoom: Room = {
      id: `r-${Date.now()}`,
      roomNumber: data.roomNumber,
      block: data.block,
      floor: data.floor,
      capacity: data.capacity,
      occupied: 0,
      createdAt: new Date().toISOString(),
    };
    rooms.push(newRoom);
    return newRoom;
  },
  
  async update(id: string, data: Partial<InsertRoom>): Promise<Room> {
    await delay(500);
    const index = rooms.findIndex(r => r.id === id);
    if (index === -1) throw new Error("Room not found");
    
    rooms[index] = { ...rooms[index], ...data };
    return rooms[index];
  },
  
  async updateOccupancy(id: string, occupied: number): Promise<Room> {
    await delay(300);
    const index = rooms.findIndex(r => r.id === id);
    if (index === -1) throw new Error("Room not found");
    
    rooms[index] = { ...rooms[index], occupied };
    return rooms[index];
  },
  
  async delete(id: string): Promise<void> {
    await delay(400);
    const index = rooms.findIndex(r => r.id === id);
    if (index === -1) throw new Error("Room not found");
    if (rooms[index].occupied > 0) throw new Error("Cannot delete room with students");
    rooms.splice(index, 1);
  },
};
