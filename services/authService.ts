import { User } from '../types';

const USERS_KEY = 'alzheimerAppUsers';
const SESSION_KEY = 'alzheimerAppSession';

const getUsers = (): User[] => {
  try {
    const usersJson = localStorage.getItem(USERS_KEY);
    return usersJson ? JSON.parse(usersJson) : [];
  } catch (e) {
    return [];
  }
};

const saveUsers = (users: User[]) => {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

// In a real app, use a library like bcrypt.js. This is a placeholder.
const hashPassword = (password: string) => `hashed_${password}`; 

export const authService = {
  register: async (email: string, password: string): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = getUsers();
        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
          return reject({ code: 'auth/email-already-in-use' });
        }
        
        const newUser: User = {
          uid: new Date().getTime().toString(),
          email,
          password: hashPassword(password),
          displayName: email.split('@')[0], // Default display name
          photoURL: `https://i.pravatar.cc/150?u=${email}`, // Default avatar
          emailVerified: true, // Auto-verified for local auth
          age: undefined,
          healthStatus: 'Not set',
          emergencyContacts: [],
          medicalInfo: {},
          smartwatchSettings: {
            deviceName: 'Not Paired',
            connectionStatus: 'Disconnected',
            syncOptions: {
                steps: true,
                heartRate: true,
                sleep: false,
            },
            autoSync: true,
          }
        };
        
        users.push(newUser);
        saveUsers(users);
        resolve(newUser);
      }, 500);
    });
  },

  login: async (email: string, password: string): Promise<User> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const users = getUsers();
        const user = users.find(u => u.email === email);
        
        if (!user || user.password !== hashPassword(password)) {
          return reject({ code: 'auth/invalid-credential' });
        }
        
        localStorage.setItem(SESSION_KEY, JSON.stringify(user));
        resolve(user);
      }, 500);
    });
  },

  logout: async (): Promise<void> => {
    return new Promise((resolve) => {
      localStorage.removeItem(SESSION_KEY);
      resolve();
    });
  },

  getCurrentUser: (): User | null => {
    try {
      const sessionJson = localStorage.getItem(SESSION_KEY);
      return sessionJson ? JSON.parse(sessionJson) : null;
    } catch (e) {
      return null;
    }
  },

  updateProfile: async (userId: string, updates: Partial<User>): Promise<User> => {
     return new Promise((resolve, reject) => {
      setTimeout(() => {
        let users = getUsers();
        const userIndex = users.findIndex(u => u.uid === userId);
        
        if (userIndex === -1) {
          return reject({ code: 'auth/user-not-found' });
        }
        
        const updatedUser = { ...users[userIndex], ...updates };
        users[userIndex] = updatedUser;
        saveUsers(users);

        const sessionUser = authService.getCurrentUser();
        if (sessionUser && sessionUser.uid === userId) {
            localStorage.setItem(SESSION_KEY, JSON.stringify(updatedUser));
        }

        resolve(updatedUser);
      }, 500);
    });
  },
  
  sendPasswordResetEmail: async (email: string): Promise<void> => {
    return new Promise((resolve, reject) => {
        setTimeout(() => {
            const users = getUsers();
            const userExists = users.some(u => u.email === email);
            if (userExists) {
                console.log(`(Simulation) Password reset email sent to: ${email}`);
                resolve();
            } else {
                // To prevent email enumeration, we resolve even if the user doesn't exist,
                // mimicking real-world behavior.
                console.log(`(Simulation) If an account for ${email} exists, a reset link has been sent.`);
                resolve();
            }
        }, 500);
    });
  }
};