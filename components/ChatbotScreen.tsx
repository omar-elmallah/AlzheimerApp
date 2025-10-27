import React, { useState, useEffect, useRef } from 'react';
import { ChatMessage, User, Language } from '../types';
import { t } from '../services/i18n';
import { chatbotService } from '../services/chatbotService';
import Button from './common/Button';

interface ChatbotScreenProps {
  user: User;
  language: Language;
}

const ChatbotScreen: React.FC<ChatbotScreenProps> = ({ user, language }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [isBotTyping, setIsBotTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const loadMessages = async () => {
            const storedMessages = await chatbotService.fetchMessages(user.uid);
            if (storedMessages.length > 0) {
                setMessages(storedMessages);
            } else {
                setMessages([
                    {
                        id: new Date().getTime().toString(),
                        text: "Hello! I am the Alzheimer's Assistant. How can I help? You can type a question or use one of the quick options below.",
                        sender: 'bot',
                        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    }
                ]);
            }
        };
        loadMessages();
    }, [user.uid]);

    useEffect(() => {
        // Scroll to the bottom whenever messages change
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isBotTyping]);

    useEffect(() => {
        if (messages.length > 0) {
            chatbotService.saveMessages(user.uid, messages);
        }
    }, [messages, user.uid]);

    const handleSendMessage = (text: string) => {
        const userMessage: ChatMessage = {
            id: new Date().getTime().toString(),
            text,
            sender: 'user',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages(prev => [...prev, userMessage]);

        setIsBotTyping(true);
        setTimeout(() => {
            const botResponseText = chatbotService.getResponse(text);
            const botMessage: ChatMessage = {
                id: (new Date().getTime() + 1).toString(),
                text: botResponseText,
                sender: 'bot',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            };
            setMessages(prev => [...prev, botMessage]);
            setIsBotTyping(false);
        }, 1000 + Math.random() * 500); // Simulate bot "thinking"
    };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (inputValue.trim()) {
            handleSendMessage(inputValue);
            setInputValue('');
        }
    };

    const quickQuestions = [
        t('quickQuestion1', language),
        t('quickQuestion2', language),
        t('quickQuestion3', language),
        t('quickQuestion4', language),
    ];

    return (
        <div className="w-full max-w-md mx-auto flex flex-col h-full animate-fade-in">
            <h1 className="text-3xl font-bold text-gray-800 mb-4 text-center">{t('chatbotTitle', language)}</h1>
            
            <div className="flex-1 overflow-y-auto bg-gray-50 p-4 rounded-lg space-y-4 custom-scrollbar">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex items-end gap-2 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        {msg.sender === 'bot' && <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-lg font-bold flex-shrink-0">A</div>}
                        <div className={`max-w-xs md:max-w-sm p-3 rounded-2xl ${msg.sender === 'user' ? 'bg-blue-600 text-white ltr:rounded-br-none rtl:rounded-bl-none' : 'bg-white text-gray-800 ltr:rounded-bl-none rtl:rounded-br-none shadow-sm'}`}>
                            <p className="text-base">{msg.text}</p>
                            <p className={`text-xs mt-1 ${msg.sender === 'user' ? 'text-blue-200' : 'text-gray-400'}`}>{msg.timestamp}</p>
                        </div>
                    </div>
                ))}
                {isBotTyping && (
                     <div className="flex items-end gap-2 justify-start">
                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center text-white text-lg font-bold flex-shrink-0">A</div>
                        <div className="p-3 rounded-2xl bg-white text-gray-800 ltr:rounded-bl-none rtl:rounded-br-none shadow-sm">
                            <div className="flex items-center gap-1">
                                <span className="w-2 h-2 bg-gray-300 rounded-full animate-pulse"></span>
                                <span className="w-2 h-2 bg-gray-300 rounded-full animate-pulse [animation-delay:0.2s]"></span>
                                <span className="w-2 h-2 bg-gray-300 rounded-full animate-pulse [animation-delay:0.4s]"></span>
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            <div className="pt-4">
                 <div className="flex flex-wrap gap-2 mb-3 justify-center">
                    {quickQuestions.map(q => <button key={q} onClick={() => handleSendMessage(q)} className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-full text-sm hover:bg-blue-200 transition-colors">{q}</button>)}
                </div>
                <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={e => setInputValue(e.target.value)}
                        placeholder={t('typeAMessage', language)}
                        className="flex-1 w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <Button type="submit" className="!py-3 !px-4">{t('send', language)}</Button>
                </form>
            </div>
        </div>
    );
};

export default ChatbotScreen;