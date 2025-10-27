import React, { useState, useEffect } from 'react';
import { journalService } from '../services/journalService';
import { JournalEntry, User, Language } from '../types';
import { t } from '../services/i18n';
import Button from './common/Button';
import Spinner from './common/Spinner';

interface JournalScreenProps {
  user: User;
  language: Language;
}

const JournalScreen: React.FC<JournalScreenProps> = ({ user, language }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [newEntryText, setNewEntryText] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    loadEntries();
  }, [user.uid]);

  const loadEntries = async () => {
    setIsLoading(true);
    const userEntries = await journalService.fetchEntries(user.uid);
    setEntries(userEntries);
    setIsLoading(false);
  };

  const handleAddEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEntryText.trim()) return;

    setIsAdding(true);
    await journalService.addEntry(user.uid, newEntryText);
    setNewEntryText('');
    await loadEntries();
    setIsAdding(false);
  };
  
  const handleDelete = async (entryId: string) => {
    if (window.confirm(t('confirmDeleteEntry', language))) {
      await journalService.deleteEntry(user.uid, entryId);
      setEntries(entries.filter(e => e.id !== entryId));
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-800">{t('myJournal', language)}</h1>
        
        <form onSubmit={handleAddEntry} className="space-y-3">
          <textarea
            value={newEntryText}
            onChange={(e) => setNewEntryText(e.target.value)}
            placeholder={t('journalPlaceholder', language)}
            className="w-full p-3 border rounded-lg h-28 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            rows={4}
          />
          <Button type="submit" loading={isAdding} fullWidth>{t('addJournalEntry', language)}</Button>
        </form>

        {isLoading ? <div className="flex justify-center p-8"><Spinner className="w-10 h-10 text-blue-600" /></div> : (
        <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-700">{t('pastEntries', language)}</h2>
            {entries.length === 0 ? (
                <p className="text-center text-gray-500 py-4">{t('noJournalEntries', language)}</p>
            ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar pe-2">
                {entries.map(entry => (
                    <div key={entry.id} className="p-4 bg-white rounded-lg shadow-sm">
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-gray-800 whitespace-pre-wrap">{entry.text}</p>
                                <p className="text-xs text-gray-400 mt-2">
                                    {new Date(entry.date).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US')}
                                </p>
                            </div>
                            <button onClick={() => handleDelete(entry.id)} className="text-gray-400 hover:text-red-500 font-bold text-xl ms-2 flex-shrink-0">&times;</button>
                        </div>
                    </div>
                ))}
                </div>
            )}
        </div>
        )}
    </div>
  );
};

export default JournalScreen;