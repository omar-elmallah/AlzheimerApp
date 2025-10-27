import { DailyHealthSummary } from '../types';

const getHealthKey = (userId: string) => `alzheimerAppHealthData_${userId}`;

const generateInitialData = (): DailyHealthSummary[] => {
    const data: DailyHealthSummary[] = [];
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(today.getDate() - i);
        data.push({
            date: date.toISOString().split('T')[0],
            steps: Math.floor(Math.random() * (6000 - 1500 + 1)) + 1500, // 1500 to 6000 steps
            sleepHours: parseFloat((Math.random() * (8.5 - 4.5) + 4.5).toFixed(1)), // 4.5 to 8.5 hours
            avgHeartRate: Math.floor(Math.random() * (85 - 60 + 1)) + 60, // 60 to 85 bpm
        });
    }
    return data;
};

const getHealthData = (userId: string): DailyHealthSummary[] => {
  try {
    const healthJson = localStorage.getItem(getHealthKey(userId));
    if (healthJson) {
        return JSON.parse(healthJson);
    }
    const initialData = generateInitialData();
    saveHealthData(userId, initialData);
    return initialData;
  } catch (e) {
    console.error("Failed to parse health data from localStorage", e);
    return [];
  }
};

const saveHealthData = (userId: string, data: DailyHealthSummary[]) => {
  localStorage.setItem(getHealthKey(userId), JSON.stringify(data));
};

export const healthService = {
  fetchWeeklySummary: async (userId: string): Promise<DailyHealthSummary[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(getHealthData(userId));
      }, 500);
    });
  },

  getLatestMetrics: async (userId: string): Promise<{ today: DailyHealthSummary | null, liveHeartRate: number }> => {
    return new Promise((resolve) => {
      const data = getHealthData(userId);
      const todayData = data.find(d => d.date === new Date().toISOString().split('T')[0]) || (data.length > 0 ? data[data.length - 1] : null);
      const liveHeartRate = todayData
        ? todayData.avgHeartRate + Math.floor(Math.random() * 11) - 5 // Simulate +/- 5 bpm fluctuation
        : 70;
      resolve({ today: todayData, liveHeartRate });
    });
  },

  addHealthData: async (userId: string, newData: Omit<DailyHealthSummary, 'date'>): Promise<DailyHealthSummary[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const data = getHealthData(userId);
        const todayStr = new Date().toISOString().split('T')[0];
        
        const todayIndex = data.findIndex(d => d.date === todayStr);

        if (todayIndex !== -1) {
            // Update today's data
            data[todayIndex] = { date: todayStr, ...newData };
        } else {
            // Add new data for today
            data.push({ date: todayStr, ...newData });
        }
        
        // Ensure we only keep the last 7 days
        if (data.length > 7) {
            data.shift();
        }

        saveHealthData(userId, data);
        resolve(data);
      }, 300);
    });
  },
};