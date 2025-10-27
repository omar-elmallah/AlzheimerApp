import { chatbotKnowledge } from './chatbotRules';
import { ChatMessage } from '../types';

const { rules, fallback } = chatbotKnowledge;

const getChatKey = (userId: string) => `alzheimerAppChatHistory_${userId}`;

const getResponse = (message: string): string => {
    const lowerCaseMessage = message.toLowerCase().trim();

    if (!lowerCaseMessage) {
        return "Please say something so I can help you.";
    }

    // Simple keyword matching
    for (const rule of rules) {
        for (const keyword of rule.keywords) {
            // Use word boundary to avoid partial matches (e.g. 'hi' in 'this')
            const regex = new RegExp(`\\b${keyword}\\b`, 'i');
            if (regex.test(lowerCaseMessage)) {
                return rule.answer;
            }
        }
    }

    // Determine language of fallback based on characters
    const arabicRegex = /[\u0600-\u06FF]/;
    if (arabicRegex.test(lowerCaseMessage)) {
        return fallback.ar;
    }
    
    return fallback.en;
};

const fetchMessages = async (userId: string): Promise<ChatMessage[]> => {
    return new Promise((resolve) => {
        try {
            const messagesJson = localStorage.getItem(getChatKey(userId));
            resolve(messagesJson ? JSON.parse(messagesJson) : []);
        } catch (e) {
            console.error("Failed to parse chat messages from localStorage", e);
            resolve([]);
        }
    });
};

const saveMessages = async (userId: string, messages: ChatMessage[]): Promise<void> => {
    return new Promise((resolve) => {
        try {
            localStorage.setItem(getChatKey(userId), JSON.stringify(messages));
        } catch (e) {
            console.error("Failed to save chat messages to localStorage", e);
        }
        resolve();
    });
};


export const chatbotService = {
  getResponse,
  fetchMessages,
  saveMessages,
};