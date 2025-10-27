import { SocialReminder, EncouragementMessage } from '../types';

const getRemindersKey = (userId: string) => `alzheimerAppSocialReminders_${userId}`;

const getSampleReminders = (): SocialReminder[] => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const nextWeek = new Date(now);
    nextWeek.setDate(now.getDate() + 7);
    const twoWeeks = new Date(now);
    twoWeeks.setDate(now.getDate() + 14);

    return [
        { id: '1', type: 'visit', title: 'Visit from Sarah', personName: 'Sarah', date: new Date(now.getTime() + 2 * 60 * 60 * 1000).toISOString(), imageUrl: 'https://i.pravatar.cc/150?u=sarah', status: 'pending', interactionCount: 0 },
        { id: '2', type: 'birthday', title: "John's Birthday", personName: 'John', date: tomorrow.toISOString(), imageUrl: 'https://i.pravatar.cc/150?u=john', status: 'pending', interactionCount: 2 },
        { id: '3', type: 'event', title: 'Family Picnic', personName: 'Family', date: nextWeek.toISOString(), imageUrl: 'https://picsum.photos/seed/picnic/200', status: 'pending', interactionCount: 0 },
        { id: '4', type: 'visit', title: 'Lunch with Emily', personName: 'Emily', date: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000).toISOString(), imageUrl: 'https://i.pravatar.cc/150?u=emily', status: 'acknowledged', interactionCount: 5 },
        { id: '5', type: 'event', title: "Doctor's Appointment", personName: 'Dr. Smith', date: twoWeeks.toISOString(), imageUrl: 'https://picsum.photos/seed/doctor/200', status: 'pending', interactionCount: 0 },
        { id: '6', type: 'birthday', title: "Anna's Birthday", personName: 'Anna', date: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000).toISOString(), imageUrl: 'https://i.pravatar.cc/150?u=anna', status: 'acknowledged', interactionCount: 3 },
    ];
};

const getReminders = (userId:string): SocialReminder[] => {
  try {
    const remindersJson = localStorage.getItem(getRemindersKey(userId));
    if (remindersJson) {
        return JSON.parse(remindersJson);
    }
    // If no reminders, initialize with sample data
    const sample = getSampleReminders();
    saveReminders(userId, sample);
    return sample;
  } catch (e) {
    console.error("Failed to parse reminders from localStorage", e);
    return [];
  }
};

const saveReminders = (userId: string, reminders: SocialReminder[]) => {
  localStorage.setItem(getRemindersKey(userId), JSON.stringify(reminders));
};


// --- Encouragement Service Logic ---

const getEncouragementMessagesKey = (userId: string) => `alzheimerAppEncouragement_${userId}`;

const getCustomEncouragementMessages = (userId: string): EncouragementMessage[] => {
  try {
    const messagesJson = localStorage.getItem(getEncouragementMessagesKey(userId));
    return messagesJson ? JSON.parse(messagesJson) : [];
  } catch (e) {
    console.error("Failed to parse encouragement messages from localStorage", e);
    return [];
  }
};

const saveCustomEncouragementMessages = (userId: string, messages: EncouragementMessage[]) => {
  localStorage.setItem(getEncouragementMessagesKey(userId), JSON.stringify(messages));
};

