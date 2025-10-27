import { Medication, MedicationLog } from '../types';

const getMedicationLogKey = (userId: string) => `alzheimerAppMedicationLogs_${userId}`;
const getSnoozedDosesKey = (userId: string) => `alzheimerAppSnoozedDoses_${userId}`;

interface SnoozedDose {
    logId: string;
    medicationName: string;
    snoozedUntil: number; // timestamp
}

const getLogs = (userId: string): MedicationLog[] => {
  try {
    const logsJson = localStorage.getItem(getMedicationLogKey(userId));
    return logsJson ? JSON.parse(logsJson) : [];
  } catch (e) {
    console.error("Failed to parse medication logs from localStorage", e);
    return [];
  }
};

const saveLogs = (userId: string, logs: MedicationLog[]) => {
  localStorage.setItem(getMedicationLogKey(userId), JSON.stringify(logs));
};

const getSnoozedDoses = (userId: string): SnoozedDose[] => {
    try {
        const snoozedJson = localStorage.getItem(getSnoozedDosesKey(userId));
        return snoozedJson ? JSON.parse(snoozedJson) : [];
    } catch (e) { return []; }
};

const saveSnoozedDoses = (userId: string, snoozedDoses: SnoozedDose[]) => {
    localStorage.setItem(getSnoozedDosesKey(userId), JSON.stringify(snoozedDoses));
};


const toYYYYMMDD = (date: Date): string => date.toISOString().split('T')[0];

export interface WeeklyAdherenceReport {
    startDate: string;
    endDate: string;
    medicationStats: {
        [medicationName: string]: {
            total: number;
            taken: number;
        }
    };
    missedDoses: MedicationLog[];
    dailyPercentages: { date: string, percentage: number }[];
}


