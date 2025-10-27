import React, { useState, useEffect, useRef } from 'react';
import { User, EmergencyContact, MedicalInfo, Language } from '../types';
import { t } from '../services/i18n';
import Button from './common/Button';

interface EmergencyScreenProps {
  user: User;
  language: Language;
}

const MedicalIDCard: React.FC<{ medicalInfo?: MedicalInfo, language: Language }> = ({ medicalInfo, language }) => (
    <div className="p-4 bg-blue-50 rounded-lg border border-blue-200 text-start space-y-2">
        <h2 className="text-xl font-bold text-blue-800">{t('medicalId', language)}</h2>
        <p><strong>{t('bloodType', language)}:</strong> {medicalInfo?.bloodType || t('notApplicable', language)}</p>
        <p><strong>{t('allergies', language)}:</strong> {medicalInfo?.allergies || t('none', language)}</p>
        <p><strong>{t('conditions', language)}:</strong> {medicalInfo?.conditions || t('none', language)}</p>
    </div>
);

const EmergencyContactsList: React.FC<{ contacts?: EmergencyContact[], language: Language }> = ({ contacts, language }) => (
    <div className="p-4 bg-gray-50 rounded-lg border text-start space-y-2">
        <h2 className="text-xl font-bold text-gray-800">{t('emergencyContacts', language)}</h2>
        {contacts && contacts.length > 0 ? (
            <ul>
                {contacts.map(c => <li key={c.id} className="py-1"><strong>{c.name}:</strong> <a href={`tel:${c.phone}`} className="text-blue-600 hover:underline">{c.phone}</a></li>)}
            </ul>
        ) : <p className="text-gray-600">{t('noContactsConfigured', language)}</p>}
    </div>
);


const EmergencyScreen: React.FC<EmergencyScreenProps> = ({ user, language }) => {
  const [countdown, setCountdown] = useState<number | null>(null);
  const intervalRef = useRef<number | null>(null);

  const clearCountdown = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setCountdown(null);
  };

  useEffect(() => {
    if (countdown === 0) {
      clearCountdown();
      const contactNames = user.emergencyContacts?.map(c => c.name).join(', ') || t('yourEmergencyContacts', language);
      alert(`${t('emergencyAlertSent', language)}\n\n(Simulation) ${contactNames} have been notified for ${user.displayName}. Help is on the way.`);
      console.log(`Emergency alert triggered for ${user.displayName} at ${new Date().toISOString()}`);
    }
  }, [countdown, user, language]);

  // Cleanup on unmount
  useEffect(() => {
    return () => clearCountdown();
  }, []);

  const startEmergency = () => {
    if (countdown !== null) return;
    
    setCountdown(5);
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate([100, 50, 100, 50, 100, 50, 100]);
    }
    
    intervalRef.current = window.setInterval(() => {
      setCountdown(prev => (prev !== null ? prev - 1 : null));
    }, 1000);
  };

  const cancelEmergency = () => {
    clearCountdown();
    alert(t('emergencyAlertCancelled', language));
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 text-center animate-fade-in">
        <h1 className="text-3xl font-bold text-gray-800">{t('emergencyAssistance', language)}</h1>
        <p className="text-gray-600">{t('emergencyPrompt', language)}</p>
        
        <div className="relative flex items-center justify-center h-64">
            <button
              onClick={startEmergency}
              disabled={countdown !== null}
              className={`w-48 h-48 bg-red-500 text-white rounded-full flex items-center justify-center 
                         text-4xl font-bold shadow-2xl 
                         focus:outline-none focus:ring-4 focus:ring-red-300
                         transition-all duration-300 ease-in-out
                         ${countdown === null ? 'animate-pulse-red hover:scale-105' : 'bg-red-700'}`}
            >
              {countdown !== null ? countdown : t('sos', language).toUpperCase()}
            </button>
        </div>
        
        {countdown !== null ? (
            <Button onClick={cancelEmergency} variant="secondary" fullWidth>{t('cancelAlert', language)}</Button>
        ) : (
            <div className="space-y-4 pt-4 border-t">
                <MedicalIDCard medicalInfo={user.medicalInfo} language={language} />
                <EmergencyContactsList contacts={user.emergencyContacts} language={language} />
                <a href="tel:911">
                    <Button variant="danger" fullWidth>
                        {t('call911', language)}
                    </Button>
                </a>
            </div>
        )}
    </div>
  );
};

export default EmergencyScreen;