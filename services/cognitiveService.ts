import { CognitiveExerciseLog } from '../types';

const getCognitiveLogKey = (userId: string) => `alzheimerAppCognitiveLog_${userId}`;

const getLogs = (userId: string): CognitiveExerciseLog[] => {
  try {
    const logsJson = localStorage.getItem(getCognitiveLogKey(userId));
    return logsJson ? JSON.parse(logsJson) : [];
  } catch (e) {
    console.error("Failed to parse cognitive logs from localStorage", e);
    return [];
  }
};

const saveLogs = (userId: string, logs: CognitiveExerciseLog[]) => {
  localStorage.setItem(getCognitiveLogKey(userId), JSON.stringify(logs));
};

export const cognitiveService = {
  logExercise: async (
    userId: string,
    data: Omit<CognitiveExerciseLog, 'id' | 'date'>
  ): Promise<CognitiveExerciseLog> => {
    return new Promise((resolve) => {
      const logs = getLogs(userId);
      const newLog: CognitiveExerciseLog = {
        id: new Date().getTime().toString(),
        date: new Date().toISOString().split('T')[0],
        ...data,
      };
      logs.push(newLog);
      saveLogs(userId, logs);
      resolve(newLog);
    });
  },

  getLogsForPeriod: async (userId: string, startDate: string, endDate: string): Promise<CognitiveExerciseLog[]> => {
    return new Promise((resolve) => {
      const logs = getLogs(userId);
      const filteredLogs = logs.filter(log => log.date >= startDate && log.date <= endDate);
      resolve(filteredLogs);
    });
  },
};
