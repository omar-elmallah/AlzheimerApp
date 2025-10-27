import React, { useState, useRef } from 'react';
import { authService } from '../services/authService';
import Button from './common/Button';
import Alert from './common/Alert';
import AuthInput from './common/AuthInput';
import { AlertState, User, MedicalInfo, EmergencyContact, SmartwatchSettings, SmartwatchSyncOptions, Language } from '../types';
import { t } from '../services/i18n';

import UserIcon from './icons/UserIcon';
import BluetoothIcon from './icons/BluetoothIcon';
import SyncIcon from './icons/SyncIcon';
import ToggleSwitch from './common/ToggleSwitch';

interface ProfileScreenProps {
  user: User;
  onLogout: () => void;
  onProfileUpdate: (user: User) => void;
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

const InfoRow = ({label, value}: {label:string, value: React.ReactNode}) => (
    <div className="flex justify-between items-center py-2 border-b border-gray-100">
        <p className="text-sm text-gray-500">{label}</p>
        <div className="font-semibold text-gray-800 text-end text-sm">{value}</div>
    </div>
);


const ProfileScreen: React.FC<ProfileScreenProps> = ({ user, onLogout, onProfileUpdate, language, onLanguageChange }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [alert, setAlert] = useState<AlertState | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [editData, setEditData] = useState<Partial<User>>({});
  
  const [syncing, setSyncing] = useState(false);

  const startEditing = () => {
    setEditData({
        displayName: user.displayName || '',
        age: user.age,
        healthStatus: user.healthStatus || '',
        medicalInfo: user.medicalInfo || {},
        emergencyContacts: user.emergencyContacts || [],
        smartwatchSettings: user.smartwatchSettings || {
             deviceName: 'Not Paired',
            connectionStatus: 'Disconnected',
            syncOptions: { steps: true, heartRate: true, sleep: false },
            autoSync: true,
        },
    });
    setIsEditing(true);
  }

  const handleInputChange = (field: keyof User, value: any) => {
    setEditData(prev => ({ ...prev, [field]: value }));
  };

  const handleMedicalInfoChange = (field: keyof MedicalInfo, value: string) => {
    setEditData(prev => ({
        ...prev,
        medicalInfo: { ...prev.medicalInfo, [field]: value }
    }));
  };
  
  const handleContactChange = (index: number, field: keyof EmergencyContact, value: string) => {
    const updatedContacts = [...(editData.emergencyContacts || [])];
    updatedContacts[index] = {...updatedContacts[index], [field]: value};
    setEditData(prev => ({ ...prev, emergencyContacts: updatedContacts }));
  };
  
  const handleSmartwatchSettingChange = (field: keyof SmartwatchSettings, value: any) => {
    setEditData(prev => ({
        ...prev,
        smartwatchSettings: { ...prev.smartwatchSettings!, [field]: value }
    }));
  };

  const handleSyncOptionChange = (option: keyof SmartwatchSyncOptions, value: boolean) => {
    setEditData(prev => ({
        ...prev,
        smartwatchSettings: {
            ...prev.smartwatchSettings!,
            syncOptions: { ...prev.smartwatchSettings!.syncOptions, [option]: value }
        }
    }));
  };

  const addContact = () => {
    const newContact: EmergencyContact = { id: new Date().getTime().toString(), name: '', phone: '', relationship: '' };
    setEditData(prev => ({ ...prev, emergencyContacts: [...(prev.emergencyContacts || []), newContact] }));
  };

  const removeContact = (index: number) => {
    setEditData(prev => ({ ...prev, emergencyContacts: prev.emergencyContacts?.filter((_, i) => i !== index) }));
  };

  const handlePairDevice = () => {
    handleSmartwatchSettingChange('connectionStatus', 'Connecting');
    setTimeout(() => {
        handleSmartwatchSettingChange('deviceName', 'Alz-Watch Pro');
        handleSmartwatchSettingChange('connectionStatus', 'Connected');
    }, 2000);
  };

  const handleUnpairDevice = () => {
    handleSmartwatchSettingChange('deviceName', 'Not Paired');
    handleSmartwatchSettingChange('connectionStatus', 'Disconnected');
  };

  const handleManualSync = () => {
    if (user.smartwatchSettings?.connectionStatus !== 'Connected') {
        setAlert({ message: t('deviceNotConnected', language), type: 'error' });
        return;
    }
    setSyncing(true);
    setTimeout(() => {
        setSyncing(false);
        setAlert({ message: t('syncSuccess', language), type: 'success' });
    }, 2500);
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAlert(null);
    try {
      const updatedUser = await authService.updateProfile(user.uid, editData);
      onProfileUpdate(updatedUser);
      setAlert({ message: t('profileUpdateSuccess', language), type: 'success' });
      setIsEditing(false);
    } catch (error) {
      setAlert({ message: t('profileUpdateFailed', language), type: 'error' });
    } finally {
      setLoading(false);
    }
  };
  
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setAlert(null);
    
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
        try {
            const photoURL = reader.result as string;
            const updatedUser = await authService.updateProfile(user.uid, { photoURL });
            onProfileUpdate(updatedUser);
            setAlert({ message: t('photoUpdateSuccess', language), type: 'success' });
        } catch (error) {
            setAlert({ message: t('photoUpdateFailed', language), type: 'error' });
        } finally {
            setUploading(false);
        }
    };
    reader.onerror = () => {
        setAlert({ message: t('fileReadFailed', language), type: 'error' });
        setUploading(false);
    };
  };

  const swSettings = user.smartwatchSettings;
  const notSetText = t('notSet', language);

  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in">
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <img
            src={user.photoURL || `https://i.pravatar.cc/150?u=${user.uid}`}
            alt="Profile"
            className="w-36 h-36 rounded-full object-cover border-4 border-blue-200 shadow-md"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="absolute -bottom-1 -end-1 bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-transform transform hover:scale-110"
            aria-label={t('changeProfilePicture', language)}
            disabled={uploading}
          >
            {uploading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : 
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
            }
          </button>
          <input type="file" ref={fileInputRef} onChange={handlePhotoUpload} className="hidden" accept="image/png, image/jpeg" />
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mt-4">
          {user.displayName || t('welcome', language)}
        </h1>
        <p className="text-gray-500">{user.email}</p>
        <button onClick={() => isEditing ? setIsEditing(false) : startEditing()} className="mt-2 text-sm text-blue-600 hover:underline">
          {isEditing ? t('cancel', language) : t('editProfile', language)}
        </button>
      </div>

      {alert && <Alert message={alert.message} type={alert.type} onClose={() => setAlert(null)} />}
      
      {isEditing ? (
        <form onSubmit={handleUpdateProfile} className="space-y-4 p-4 bg-gray-50 rounded-lg">
          <h3 className="font-bold text-lg">{t('personalInfo', language)}</h3>
          <AuthInput id="display-name" type="text" label={t('displayName', language)} value={editData.displayName || ''} onChange={(e) => handleInputChange('displayName', e.target.value)} placeholder={t('yourName', language)} icon={<UserIcon />}/>
          <AuthInput id="age" type="number" label={t('age', language)} value={String(editData.age || '')} onChange={(e) => handleInputChange('age', Number(e.target.value))} placeholder="e.g., 75" icon={<div className="w-5 h-5"/>}/>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('healthStatus', language)}</label>
            <input value={editData.healthStatus || ''} onChange={(e) => handleInputChange('healthStatus', e.target.value)} placeholder={t('healthStatusPlaceholder', language)} className="block w-full px-3 py-3 border rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500"/>
          </div>

          <h3 className="font-bold text-lg pt-4 border-t">{t('medicalId', language)}</h3>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('bloodType', language)}</label>
            <input value={editData.medicalInfo?.bloodType || ''} onChange={(e) => handleMedicalInfoChange('bloodType', e.target.value)} placeholder="e.g., A+" className="block w-full px-3 py-3 border rounded-lg border-gray-300"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('allergies', language)}</label>
            <textarea value={editData.medicalInfo?.allergies || ''} onChange={(e) => handleMedicalInfoChange('allergies', e.target.value)} placeholder={t('allergiesPlaceholder', language)} className="block w-full px-3 py-3 border rounded-lg border-gray-300"/>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t('conditions', language)}</label>
            <textarea value={editData.medicalInfo?.conditions || ''} onChange={(e) => handleMedicalInfoChange('conditions', e.target.value)} placeholder={t('conditionsPlaceholder', language)} className="block w-full px-3 py-3 border rounded-lg border-gray-300"/>
          </div>

          <h3 className="font-bold text-lg pt-4 border-t">{t('emergencyContacts', language)}</h3>
          {editData.emergencyContacts?.map((contact, index) => (
            <div key={contact.id} className="p-2 border rounded-md space-y-2 bg-white">
                <input value={contact.name} onChange={e => handleContactChange(index, 'name', e.target.value)} placeholder={t('name', language)} className="w-full p-2 border rounded"/>
                <input value={contact.phone} onChange={e => handleContactChange(index, 'phone', e.target.value)} placeholder={t('phone', language)} type="tel" className="w-full p-2 border rounded"/>
                <input value={contact.relationship} onChange={e => handleContactChange(index, 'relationship', e.target.value)} placeholder={t('relationship', language)} className="w-full p-2 border rounded"/>
                <Button type="button" variant="danger" onClick={() => removeContact(index)}>{t('remove', language)}</Button>
            </div>
          ))}
          <Button type="button" variant="secondary" onClick={addContact} fullWidth>{t('addContact', language)}</Button>
          
           <h3 className="font-bold text-lg pt-4 border-t flex items-center gap-2"><BluetoothIcon /> {t('smartwatchSettings', language)}</h3>
            <div className="p-3 bg-white rounded-lg border space-y-3">
                {editData.smartwatchSettings?.connectionStatus === 'Connected' ? (
                     <Button type="button" variant="danger" onClick={handleUnpairDevice} fullWidth>{t('unpairDevice', language)} {editData.smartwatchSettings.deviceName}</Button>
                ) : (
                     <Button type="button" onClick={handlePairDevice} fullWidth loading={editData.smartwatchSettings?.connectionStatus === 'Connecting'}>
                        {editData.smartwatchSettings?.connectionStatus === 'Connecting' ? t('searching', language) : t('pairNewDevice', language)}
                     </Button>
                )}
                <div>
                    <p className="font-medium text-gray-700 mb-2">{t('syncOptions', language)}:</p>
                    <div className="space-y-2">
                        <label className="flex items-center"><input type="checkbox" checked={editData.smartwatchSettings?.syncOptions.steps} onChange={e => handleSyncOptionChange('steps', e.target.checked)} className="h-4 w-4 rounded me-2" /> {t('stepsActivity', language)}</label>
                        <label className="flex items-center"><input type="checkbox" checked={editData.smartwatchSettings?.syncOptions.heartRate} onChange={e => handleSyncOptionChange('heartRate', e.target.checked)} className="h-4 w-4 rounded me-2" /> {t('heartRatePulse', language)}</label>
                        <label className="flex items-center"><input type="checkbox" checked={editData.smartwatchSettings?.syncOptions.sleep} onChange={e => handleSyncOptionChange('sleep', e.target.checked)} className="h-4 w-4 rounded me-2" /> {t('sleepPatterns', language)}</label>
                    </div>
                </div>
                <ToggleSwitch label={t('autoSync', language)} enabled={editData.smartwatchSettings!.autoSync} setEnabled={(val) => handleSmartwatchSettingChange('autoSync', val)} />
            </div>

            <h3 className="font-bold text-lg pt-4 border-t">{t('language', language)}</h3>
            <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as Language)}
                className="block w-full px-3 py-3 border rounded-lg border-gray-300 focus:ring-blue-500 focus:border-blue-500 bg-white"
            >
                <option value="en">English</option>
                <option value="ar">العربية</option>
            </select>

          <Button type="submit" loading={loading} fullWidth>{t('updateProfile', language)}</Button>
        </form>
      ) : (
         <div className="space-y-1 p-4 bg-white rounded-lg shadow-sm">
            <InfoRow label={t('age', language)} value={user.age || notSetText} />
            <InfoRow label={t('healthStatus', language)} value={user.healthStatus || notSetText} />
            <h3 className="font-bold text-gray-800 text-base pt-3 mt-2 border-t">{t('medicalId', language)}</h3>
            <InfoRow label={t('bloodType', language)} value={user.medicalInfo?.bloodType || notSetText} />
            <InfoRow label={t('allergies', language)} value={user.medicalInfo?.allergies || t('none', language)} />
            <InfoRow label={t('conditions', language)} value={user.medicalInfo?.conditions || t('none', language)} />
            <h3 className="font-bold text-gray-800 text-base pt-3 mt-2 border-t">{t('emergencyContacts', language)}</h3>
            {/* FIX: Explicitly type the `c` parameter in the map function to resolve a type inference issue. */}
            {user.emergencyContacts && user.emergencyContacts.length > 0 ? user.emergencyContacts.map((c: EmergencyContact) => <InfoRow key={c.id} label={c.name} value={`${c.phone} (${c.relationship})`} />) : <p className="text-gray-500 text-sm py-2">{t('noContacts', language)}</p>}
            
            <h3 className="font-bold text-gray-800 text-base pt-3 mt-2 border-t flex items-center gap-2"><BluetoothIcon /> {t('smartwatch', language)}</h3>
            {swSettings ? (
                <>
                    <InfoRow label={t('device', language)} value={swSettings.deviceName} />
                    <InfoRow label={t('status', language)} value={
                        <span className="flex items-center justify-end gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${swSettings.connectionStatus === 'Connected' ? 'bg-green-500' : 'bg-red-500'}`}></span>
                            {t(swSettings.connectionStatus.toLowerCase() as 'connected' | 'disconnected' | 'connecting', language)}
                        </span>
                    } />
                    <InfoRow label={t('syncing', language)} value={Object.entries(swSettings.syncOptions).filter(([, val]) => val).map(([key]) => t(key as 'steps' | 'heartRate' | 'sleep', language)).join(', ')} />
                    <InfoRow label={t('autoSync', language)} value={swSettings.autoSync ? t('on', language) : t('off', language)} />
                    <div className="pt-2">
                     <Button onClick={handleManualSync} variant="secondary" fullWidth loading={syncing} disabled={swSettings.connectionStatus !== 'Connected'}>
                        <SyncIcon className={`w-5 h-5 me-2 ${syncing ? 'animate-spin' : ''}`}/> {t('manualSync', language)}
                     </Button>
                    </div>
                </>
            ) : <p className="text-gray-500 text-sm py-2">{t('noSmartwatch', language)}</p>}
        </div>
      )}
      
      <div className="pt-6 border-t">
        <Button onClick={onLogout} variant="danger" fullWidth>
          {t('logOut', language)}
        </Button>
      </div>
    </div>
  );
};

export default ProfileScreen;