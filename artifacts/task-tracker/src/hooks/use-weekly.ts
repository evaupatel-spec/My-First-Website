import { useState, useEffect } from 'react';

export type DayKey = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

export const DAYS: { key: DayKey; label: string; short: string }[] = [
  { key: 'monday',    label: 'Monday',    short: 'Mon' },
  { key: 'tuesday',  label: 'Tuesday',   short: 'Tue' },
  { key: 'wednesday',label: 'Wednesday', short: 'Wed' },
  { key: 'thursday', label: 'Thursday',  short: 'Thu' },
  { key: 'friday',   label: 'Friday',    short: 'Fri' },
  { key: 'saturday', label: 'Saturday',  short: 'Sat' },
  { key: 'sunday',   label: 'Sunday',    short: 'Sun' },
];

export interface CheckItem {
  id: string;
  text: string;
  checked: boolean;
}

export type WeekData = Record<DayKey, CheckItem[]>;

function getWeekKey(date: Date): string {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d.toISOString().slice(0, 10);
}

function emptyWeek(): WeekData {
  return {
    monday: [], tuesday: [], wednesday: [], thursday: [],
    friday: [], saturday: [], sunday: [],
  };
}

const STORAGE_KEY = 'weekly-checklist-v1';

interface StoredData {
  weekKey: string;
  data: WeekData;
}

export function useWeekly() {
  const weekKey = getWeekKey(new Date());

  const [weekData, setWeekData] = useState<WeekData>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return emptyWeek();
      const stored: StoredData = JSON.parse(raw);
      if (stored.weekKey === weekKey) return stored.data;
      return emptyWeek();
    } catch {
      return emptyWeek();
    }
  });

  useEffect(() => {
    const stored: StoredData = { weekKey, data: weekData };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  }, [weekData, weekKey]);

  const addItem = (day: DayKey, text: string) => {
    if (!text.trim()) return;
    setWeekData(prev => ({
      ...prev,
      [day]: [...prev[day], { id: crypto.randomUUID(), text: text.trim(), checked: false }],
    }));
  };

  const toggleItem = (day: DayKey, id: string) => {
    setWeekData(prev => ({
      ...prev,
      [day]: prev[day].map(item =>
        item.id === id ? { ...item, checked: !item.checked } : item
      ),
    }));
  };

  const deleteItem = (day: DayKey, id: string) => {
    setWeekData(prev => ({
      ...prev,
      [day]: prev[day].filter(item => item.id !== id),
    }));
  };

  return { weekData, addItem, toggleItem, deleteItem };
}
