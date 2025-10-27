import { Mood, MoodLog } from '../types';

const getMoodLogKey = (userId: string) => `alzheimerAppMoodLog_${userId}`;

const getLogs = (userId:string): MoodLog[] => {
  try {
    const logsJson = localStorage.getItem(getMoodLogKey(userId));
    return logsJson ? JSON.parse(logsJson) : [];
  } catch (e) {
    console.error("Failed to parse mood logs from localStorage", e);
    return [];
  }
};

const saveLogs = (userId: string, logs: MoodLog[]) => {
  localStorage.setItem(getMoodLogKey(userId), JSON.stringify(logs));
};

export const moodService = {
  logMood: async (userId: string, mood: Mood): Promise<MoodLog> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const logs = getLogs(userId);
        const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
        
        // Remove today's existing log if any, to allow changing mood
        const filteredLogs = logs.filter(log => log.date !== today);
        
        const newLog: MoodLog = {
          id: new Date().getTime().toString(),
          mood,
          date: today,
        };
        filteredLogs.push(newLog);
        saveLogs(userId, filteredLogs);
        resolve(newLog);
      }, 300);
    });
  },

  getTodaysMood: async (userId: string): Promise<Mood | null> => {
    return new Promise((resolve) => {
        const logs = getLogs(userId);
        const today = new Date().toISOString().split('T')[0];
        const todaysLog = logs.find(log => log.date === today);
        resolve(todaysLog ? todaysLog.mood : null);
    });
  },

  getMoodsForPeriod: async (userId: string, startDate: string, endDate: string): Promise<MoodLog[]> => {
    return new Promise((resolve) => {
      const logs = getLogs(userId);
      const filteredLogs = logs.filter(log => log.date >= startDate && log.date <= endDate);
      resolve(filteredLogs);
    });
  },
};