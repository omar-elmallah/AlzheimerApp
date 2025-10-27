import React, { useState, useEffect } from 'react';
import { User, Tab, Mood, EncouragementMessage, Medication, MedicationLog, AlertState, Language } from '../types';
import { t } from '../services/i18n';
import { reminderService } from '../services/reminderService';
import { moodService } from '../services/moodService';
import { socialReminderService } from '../services/socialReminderService';
import { medicationLogService } from '../services/medicationLogService';
import MedsIcon from './icons/MedsIcon';
import ChatIcon from './icons/ChatIcon';
import ActivitiesIcon from './icons/ActivitiesIcon';
import { HappyIcon, CalmIcon, AnxiousIcon, SadIcon } from './icons/MoodIcons';
import PillIcon from './icons/PillIcon';
import ClockIcon from './icons/ClockIcon';
import DropletIcon from './icons/DropletIcon';
import NoteIcon from './icons/NoteIcon';
import PlusIcon from './icons/PlusIcon';
import Button from './common/Button';
import Alert from './common/Alert';
import TrashIcon from './icons/TrashIcon';
import SnoozeIcon from './icons/SnoozeIcon';

interface HomeScreenProps {
  user: User;
  onNavigate: (tab: Tab) => void;
  language: Language;
}

const PatientOverviewCard: React.FC<{user: User; language: Language}> = ({ user, language }) => (
    <div className="bg-white p-4 rounded-xl shadow-sm flex items-center space-x-4 rtl:space-x-reverse">
        <img
            src={user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`}
            alt="Profile"
            className="w-20 h-20 rounded-full object-cover border-4 border-blue-100"
        />
        <div>
            <h1 className="text-2xl font-bold text-gray-800">{t('hiUser', language, { name: user.displayName || t('user', language) })}</h1>
            <p className="text-gray-500">{user.age ? t('yearsOld', language, { age: user.age }) : t('ageNotSet', language)}</p>
            <p className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded-full inline-block mt-1">{user.healthStatus || t('statusNotSet', language)}</p>
        </div>
    </div>
);

const MoodTracker: React.FC<{ user: User; language: Language }> = ({ user, language }) => {
    const [todaysMood, setTodaysMood] = useState<Mood | null>(null);

    useEffect(() => {
        const fetchMood = async () => {
            const mood = await moodService.getTodaysMood(user.uid);
            setTodaysMood(mood);
        };
        fetchMood();
    }, [user.uid]);

    const handleMoodSelect = async (mood: Mood) => {
        await moodService.logMood(user.uid, mood);
        setTodaysMood(mood);
    };

    const moodOptions: {mood: Mood, icon: React.ReactNode, color: string, label: string}[] = [
        { mood: 'happy', icon: <HappyIcon className="w-8 h-8"/>, color: 'text-green-500', label: t('happy', language) },
        { mood: 'calm', icon: <CalmIcon className="w-8 h-8"/>, color: 'text-yellow-500', label: t('calm', language) },
        { mood: 'anxious', icon: <AnxiousIcon className="w-8 h-8"/>, color: 'text-orange-500', label: t('anxious', language) },
        { mood: 'sad', icon: <SadIcon className="w-8 h-8"/>, color: 'text-blue-500', label: t('sad', language) },
    ];

    return (
        <div>
            <h2 className="text-xl font-bold text-gray-700 mb-3">{t('howAreYouFeeling', language)}</h2>
            <div className="bg-white p-4 rounded-xl shadow-sm flex justify-around">
                {moodOptions.map(({mood, icon, color, label}) => (
                    <button 
                        key={mood}
                        onClick={() => handleMoodSelect(mood)}
                        className={`p-3 rounded-full transition-all duration-200 ${todaysMood === mood ? `bg-blue-100 ${color}` : 'text-gray-400 hover:bg-gray-100'}`}
                        aria-label={label}
                    >
                        {icon}
                    </button>
                ))}
            </div>
        </div>
    );
};

interface TodaysDose extends Medication {
    scheduledTime: string;
    log?: MedicationLog;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ user, onNavigate, language }) => {
  const [todaysDoses, setTodaysDoses] = useState<TodaysDose[]>([]);
  const [personalNotes, setPersonalNotes] = useState<EncouragementMessage[]>([]);
  const [newNote, setNewNote] = useState('');
  const [showAddNote, setShowAddNote] = useState(false);
  const [alertState, setAlertState] = useState<AlertState | null>(null);

  const fetchData = async () => {
    const todayStr = new Date().toISOString().split('T')[0];
    const [meds, notes, logs] = await Promise.all([
        reminderService.fetchMedications(user.uid),
        socialReminderService.fetchCustomEncouragementMessages(user.uid),
        medicationLogService.getLogsForDate(user.uid, todayStr)
    ]);
    
    const doses: TodaysDose[] = meds
        .filter(m => m.enabled)
        .flatMap(m => m.times.map(time => {
            const log = logs.find(l => l.medicationId === m.id && l.scheduledTime === time);
            return { ...m, scheduledTime: time, log };
        }))
        .sort((a,b) => a.scheduledTime.localeCompare(b.scheduledTime));

    setTodaysDoses(doses);
    setPersonalNotes(notes);
  };

  useEffect(() => {
    const interval = setInterval(fetchData, 5000); // Refresh every 5 seconds for real-time feel
    fetchData(); // Initial fetch
    return () => clearInterval(interval);
  }, [user.uid]);

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newNote.trim()) {
        await socialReminderService.addEncouragementMessage(user.uid, newNote);
        setNewNote('');
        setShowAddNote(false);
        await fetchData();
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (window.confirm(t('confirmDeleteNote', language))) {
        await socialReminderService.deleteEncouragementMessage(user.uid, noteId);
        setAlertState({ message: t('noteDeleted', language), type: 'success' });
        setTimeout(() => setAlertState(null), 3000);
        await fetchData();
    }
  };
  
  const handleClearAllNotes = async () => {
    if (personalNotes.length > 0 && window.confirm(t('confirmClearAllNotes', language))) {
        await socialReminderService.deleteAllEncouragementMessages(user.uid);
        setAlertState({ message: t('allNotesCleared', language), type: 'success' });
        setTimeout(() => setAlertState(null), 3000);
        await fetchData();
    }
  };
  
  const handleMarkAsTaken = async (dose: TodaysDose) => {
    await medicationLogService.logDose(user.uid, dose, 'taken');
    const messages: string[] = t('greatJobMessages', language).split('|');
    const randomMessage = messages[Math.floor(Math.random() * messages.length)];
    setAlertState({ message: randomMessage, type: 'success' });
    setTimeout(() => setAlertState(null), 3000);
    await fetchData(); 
  };

  const handleSnooze = async (dose: TodaysDose) => {
    await medicationLogService.snoozeDose(user.uid, dose, 15); // Snooze for 15 minutes
    setAlertState({ message: t('snoozedMessage', language, { name: dose.name }), type: 'success' });
    setTimeout(() => setAlertState(null), 3000);
    await fetchData();
  };

  const handleSkip = async (dose: TodaysDose) => {
    if (window.confirm(t('confirmSkipDose', language, { name: dose.name }))) {
        await medicationLogService.logDose(user.uid, dose, 'skipped');
        await fetchData();
    }
  };
  
  const totalDosesToday = todaysDoses.filter(d => d.log?.status !== 'skipped').length;
  const takenDosesToday = todaysDoses.filter(d => d.log?.status === 'taken').length;
  const adherenceProgress = totalDosesToday > 0 ? (takenDosesToday / totalDosesToday) * 100 : 0;
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';

  return (
    <div className="space-y-6 animate-fade-in">
      <PatientOverviewCard user={user} language={language} />
      {alertState && <div className="my-2"><Alert message={alertState.message} type={alertState.type} onClose={() => setAlertState(null)} /></div>}
      <MoodTracker user={user} language={language} />

      <div>
        <h2 className="text-xl font-bold text-gray-700 mb-3 flex items-center gap-2">
            <MedsIcon className="w-6 h-6 text-blue-500" /> {t('todaysMedications', language)}
        </h2>
        
        <div className="bg-white p-4 rounded-xl shadow-sm mb-4">
            <div className="flex justify-between items-center mb-2">
                <p className="font-semibold text-gray-700">{t('todaysAdherence', language)}</p>
                <p className="font-bold text-blue-600">{t('dosesTaken', language, { taken: takenDosesToday, total: totalDosesToday })}</p>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div className="bg-green-500 h-2.5 rounded-full transition-all duration-500" style={{width: `${adherenceProgress}%`}}></div>
            </div>
        </div>

        <div className="space-y-3">
          {todaysDoses.length > 0 ? (
            todaysDoses.map((dose) => {
              const baseClasses = "p-4 rounded-xl shadow-sm animate-fade-in transition-all duration-300";
              let statusClasses = 'bg-white';
              let statusText = null;
              let actionButtons = null;

              if (dose.log) {
                  switch (dose.log.status) {
                      case 'taken':
                          statusClasses = 'bg-green-50';
                          statusText = <p className="font-bold text-green-600">{t('taken', language)} ✔</p>;
                          break;
                      case 'missed':
                          statusClasses = 'bg-red-50 opacity-70';
                          statusText = <p className="font-bold text-red-600">{t('missed', language)}</p>;
                          break;
                      case 'skipped':
                           statusClasses = 'bg-gray-100 opacity-60';
                           statusText = <p className="font-bold text-gray-500">{t('skipped', language)}</p>;
                           break;
                      case 'snoozed':
                           statusClasses = 'bg-yellow-50';
                           statusText = <p className="font-bold text-yellow-600">{t('snoozed', language)}</p>;
                           actionButtons = <Button onClick={() => handleMarkAsTaken(dose)} className="!py-2 !px-3 text-sm mt-2 w-full">{t('markAsTaken', language)}</Button>;
                           break;
                  }
              } else {
                  actionButtons = (
                    <div className="flex items-center justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
                      <Button onClick={() => handleMarkAsTaken(dose)} className="!py-2 !px-3 text-sm flex-1">{t('take', language)}</Button>
                      <Button onClick={() => handleSnooze(dose)} variant="secondary" className="!p-2.5" aria-label={t('snooze', language)}><SnoozeIcon /></Button>
                      <Button onClick={() => handleSkip(dose)} variant="secondary" className="!p-2.5" aria-label={t('skip', language)}><TrashIcon /></Button>
                    </div>
                  );
              }

              return (
              <div key={`${dose.id}-${dose.scheduledTime}`} className={`${baseClasses} ${statusClasses}`}>
                <div className="flex items-start">
                    <div className="flex-grow">
                      <p className="font-bold text-lg text-gray-800">{dose.name}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-600 mt-1">
                          {dose.dosage && <span className="flex items-center gap-1"><DropletIcon className="w-4 h-4"/> {dose.dosage}</span>}
                          <span className="flex items-center gap-1 font-semibold text-blue-700"><ClockIcon className="w-4 h-4"/>{dose.scheduledTime}</span>
                      </div>
                    </div>
                    <div className="flex-shrink-0 ms-2 text-end">
                        {statusText}
                        {dose.log && <p className="text-xs text-gray-400">{t('atTime', language)} {new Date(dose.log.loggedAt).toLocaleTimeString(locale, {hour: '2-digit', minute:'2-digit'})}</p>}
                    </div>
                </div>
                {actionButtons}
              </div>
            )})
          ) : (
            <div onClick={() => onNavigate('MEDS')} className="text-center bg-gray-50 p-6 rounded-lg cursor-pointer hover:bg-gray-100 transition">
              <p className="text-gray-500 text-lg">💊</p>
              <p className="text-gray-500 mt-1">{t('noMedicationsToday', language)}</p>
              <p className="text-blue-600 font-semibold text-sm">{t('tapToAddMedication', language)}</p>
            </div>
          )}
           <Button onClick={() => onNavigate('MEDS')} fullWidth variant="secondary" className="mt-4 !bg-blue-50 !text-blue-700 hover:!bg-blue-100">
                <PlusIcon className="w-5 h-5 me-2"/> {t('manageAllMedications', language)}
            </Button>
        </div>
      </div>
      
      <div>
        <h2 className="text-xl font-bold text-gray-700 mb-3 flex items-center gap-2">
          <NoteIcon className="w-6 h-6 text-yellow-600" /> {t('personalNotes', language)}
        </h2>
        <div className="bg-yellow-50 p-4 rounded-xl shadow-sm space-y-3">
            {personalNotes.length > 0 && (
                <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pe-2">
                    {personalNotes.map(note => (
                        <div key={note.id} className="bg-white p-3 rounded-lg flex justify-between items-center group">
                            <p className="text-gray-700">“{note.text}”</p>
                            <button onClick={() => handleDeleteNote(note.id)} className="text-gray-400 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-opacity" aria-label={t('deleteNote', language)}>
                                <TrashIcon className="w-5 h-5" />
                            </button>
                        </div>
                    ))}
                </div>
            )}
             {showAddNote ? (
                <form onSubmit={handleAddNote} className="space-y-2">
                    <textarea 
                        value={newNote}
                        onChange={(e) => setNewNote(e.target.value)}
                        placeholder={t('notePlaceholder', language)}
                        className="w-full p-2 border rounded-lg h-20 focus:ring-2 focus:ring-yellow-400"
                        autoFocus
                    />
                    <div className="flex gap-2">
                        <Button type="submit" className="!py-2 !px-4 text-sm">{t('saveNote', language)}</Button>
                        <Button type="button" variant="secondary" className="!py-2 !px-4 text-sm" onClick={() => setShowAddNote(false)}>{t('cancel', language)}</Button>
                    </div>
                </form>
            ) : (
                <Button onClick={() => setShowAddNote(true)} variant="secondary" fullWidth className="!bg-yellow-100 !text-yellow-800 hover:!bg-yellow-200">
                    <PlusIcon className="w-5 h-5 me-2"/> {t('addNote', language)}
                </Button>
            )}
             {personalNotes.length > 0 && !showAddNote && (
                <Button onClick={handleClearAllNotes} variant="danger" className="!py-2 !text-sm mt-2 w-full">{t('clearAllNotes', language)}</Button>
            )}
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;