import type { Warden, InsertWarden, Block } from "@shared/schema";
import { mockWardens } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let wardens = [...mockWardens];

export const wardenService = {
  async getAll(): Promise<Warden[]> {
    await delay(400);
    return [...wardens];
  },
  
  async getById(id: string): Promise<Warden | null> {
    await delay(300);
    return wardens.find(w => w.id === id) || null;
  },
  
  async getByBlock(block: Block): Promise<Warden | null> {
    await delay(300);
    return wardens.find(w => w.block === block) || null;
  },
  
  async create(data: InsertWarden): Promise<Warden> {
    await delay(600);
    const existing = wardens.find(w => w.block === data.block);
    if (existing) throw new Error(`Block ${data.block} already has a warden assigned`);
    
    const newWarden: Warden = {
      id: `w-${Date.now()}`,
      userId: `wu-${Date.now()}`,
      name: data.name,
      email: data.email,
      mobile: data.mobile,
      block: data.block,
      createdAt: new Date().toISOString(),
    };
    wardens.push(newWarden);
    return newWarden;
  },
  
  async update(id: string, data: Partial<InsertWarden>): Promise<Warden> {
    await delay(500);
    const index = wardens.findIndex(w => w.id === id);
    if (index === -1) throw new Error("Warden not found");
    
    if (data.block && data.block !== wardens[index].block) {
      const existing = wardens.find(w => w.block === data.block && w.id !== id);
      if (existing) throw new Error(`Block ${data.block} already has a warden assigned`);
    }
    
    wardens[index] = { ...wardens[index], ...data };
    return wardens[index];
  },
  
  async delete(id: string): Promise<void> {
    await delay(400);
    const index = wardens.findIndex(w => w.id === id);
    if (index === -1) throw new Error("Warden not found");
    wardens.splice(index, 1);
  },
};
