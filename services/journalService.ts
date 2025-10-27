import { JournalEntry } from '../types';

const getJournalKey = (userId: string) => `alzheimerAppJournal_${userId}`;

const getEntries = (userId:string): JournalEntry[] => {
  try {
    const entriesJson = localStorage.getItem(getJournalKey(userId));
    return entriesJson ? JSON.parse(entriesJson) : [];
  } catch (e) {
    console.error("Failed to parse journal entries from localStorage", e);
    return [];
  }
};

const saveEntries = (userId: string, entries: JournalEntry[]) => {
  localStorage.setItem(getJournalKey(userId), JSON.stringify(entries));
};

export const journalService = {
  fetchEntries: async (userId: string): Promise<JournalEntry[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const entries = getEntries(userId);
        // Sort by date descending
        resolve(entries.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      }, 300);
    });
  },
  
  addEntry: async (userId: string, text: string): Promise<JournalEntry> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const entries = getEntries(userId);
        const newEntry: JournalEntry = {
          text,
          id: new Date().getTime().toString(),
          date: new Date().toISOString(),
        };
        entries.push(newEntry);
        saveEntries(userId, entries);
        resolve(newEntry);
      }, 300);
    });
  },

  deleteEntry: async (userId: string, entryId: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let entries = getEntries(userId);
        const filteredEntries = entries.filter(r => r.id !== entryId);
        saveEntries(userId, filteredEntries);
        resolve();
      }, 300);
    });
  },
};
