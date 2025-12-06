import type { MessMenuItem, InsertMessMenuItem, DayOfWeek, MealType, MessMenu } from "@shared/schema";
import { mockMessMenu } from "./mockData";

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

let messMenu = [...mockMessMenu];

export const messService = {
  async getAll(): Promise<MessMenuItem[]> {
    await delay(400);
    return [...messMenu];
  },
  
  async getWeeklyMenu(): Promise<MessMenu> {
    await delay(400);
    const menu: MessMenu = {};
    
    messMenu.forEach(item => {
      if (!menu[item.day]) {
        menu[item.day] = { breakfast: [], lunch: [], dinner: [] };
      }
      menu[item.day][item.mealType] = item.items;
    });
    
    return menu;
  },
  
  async getByDay(day: DayOfWeek): Promise<MessMenuItem[]> {
    await delay(300);
    return messMenu.filter(m => m.day === day);
  },
  
  async getToday(): Promise<MessMenuItem[]> {
    await delay(300);
    const days: DayOfWeek[] = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
    const today = days[new Date().getDay()];
    return messMenu.filter(m => m.day === today);
  },
  
  async update(day: DayOfWeek, mealType: MealType, items: string[]): Promise<MessMenuItem> {
    await delay(500);
    const index = messMenu.findIndex(m => m.day === day && m.mealType === mealType);
    
    if (index === -1) {
      const newItem: MessMenuItem = {
        id: `mm-${day}-${mealType}`,
        day,
        mealType,
        items,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      messMenu.push(newItem);
      return newItem;
    }
    
    messMenu[index] = {
      ...messMenu[index],
      items,
      updatedAt: new Date().toISOString(),
    };
    return messMenu[index];
  },
  
  async updateWeeklyMenu(menu: MessMenu): Promise<void> {
    await delay(600);
    
    Object.entries(menu).forEach(([day, meals]) => {
      Object.entries(meals).forEach(([mealType, items]) => {
        const index = messMenu.findIndex(m => m.day === day && m.mealType === mealType);
        if (index !== -1) {
          messMenu[index] = {
            ...messMenu[index],
            items: items as string[],
            updatedAt: new Date().toISOString(),
          };
        }
      });
    });
  },
};
