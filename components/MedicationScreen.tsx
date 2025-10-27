import React, { useState, useEffect } from 'react';
import { reminderService } from '../services/reminderService';
import { Medication, User, Language } from '../types';
import { t } from '../services/i18n';
import Button from './common/Button';
import Spinner from './common/Spinner';
import Modal from './common/Modal';

interface MedicationScreenProps {
  user: User;
  language: Language;
}

const MedicationScreen: React.FC<MedicationScreenProps> = ({ user, language }) => {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form state
  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [times, setTimes] = useState<string[]>(['']);

  useEffect(() => {
    if (Notification.permission !== 'granted') {
      Notification.requestPermission();
    }
    loadMedications();
  }, [user.uid]);

  const loadMedications = async () => {
    setIsLoading(true);
    const userMeds = await reminderService.fetchMedications(user.uid);
    setMedications(userMeds);
    setIsLoading(false);
  };
  
  const handleTimeChange = (index: number, value: string) => {
    const newTimes = [...times];
    newTimes[index] = value;
    setTimes(newTimes);
  };

  const addTimeInput = () => setTimes([...times, '']);
  const removeTimeInput = (index: number) => {
    if (times.length > 1) {
      setTimes(times.filter((_, i) => i !== index));
    }
  };

  const resetForm = () => {
    setName('');
    setDosage('');
    setTimes(['']);
  };

  const handleAddMedication = async (e: React.FormEvent) => {
    e.preventDefault();
    const validTimes = times.filter(t => t.match(/^([01]\d|2[0-3]):([0-5]\d)$/));
    if (!name || validTimes.length === 0) {
      alert(t('medicationFormError', language));
      return;
    }

    await reminderService.addMedication(user.uid, { name, dosage, times: validTimes });
    loadMedications();
    setIsModalOpen(false);
    resetForm();
  };

  const handleToggleEnabled = async (med: Medication) => {
    const updatedMed = await reminderService.updateMedication(user.uid, med.id, { enabled: !med.enabled });
    if (updatedMed) {
      setMedications(medications.map(m => m.id === med.id ? updatedMed : m));
    }
  };

  const handleDelete = async (medId: string) => {
    if (window.confirm(t('confirmDeleteMedication', language))) {
      await reminderService.deleteMedication(user.uid, medId);
      setMedications(medications.filter(m => m.id !== medId));
    }
  };
  
  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-800">{t('myMedications', language)}</h1>
        
        <Button onClick={() => { resetForm(); setIsModalOpen(true); }} fullWidth>{t('addNewMedication', language)}</Button>

        {isLoading ? <div className="flex justify-center p-8"><Spinner className="w-10 h-10 text-blue-600" /></div> : (
        <div className="space-y-4">
            {medications.length === 0 ? (
                <p className="text-center text-gray-500 py-4">{t('noMedications', language)}</p>
            ) : (
                medications.map(med => (
                    <div key={med.id} className={`p-4 rounded-lg shadow-sm transition-all ${med.enabled ? 'bg-white' : 'bg-gray-100 opacity-60'}`}>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className={`font-bold text-lg ${med.enabled ? 'text-gray-800' : 'text-gray-500'}`}>{med.name}</p>
                                {med.dosage && <p className="text-sm text-gray-500">{med.dosage}</p>}
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {med.times.map(time => <span key={time} className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded-full">{time}</span>)}
                                </div>
                            </div>
                            <div className="flex items-center space-x-2">
                                <button onClick={() => handleToggleEnabled(med)} className={`w-12 h-6 rounded-full p-1 transition-colors ${med.enabled ? 'bg-green-500' : 'bg-gray-300'}`}>
                                    <span className={`block w-4 h-4 rounded-full bg-white transform transition-transform ${med.enabled ? 'translate-x-6 rtl:-translate-x-6' : 'translate-x-0'}`}/>
                                </button>
                                <button onClick={() => handleDelete(med.id)} className="text-gray-400 hover:text-red-500 font-bold text-xl">&times;</button>
                            </div>
                        </div>
                    </div>
                ))
            )}
        </div>
        )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={t('addMedication', language)}>
        <form onSubmit={handleAddMedication} className="space-y-4">
            <input type="text" placeholder={t('medicationNamePlaceholder', language)} value={name} onChange={e => setName(e.target.value)} className="w-full p-3 border rounded-lg" required/>
            <input type="text" placeholder={t('dosagePlaceholder', language)} value={dosage} onChange={e => setDosage(e.target.value)} className="w-full p-3 border rounded-lg"/>
            
            <div className="space-y-2">
                <label className="font-medium">{t('reminderTimes', language)}</label>
                {times.map((time, index) => (
                    <div key={index} className="flex items-center gap-2">
                        <input type="time" value={time} onChange={e => handleTimeChange(index, e.target.value)} className="w-full p-3 border rounded-lg" required/>
                        <button type="button" onClick={() => removeTimeInput(index)} className="text-red-500 text-2xl font-bold">&times;</button>
                    </div>
                ))}
                <Button type="button" variant="secondary" onClick={addTimeInput} fullWidth>{t('addAnotherTime', language)}</Button>
            </div>
            
            <div className="flex gap-2 pt-4">
                <Button type="submit" fullWidth>{t('save', language)}</Button>
            </div>
        </form>
      </Modal>
    </div>
  );
};

export default MedicationScreen;