export const socialReminderService = {
  fetchReminders: async (userId: string): Promise<SocialReminder[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const reminders = getReminders(userId);
        resolve(reminders.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()));
      }, 300);
    });
  },
  
  addReminder: async (userId: string, reminderData: Omit<SocialReminder, 'id' | 'status' | 'interactionCount'>): Promise<SocialReminder> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const reminders = getReminders(userId);
        const newReminder: SocialReminder = {
          ...reminderData,
          id: new Date().getTime().toString(),
          status: 'pending',
          interactionCount: 0,
        };
        reminders.push(newReminder);
        saveReminders(userId, reminders);
        resolve(newReminder);
      }, 300);
    });
  },

  updateReminder: async (userId: string, reminderId: string, updates: Partial<SocialReminder>): Promise<SocialReminder | null> => {
     return new Promise((resolve, reject) => {
      setTimeout(() => {
        let reminders = getReminders(userId);
        const reminderIndex = reminders.findIndex(r => r.id === reminderId);
        
        if (reminderIndex === -1) {
          return reject(new Error("Reminder not found"));
        }
        
        const updatedReminder = { ...reminders[reminderIndex], ...updates };
        reminders[reminderIndex] = updatedReminder;
        saveReminders(userId, reminders);
        resolve(updatedReminder);
      }, 300);
    });
  },

  deleteReminder: async (userId: string, reminderId: string): Promise<void> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let reminders = getReminders(userId);
        const filteredReminders = reminders.filter(r => r.id !== reminderId);
        saveReminders(userId, filteredReminders);
        resolve();
      }, 300);
    });
  },

  removeNotifiedId: async (userId: string, reminderId: string): Promise<void> => {
    return new Promise((resolve) => {
        const notifiedKey = `alzheimerAppNotified_${userId}`;
        const notifiedIds: string[] = JSON.parse(localStorage.getItem(notifiedKey) || '[]');
        const updatedIds = notifiedIds.filter(id => id !== reminderId);
        localStorage.setItem(notifiedKey, JSON.stringify(updatedIds));
        resolve();
    });
  },
  
  checkAndNotifyForDueReminders: async (userId: string): Promise<void> => {
    if (Notification.permission !== 'granted') return;

    const reminders = getReminders(userId);
    const now = new Date();
    const notifiedKey = `alzheimerAppNotified_${userId}`;
    const notifiedIds: string[] = JSON.parse(localStorage.getItem(notifiedKey) || '[]');
    
    reminders.forEach(reminder => {
      const reminderDate = new Date(reminder.date);
      const diffMinutes = (reminderDate.getTime() - now.getTime()) / (1000 * 60);

      if (reminder.status === 'pending' && diffMinutes > 0 && diffMinutes <= 15 && !notifiedIds.includes(reminder.id)) {
        new Notification('Upcoming Reminder', {
          body: `${reminder.title} is starting in about ${Math.round(diffMinutes)} minutes.`,
          icon: reminder.imageUrl,
          badge: '/logo.png' // Assuming a logo exists in public folder
        });
        notifiedIds.push(reminder.id);
      }
    });

    localStorage.setItem(notifiedKey, JSON.stringify(notifiedIds));
  },

  // --- Encouragement Service Methods ---

  fetchCustomEncouragementMessages: async (userId: string): Promise<EncouragementMessage[]> => {
    return new Promise((resolve) => {
      resolve(getCustomEncouragementMessages(userId));
    });
  },

  addEncouragementMessage: async (userId: string, text: string): Promise<EncouragementMessage> => {
    return new Promise((resolve) => {
      const customMessages = getCustomEncouragementMessages(userId);
      const newMessage: EncouragementMessage = {
        id: new Date().getTime().toString(),
        text,
        isDefault: false,
      };
      customMessages.push(newMessage);
      saveCustomEncouragementMessages(userId, customMessages);
      resolve(newMessage);
    });
  },

  updateEncouragementMessage: async (userId: string, messageId: string, newText: string): Promise<EncouragementMessage | null> => {
    return new Promise((resolve) => {
      const customMessages = getCustomEncouragementMessages(userId);
      const messageIndex = customMessages.findIndex(m => m.id === messageId);
      if (messageIndex === -1) {
        return resolve(null);
      }
      const updatedMessage = { ...customMessages[messageIndex], text: newText };
      customMessages[messageIndex] = updatedMessage;
      saveCustomEncouragementMessages(userId, customMessages);
      resolve(updatedMessage);
    });
  },

  deleteEncouragementMessage: async (userId: string, messageId: string): Promise<void> => {
    return new Promise((resolve) => {
      let customMessages = getCustomEncouragementMessages(userId);
      const filteredMessages = customMessages.filter(m => m.id !== messageId);
      saveCustomEncouragementMessages(userId, filteredMessages);
      resolve();
    });
  },

  deleteAllEncouragementMessages: async (userId: string): Promise<void> => {
    return new Promise((resolve) => {
      saveCustomEncouragementMessages(userId, []);
      resolve();
    });
  },

  getRandomEncouragementMessage: async (userId: string, userName: string): Promise<string> => {
    return new Promise((resolve) => {
        const custom = getCustomEncouragementMessages(userId);
        
        if (custom.length > 0) {
            const randomMessage = custom[Math.floor(Math.random() * custom.length)];
            resolve(randomMessage.text);
            return;
        }
        
        // If user has no custom messages, don't send a notification.
        resolve("");
    });
  }
};