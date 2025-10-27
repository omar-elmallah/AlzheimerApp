import React, { useState, useEffect, useRef } from 'react';
import { User, ImportantPlace, Language } from '../types';
import { t } from '../services/i18n';
import { locationService } from '../services/locationService';
import Spinner from './common/Spinner';
import Button from './common/Button';
import Modal from './common/Modal';
import EditIcon from './icons/EditIcon';
import MapNavigateIcon from './icons/MapNavigateIcon';
import TrashIcon from './icons/TrashIcon';

interface LocationsScreenProps {
  user: User;
  language: Language;
}

interface LocationData {
  latitude: number;
  longitude: number;
}

const LocationsScreen: React.FC<LocationsScreenProps> = ({ user, language }) => {
  const [places, setPlaces] = useState<ImportantPlace[]>([]);
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [status, setStatus] = useState(t('initializing', language));
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlace, setEditingPlace] = useState<ImportantPlace | null>(null);
  const watchIdRef = useRef<number | null>(null);

  const [formState, setFormState] = useState<Omit<ImportantPlace, 'id'>>({
    name: '',
    address: '',
    latitude: 0,
    longitude: 0,
    isSafeZone: false,
    safeZoneRadius: 100,
  });

  useEffect(() => {
    loadPlaces();
    startLocationWatch();
    return () => {
      if (watchIdRef.current !== null) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, [user.uid]);

  const startLocationWatch = () => {
    if (!navigator.geolocation) {
      setStatus(t('geolocationNotSupported', language));
      return;
    }
    setStatus(t('fetchingLocation', language));
    watchIdRef.current = navigator.geolocation.watchPosition(
      (position) => {
        setCurrentLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
        setStatus(t('trackingActive', language));
      },
      (error) => {
        setStatus(`${t('locationError', language)}: ${error.message}`);
      },
      { enableHighAccuracy: true }
    );
  };

  const loadPlaces = async () => {
    setIsLoading(true);
    const userPlaces = await locationService.fetchPlaces(user.uid);
    setPlaces(userPlaces);
    setIsLoading(false);
  };

  const openAddModal = () => {
    setEditingPlace(null);
    setFormState({
      name: '',
      address: '',
      latitude: currentLocation?.latitude || 0,
      longitude: currentLocation?.longitude || 0,
      isSafeZone: false,
      safeZoneRadius: 100,
    });
    setIsModalOpen(true);
  };

  const openEditModal = (place: ImportantPlace) => {
    setEditingPlace(place);
    setFormState(place);
    setIsModalOpen(true);
  };

  const handleFormChange = (field: keyof typeof formState, value: any) => {
    setFormState(prev => ({ ...prev, [field]: value }));
  };
  
  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formState.name) {
      alert(t('enterLocationName', language));
      return;
    }
    if (editingPlace) {
      await locationService.updatePlace(user.uid, editingPlace.id, formState);
    } else {
      await locationService.addPlace(user.uid, formState);
    }
    setIsModalOpen(false);
    loadPlaces();
  };

  const handleDelete = async (placeId: string) => {
    if (window.confirm(t('confirmDeleteLocation', language))) {
      await locationService.deletePlace(user.uid, placeId);
      loadPlaces();
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold text-gray-800">{t('myLocations', language)}</h1>
      
      <div className="p-4 bg-white rounded-xl shadow-sm">
        <h2 className="font-bold text-gray-700">{t('currentLocation', language)}</h2>
        {currentLocation ? (
          <div>
            <p className="text-sm text-gray-600">
              Lat: {currentLocation.latitude.toFixed(5)}, Lon: {currentLocation.longitude.toFixed(5)}
            </p>
          </div>
        ) : (
          <p className="text-sm text-gray-500">{status}</p>
        )}
      </div>

      <Button onClick={openAddModal} fullWidth disabled={!currentLocation}>
        {t('addCurrentLocation', language)}
      </Button>

      <div className="space-y-4">
        <h2 className="text-xl font-bold text-gray-700">{t('savedPlaces', language)}</h2>
        {isLoading ? (
          <div className="flex justify-center p-4"><Spinner className="w-8 h-8 text-blue-600" /></div>
        ) : places.length > 0 ? (
          places.map(place => (
            <div key={place.id} className="p-4 bg-white rounded-xl shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-bold text-lg text-gray-800">{place.name}</p>
                  <p className="text-sm text-gray-500">{place.address}</p>
                  {place.isSafeZone && (
                    <p className="text-xs font-semibold bg-green-100 text-green-800 px-2 py-0.5 rounded-full inline-block mt-2">
                      {t('safeZone', language)} ({place.safeZoneRadius}m)
                    </p>
                  )}
                </div>
                <div className="flex items-center space-x-1 rtl:space-x-reverse">
                   <a href={`https://www.google.com/maps?q=${place.latitude},${place.longitude}`} target="_blank" rel="noopener noreferrer">
                     <button className="p-2 text-gray-500 hover:text-blue-600"><MapNavigateIcon /></button>
                   </a>
                   <button onClick={() => openEditModal(place)} className="p-2 text-gray-500 hover:text-green-600"><EditIcon /></button>
                   <button onClick={() => handleDelete(place.id)} className="p-2 text-gray-500 hover:text-red-600"><TrashIcon /></button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center text-gray-500 py-4">{t('noSavedLocations', language)}</p>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingPlace ? t('editLocation', language) : t('addNewLocation', language)}>
        <form onSubmit={handleFormSubmit} className="space-y-4">
          <input type="text" placeholder={t('locationNamePlaceholder', language)} value={formState.name} onChange={e => handleFormChange('name', e.target.value)} className="w-full p-3 border rounded-lg" required />
          <textarea placeholder={t('addressOptional', language)} value={formState.address} onChange={e => handleFormChange('address', e.target.value)} className="w-full p-3 border rounded-lg h-20" />
          <div className="text-sm text-gray-500">
            Lat: {formState.latitude.toFixed(5)}, Lon: {formState.longitude.toFixed(5)}
          </div>
          <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <label htmlFor="isSafeZone" className="font-medium text-gray-700">{t('setAsSafeZone', language)}</label>
            <input type="checkbox" id="isSafeZone" checked={formState.isSafeZone} onChange={e => handleFormChange('isSafeZone', e.target.checked)} className="h-5 w-5 rounded text-blue-600 focus:ring-blue-500" />
          </div>
          {formState.isSafeZone && (
            <div>
              <label htmlFor="safeZoneRadius" className="block text-sm font-medium text-gray-700">{t('safeZoneRadius', language)}</label>
              <input type="range" min="50" max="1000" step="50" id="safeZoneRadius" value={formState.safeZoneRadius} onChange={e => handleFormChange('safeZoneRadius', Number(e.target.value))} className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer" />
              <div className="text-center text-gray-600 font-semibold">{formState.safeZoneRadius} {t('meters', language)}</div>
            </div>
          )}
          <div className="flex gap-2 pt-4">
            <Button type="submit" fullWidth>{editingPlace ? t('saveChanges', language) : t('addPlace', language)}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LocationsScreen;