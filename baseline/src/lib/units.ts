export const KG_PER_LB = 0.45359237;

export function lbToKg(lb: number): number {
  return lb * KG_PER_LB;
}

export function kgToLb(kg: number): number {
  return kg / KG_PER_LB;
}

export function displayWeight(kg: number, unit: "lb" | "kg"): number {
  const value = unit === "lb" ? kgToLb(kg) : kg;
  return Math.round(value * 10) / 10;
}

export function parseUnit(value: string): "lb" | "kg" {
  return value === "kg" ? "kg" : "lb";
}

export function todayStamp(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function shiftStamp(stamp: string, days: number): string {
  const [year, month, day] = stamp.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  date.setDate(date.getDate() + days);
  return todayStamp(date);
}

export function isDateStamp(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