export const medicationLogService = {
    logDose: async (userId: string, medication: {id: string, name: string, dosage: string, scheduledTime: string}, status: 'taken' | 'skipped' | 'snoozed'): Promise<MedicationLog> => {
        return new Promise((resolve) => {
            const logs = getLogs(userId);
            const todayStr = toYYYYMMDD(new Date());

            const existingLogIndex = logs.findIndex(log => 
                log.date === todayStr &&
                log.medicationId === medication.id &&
                log.scheduledTime === medication.scheduledTime
            );

            const newLog: MedicationLog = {
                id: existingLogIndex > -1 ? logs[existingLogIndex].id : new Date().getTime().toString(),
                medicationId: medication.id,
                medicationName: medication.name,
                dosage: medication.dosage,
                date: todayStr,
                scheduledTime: medication.scheduledTime,
                status: status,
                loggedAt: new Date().toISOString()
            };

            if (existingLogIndex > -1) {
                logs[existingLogIndex] = newLog;
            } else {
                logs.push(newLog);
            }
            
            saveLogs(userId, logs);
            resolve(newLog);
        });
    },

    snoozeDose: async (userId: string, dose: {id: string, name: string, dosage: string, scheduledTime: string}, minutes: number): Promise<void> => {
        const snoozedLog = await medicationLogService.logDose(userId, dose, 'snoozed');
        const snoozedDoses = getSnoozedDoses(userId);
        
        const existingSnoozeIndex = snoozedDoses.findIndex(s => s.logId === snoozedLog.id);
        const newSnooze: SnoozedDose = {
            logId: snoozedLog.id,
            medicationName: snoozedLog.medicationName,
            snoozedUntil: new Date().getTime() + minutes * 60 * 1000
        };

        if (existingSnoozeIndex > -1) {
            snoozedDoses[existingSnoozeIndex] = newSnooze;
        } else {
            snoozedDoses.push(newSnooze);
        }
        
        saveSnoozedDoses(userId, snoozedDoses);
    },

    checkSnoozedDoses: async (userId: string): Promise<SnoozedDose[]> => {
        return new Promise((resolve) => {
            let snoozedDoses = getSnoozedDoses(userId);
            const now = new Date().getTime();
            
            const dueSnoozes = snoozedDoses.filter(s => now >= s.snoozedUntil);
            const remainingSnoozes = snoozedDoses.filter(s => now < s.snoozedUntil);
            
            if (dueSnoozes.length > 0) {
                saveSnoozedDoses(userId, remainingSnoozes);
            }
            
            resolve(dueSnoozes);
        });
    },


    getLogsForDate: async (userId: string, date: string): Promise<MedicationLog[]> => {
        return new Promise((resolve) => {
            const logs = getLogs(userId);
            resolve(logs.filter(log => log.date === date));
        });
    },

    checkForMissedDoses: async (userId: string, allMedications: Medication[]): Promise<void> => {
        return new Promise((resolve) => {
            const logs = getLogs(userId);
            const now = new Date();
            const todayStr = toYYYYMMDD(now);
            const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

            const todaysEnabledMeds = allMedications.filter(m => m.enabled);

            todaysEnabledMeds.forEach(med => {
                med.times.forEach(time => {
                    const [hour, minute] = time.split(':').map(Number);
                    const scheduledDateTime = new Date();
                    scheduledDateTime.setHours(hour, minute, 0, 0);

                    const timeDiffHours = (now.getTime() - scheduledDateTime.getTime()) / (1000 * 60 * 60);

                    if (time < currentTime && timeDiffHours > 2) {
                         const logExists = logs.some(log => 
                            log.date === todayStr &&
                            log.medicationId === med.id &&
                            log.scheduledTime === time
                        );

                        if (!logExists) {
                            const missedLog: MedicationLog = {
                                id: `${med.id}-${todayStr}-${time}`,
                                medicationId: med.id,
                                medicationName: med.name,
                                dosage: med.dosage,
                                date: todayStr,
                                scheduledTime: time,
                                status: 'missed',
                                loggedAt: new Date().toISOString()
                            };
                            logs.push(missedLog);
                        }
                    }
                });
            });

            saveLogs(userId, logs);
            resolve();
        });
    },

    getWeeklyAdherenceReport: async(userId: string, allMedications: Medication[]): Promise<WeeklyAdherenceReport> => {
        return new Promise((resolve) => {
            const logs = getLogs(userId);
            const today = new Date();
            const endDate = toYYYYMMDD(today);
            const startDate = toYYYYMMDD(new Date(today.setDate(today.getDate() - 6)));
            
            const weeklyLogs = logs.filter(log => log.date >= startDate && log.date <= endDate);
            
            const report: WeeklyAdherenceReport = {
                startDate,
                endDate,
                medicationStats: {},
                missedDoses: weeklyLogs.filter(log => log.status === 'missed'),
                dailyPercentages: []
            };

            const medicationMap = new Map(allMedications.map(m => [m.id, m]));

            for(let i=0; i < 7; i++) {
                const date = new Date(startDate);
                date.setDate(date.getDate() + i);
                const dateStr = toYYYYMMDD(date);

                const scheduledDosesForDay = allMedications
                    .filter(m => m.enabled)
                    .flatMap(m => m.times.map(t => ({med: m, time: t})));

                const logsForDay = weeklyLogs.filter(l => l.date === dateStr);
                
                const totalDoses = scheduledDosesForDay.length;
                const takenDoses = logsForDay.filter(l => l.status === 'taken').length;
                
                report.dailyPercentages.push({
                    date: dateStr,
                    percentage: totalDoses > 0 ? Math.round((takenDoses / totalDoses) * 100) : 100
                });
            }

             allMedications.forEach(med => {
                if(med.enabled) {
                    report.medicationStats[med.name] = { total: med.times.length * 7, taken: 0 };
                }
             });

             weeklyLogs.forEach(log => {
                if(log.status === 'taken') {
                    const med = medicationMap.get(log.medicationId);
                    if(med && report.medicationStats[med.name]) {
                        report.medicationStats[med.name].taken++;
                    }
                }
             });

            resolve(report);
        });
    }
};
