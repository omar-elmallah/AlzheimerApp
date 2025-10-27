import { Medication } from '../types';

const getMedicationsKey = (userId: string) => `alzheimerAppMedications_${userId}`;

const getMedications = (userId:string): Medication[] => {
  try {
    const medicationsJson = localStorage.getItem(getMedicationsKey(userId));
    return medicationsJson ? JSON.parse(medicationsJson) : [];
  } catch (e) {
    console.error("Failed to parse medications from localStorage", e);
    return [];
  }
};

const saveMedications = (userId: string, medications: Medication[]) => {
  localStorage.setItem(getMedicationsKey(userId), JSON.stringify(medications));
};

export const reminderService = {
  fetchMedications: async (userId: string): Promise<Medication[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const medications = getMedications(userId);
        resolve(medications);
      }, 300);
    });
  },
  
  addMedication: async (userId: string, medData: Omit<Medication, 'id' | 'enabled'>): Promise<Medication> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const medications = getMedications(userId);
        const newMedication: Medication = {
          ...medData,
          id: new Date().getTime().toString(),
          enabled: true,
        };
        medications.push(newMedication);
        saveMedications(userId, medications);
        resolve(newMedication);
      }, 300);
    });
  },

  updateMedication: async (userId: string, medId: string, updates: Partial<Medication>): Promise<Medication | null> => {
     return new Promise((resolve, reject) => {
      setTimeout(() => {
        let medications = getMedications(userId);
        const medIndex = medications.findIndex(r => r.id === medId);
        
        if (medIndex === -1) {
          return reject(new Error("Medication not found"));
        }
        
        const updatedMedication = { ...medications[medIndex], ...updates };
        medications[medIndex] = updatedMedication;
        saveMedications(userId, medications);
        resolve(updatedMedication);
      }, 300);
    });
  },

  deleteMedication: async (userId: string, medId: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let medications = getMedications(userId);
        const filteredMedications = medications.filter(r => r.id !== medId);
        saveMedications(userId, filteredMedications);
        resolve();
      }, 300);
    });
  },
  
  getTodaysReminders: async (userId: string): Promise<{medication: Medication, time: string}[]> => {
    return new Promise((resolve) => {
        const medications = getMedications(userId);
        const now = new Date();
        const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        
        const upcomingReminders = medications
            .filter(med => med.enabled)
            .flatMap(med => med.times.map(time => ({ medication: med, time })))
            .filter(reminder => reminder.time >= currentTime)
            .sort((a, b) => a.time.localeCompare(b.time));
            
        resolve(upcomingReminders);
    });
  }
};
