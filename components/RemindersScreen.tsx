import React, { useState, useEffect } from 'react';
import { socialReminderService } from '../services/socialReminderService';
import { SocialReminder, User, AlertState, EncouragementMessage, Language } from '../types';
import { t } from '../services/i18n';
import Button from './common/Button';
import Spinner from './common/Spinner';
import Modal from './common/Modal';
import Alert from './common/Alert';
import HeartIcon from './icons/HeartIcon';
import TrashIcon from './icons/TrashIcon';

interface RemindersScreenProps {
  user: User;
  language: Language;
}

const ReminderCard: React.FC<{
    reminder: SocialReminder, 
    onAcknowledge: (id: string) => void,
    onSnooze: (id: string) => void,
    language: Language,
}> = ({ reminder, onAcknowledge, onSnooze, language }) => {
    const isPast = new Date(reminder.date) < new Date();
    const locale = language === 'ar' ? 'ar-EG' : 'en-US';
    return (
        <div className={`p-4 rounded-lg shadow-sm flex items-center space-x-4 rtl:space-x-reverse transition-all ${reminder.status === 'acknowledged' ? 'bg-green-50 opacity-70' : 'bg-white'}`}>
            <img src={reminder.imageUrl} alt={reminder.personName} className="w-16 h-16 rounded-full object-cover flex-shrink-0" />
            <div className="flex-1">
                <p className="font-bold text-gray-800">{reminder.title}</p>
                <p className="text-sm text-gray-500">{new Date(reminder.date).toLocaleString(locale, { dateStyle: 'medium', timeStyle: 'short' })}</p>
                <p className={`text-xs font-semibold px-2 py-0.5 rounded-full inline-block mt-1 ${
                    reminder.status === 'acknowledged' ? 'bg-green-200 text-green-800' : isPast ? 'bg-gray-200 text-gray-800' : 'bg-blue-200 text-blue-800'
                }`}>
                    {reminder.status === 'acknowledged' ? t('acknowledged', language) : isPast ? t('past', language) : t('upcoming', language)}
                </p>
            </div>
            {reminder.status === 'pending' && !isPast && (
                <div className="flex flex-col sm:flex-row gap-2">
                    <Button onClick={() => onSnooze(reminder.id)} variant="secondary" className="!px-3 !py-2 text-sm">{t('snooze', language)}</Button>
                    {/* FIX: Changed translation key from 'acknowledge' to 'acknowledged' to match available keys. */}
                    <Button onClick={() => onAcknowledge(reminder.id)} className="!px-3 !py-2 text-sm">{t('acknowledged', language)}</Button>
                </div>
            )}
        </div>
    );
};

const RemindersScreen: React.FC<RemindersScreenProps> = ({ user, language }) => {
  const [reminders, setReminders] = useState<SocialReminder[]>([]);
  const [personalMessages, setPersonalMessages] = useState<EncouragementMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);
  
  // State for adding personal messages
  const [newPersonalMessage, setNewPersonalMessage] = useState('');

  // State for editing personal messages
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingMessage, setEditingMessage] = useState<EncouragementMessage | null>(null);
  const [editedMessageText, setEditedMessageText] = useState('');
  
  // Form state for new reminder
  const [newReminder, setNewReminder] = useState<Partial<Omit<SocialReminder, 'id' | 'status' | 'interactionCount'>>>({
      type: 'visit',
      title: '',
      personName: '',
      date: '',
      imageUrl: ''
  });

  const loadData = async () => {
    setIsLoading(true);
    const [userReminders, userMessages] = await Promise.all([
      socialReminderService.fetchReminders(user.uid),
      socialReminderService.fetchCustomEncouragementMessages(user.uid),
    ]);
    setReminders(userReminders);
    setPersonalMessages(userMessages);
    setIsLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user.uid]);


  const handleAcknowledge = async (id: string) => {
    setAlert(null);
    const reminderToUpdate = reminders.find(r => r.id === id);
    if (!reminderToUpdate) return;
    
    try {
        const newInteractionCount = reminderToUpdate.interactionCount + 1;
        const updatedReminder = await socialReminderService.updateReminder(user.uid, id, { 
            status: 'acknowledged',
            interactionCount: newInteractionCount
        });

        if (updatedReminder) {
            setReminders(reminders.map(r => r.id === id ? updatedReminder : r));
            
            let encouragingMessage = t('greatJobRemembering', language);
            if (newInteractionCount > 1) {
                encouragingMessage = t('rememberedXTimes', language, { count: newInteractionCount.toString() });
            }

            setAlert({ message: encouragingMessage, type: 'success'});
            setTimeout(() => setAlert(null), 4000); // Longer timeout for the message
        }
    } catch (error) {
        setAlert({ message: t('couldNotUpdateReminder', language), type: 'error'});
    }
  };

  const handleSnooze = async (id: string) => {
    setAlert(null);
    const reminderToUpdate = reminders.find(r => r.id === id);
    if (!reminderToUpdate) return;

    try {
        const snoozedDate = new Date(new Date(reminderToUpdate.date).getTime() + 15 * 60000); // Add 15 minutes
        const updatedReminder = await socialReminderService.updateReminder(user.uid, id, {
            date: snoozedDate.toISOString()
        });
        
        await socialReminderService.removeNotifiedId(user.uid, id);

        if (updatedReminder) {
            const updatedList = reminders.map(r => r.id === id ? updatedReminder : r);
            updatedList.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
            setReminders(updatedList);
            
            setAlert({ message: t('reminderSnoozed', language), type: 'success'});
            setTimeout(() => setAlert(null), 3000);
        }
    } catch (error) {
        setAlert({ message: t('couldNotSnooze', language), type: 'error'});
    }
  };

  const handleInputChange = (field: keyof typeof newReminder, value: string) => {
      setNewReminder(prev => ({...prev, [field]: value}));
  }
  
  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminder.title || !newReminder.date || !newReminder.personName) {
        setAlert({ message: t('fillAllFields', language), type: 'error'});
        return;
    }
    
    await socialReminderService.addReminder(user.uid, {
        type: newReminder.type || 'event',
        title: newReminder.title,
        personName: newReminder.personName,
        date: new Date(newReminder.date).toISOString(),
        imageUrl: newReminder.imageUrl || `https://picsum.photos/seed/${newReminder.title.replace(/\s/g, '')}/200`,
    });
    
    await loadData();
    setIsModalOpen(false);
    setNewReminder({ type: 'visit', title: '', personName: '', date: '', imageUrl: '' });
  };

  const handleAddPersonalMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPersonalMessage.trim()) return;
    await socialReminderService.addEncouragementMessage(user.uid, newPersonalMessage);
    setNewPersonalMessage('');
    await loadData();
  };
  
  const handleDeletePersonalMessage = async (id: string) => {
    if (window.confirm(t('confirmDeleteMessage', language))) {
        await socialReminderService.deleteEncouragementMessage(user.uid, id);
        setAlert({ message: t('reminderDeleted', language), type: 'success' });
        setTimeout(() => setAlert(null), 3000);
        await loadData();
    }
  };

  const handleClearAllPersonalMessages = async () => {
    if (personalMessages.length > 0 && window.confirm(t('confirmClearAllPersonal', language))) {
        await socialReminderService.deleteAllEncouragementMessages(user.uid);
        setAlert({ message: t('allPersonalRemindersCleared', language), type: 'success' });
        setTimeout(() => setAlert(null), 3000);
        await loadData();
    }
  };

  const handleOpenEditModal = (message: EncouragementMessage) => {
    setEditingMessage(message);
    setEditedMessageText(message.text);
    setIsEditModalOpen(true);
  };
  
  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingMessage(null);
    setEditedMessageText('');
  };

  const handleUpdatePersonalMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editedMessageText.trim() || !editingMessage) return;

    await socialReminderService.updateEncouragementMessage(user.uid, editingMessage.id, editedMessageText);
    await loadData();
    handleCloseEditModal();
  };
  
  const now = new Date();
  const upcomingReminders = reminders.filter(r => new Date(r.date) >= now);
  const pastReminders = reminders.filter(r => new Date(r.date) < now);

  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-800">{t('remindersAndVisits', language)}</h1>
        
        {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}

        <Button onClick={() => setIsModalOpen(true)} fullWidth>{t('addNewSocialReminder', language)}</Button>
        
        {isLoading ? <div className="flex justify-center p-8"><Spinner className="w-10 h-10 text-blue-600" /></div> : (
        <div className="space-y-6">
            <div>
                <h2 className="text-xl font-bold text-gray-700 mb-3">{t('upcoming', language)}</h2>
                {upcomingReminders.length > 0 ? (
                    <div className="space-y-3">
                        {upcomingReminders.map(r => <ReminderCard key={r.id} reminder={r} onAcknowledge={handleAcknowledge} onSnooze={handleSnooze} language={language} />)}
                    </div>
                ) : (
                    <div className="text-center text-gray-500 py-4 bg-gray-50 rounded-lg">
                        <p>{t('noUpcomingReminders', language)}</p> 
                        <p className="text-sm">{t('scheduleAVisit', language)}</p>
                    </div>
                )}
            </div>
             <div>
                <h2 className="text-xl font-bold text-gray-700 mb-3">{t('pastAndAcknowledged', language)}</h2>
                {pastReminders.length > 0 ? (
                    <div className="space-y-3">
                        {pastReminders.map(r => <ReminderCard key={r.id} reminder={r} onAcknowledge={handleAcknowledge} onSnooze={handleSnooze} language={language} />)}
                    </div>
                ) : (
                    <p className="text-center text-gray-500 py-4 bg-gray-50 rounded-lg">{t('noPastReminders', language)}</p>
                )}
            </div>
            <div>
                <h2 className="flex items-center gap-2 text-xl font-bold text-gray-700 mb-3 pt-6 border-t">
                    <HeartIcon />
                    {t('personalReminders', language)}
                </h2>
                <p className="text-sm text-gray-500 mb-3">{t('personalRemindersDescription', language)}</p>
                <form onSubmit={handleAddPersonalMessage} className="flex items-center gap-2 mb-3">
                    <input
                        type="text"
                        value={newPersonalMessage}
                        onChange={e => setNewPersonalMessage(e.target.value)}
                        placeholder={t('personalReminderPlaceholder', language)}
                        className="flex-1 w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    />
                    <Button type="submit" className="!py-3 !px-4">{t('add', language)}</Button>
                </form>

                {personalMessages.length > 0 ? (
                    <div className="space-y-2">
                        {personalMessages.map(msg => (
                            <div key={msg.id} className="p-3 bg-yellow-50 rounded-lg shadow-sm flex items-center justify-between group">
                                <p className="text-yellow-900">{msg.text}</p>
                                <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                     <button onClick={() => handleOpenEditModal(msg)} className="p-2 text-gray-500 hover:text-blue-600" aria-label={t('editMessage', language)}>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                                    </button>
                                    <button onClick={() => handleDeletePersonalMessage(msg.id)} className="p-2 text-gray-500 hover:text-red-500" aria-label={t('deleteMessage', language)}>
                                        <TrashIcon className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-gray-500 py-4 bg-gray-50 rounded-lg">
                        <p>{t('noPersonalReminders', language)}</p>
                    </div>
                )}
                {personalMessages.length > 0 && (
                    <Button onClick={handleClearAllPersonalMessages} variant="danger" fullWidth className="!py-2 !text-sm mt-4">
                        {t('clearAllPersonal', language)}
                    </Button>
                )}
            </div>
        </div>
        )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={t('addNewSocialReminder', language)}>
        <form onSubmit={handleAddReminder} className="space-y-4">
            <input type="text" placeholder={t('titlePlaceholder', language)} value={newReminder.title || ''} onChange={e => handleInputChange('title', e.target.value)} className="w-full p-3 border rounded-lg" required/>
            <input type="text" placeholder={t('personName', language)} value={newReminder.personName || ''} onChange={e => handleInputChange('personName', e.target.value)} className="w-full p-3 border rounded-lg" required/>
            <input type="datetime-local" value={newReminder.date || ''} onChange={e => handleInputChange('date', e.target.value)} className="w-full p-3 border rounded-lg" required/>
            <input type="text" placeholder={t('imageUrlOptional', language)} value={newReminder.imageUrl || ''} onChange={e => handleInputChange('imageUrl', e.target.value)} className="w-full p-3 border rounded-lg" />
            <select value={newReminder.type} onChange={e => handleInputChange('type', e.target.value as 'visit' | 'birthday' | 'event')} className="w-full p-3 border rounded-lg bg-white appearance-none border-gray-300">
                <option value="visit">{t('visit', language)}</option>
                <option value="event">{t('event', language)}</option>
                <option value="birthday">{t('birthday', language)}</option>
            </select>
            <div className="flex gap-2 pt-4">
                <Button type="submit" fullWidth>{t('saveReminder', language)}</Button>
            </div>
        </form>
      </Modal>

      <Modal isOpen={isEditModalOpen} onClose={handleCloseEditModal} title={t('editPersonalReminder', language)}>
        <form onSubmit={handleUpdatePersonalMessage} className="space-y-4">
            <textarea
                value={editedMessageText}
                onChange={(e) => setEditedMessageText(e.target.value)}
                className="w-full p-3 border rounded-lg h-28 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows={3}
                required
            />
            <div className="flex gap-2 pt-4">
                <Button type="submit" fullWidth>{t('saveChanges', language)}</Button>
                <Button type="button" variant="secondary" onClick={handleCloseEditModal}>{t('cancel', language)}</Button>
            </div>
        </form>
      </Modal>
    </div>
  );
};

export default RemindersScreen;