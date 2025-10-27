import { ImportantPlace } from '../types';

const getPlacesKey = (userId: string) => `alzheimerAppImportantPlaces_${userId}`;
const getSafeZoneStatusKey = (userId: string) => `alzheimerAppSafeZoneStatus_${userId}`;

// Haversine distance formula
const getDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // metres
    const φ1 = lat1 * Math.PI/180;
    const φ2 = lat2 * Math.PI/180;
    const Δφ = (lat2-lat1) * Math.PI/180;
    const Δλ = (lon2-lon1) * Math.PI/180;
    const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) * Math.sin(Δλ/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c; // in metres
};

const getPlaces = (userId: string): ImportantPlace[] => {
  try {
    const placesJson = localStorage.getItem(getPlacesKey(userId));
    return placesJson ? JSON.parse(placesJson) : [];
  } catch (e) {
    console.error("Failed to parse important places from localStorage", e);
    return [];
  }
};

const savePlaces = (userId: string, places: ImportantPlace[]) => {
  localStorage.setItem(getPlacesKey(userId), JSON.stringify(places));
};

const getSafeZoneStatus = (userId: string): Record<string, 'in' | 'out'> => {
  try {
    const statusJson = localStorage.getItem(getSafeZoneStatusKey(userId));
    return statusJson ? JSON.parse(statusJson) : {};
  } catch (e) {
    return {};
  }
};

const saveSafeZoneStatus = (userId: string, status: Record<string, 'in' | 'out'>) => {
  localStorage.setItem(getSafeZoneStatusKey(userId), JSON.stringify(status));
};

export const locationService = {
  fetchPlaces: async (userId: string): Promise<ImportantPlace[]> => {
    return new Promise(resolve => resolve(getPlaces(userId)));
  },

  addPlace: async (userId: string, placeData: Omit<ImportantPlace, 'id'>): Promise<ImportantPlace> => {
    return new Promise(resolve => {
        const places = getPlaces(userId);
        const newPlace: ImportantPlace = {
            ...placeData,
            id: new Date().getTime().toString(),
        };
        places.push(newPlace);
        savePlaces(userId, places);
        resolve(newPlace);
    });
  },

  updatePlace: async (userId: string, placeId: string, updates: Partial<ImportantPlace>): Promise<ImportantPlace> => {
    return new Promise((resolve, reject) => {
        const places = getPlaces(userId);
        const index = places.findIndex(p => p.id === placeId);
        if (index === -1) {
            return reject(new Error("Place not found"));
        }
        places[index] = { ...places[index], ...updates };
        savePlaces(userId, places);
        resolve(places[index]);
    });
  },

  deletePlace: async (userId: string, placeId: string): Promise<void> => {
    return new Promise(resolve => {
        const places = getPlaces(userId).filter(p => p.id !== placeId);
        savePlaces(userId, places);

        // Also remove from status tracking
        const status = getSafeZoneStatus(userId);
        delete status[placeId];
        saveSafeZoneStatus(userId, status);

        resolve();
    });
  },
  
  checkSafeZones: async (userId: string, currentPosition: { latitude: number; longitude: number; }) => {
    if (Notification.permission !== 'granted') return;

    const places = getPlaces(userId);
    const safeZones = places.filter(p => p.isSafeZone && p.safeZoneRadius > 0);
    if (safeZones.length === 0) return;

    const status = getSafeZoneStatus(userId);
    let statusChanged = false;

    safeZones.forEach(zone => {
        const distance = getDistance(currentPosition.latitude, currentPosition.longitude, zone.latitude, zone.longitude);
        const isOutside = distance > zone.safeZoneRadius;
        const previousStatus = status[zone.id] || 'in';

        if (isOutside && previousStatus === 'in') {
            new Notification('Safe Zone Alert', {
                body: `You appear to have left the "${zone.name}" safe zone.`,
            });
            status[zone.id] = 'out';
            statusChanged = true;
        } else if (!isOutside && previousStatus === 'out') {
            new Notification('Safe Zone Update', {
                body: `You are back inside the "${zone.name}" safe zone.`,
            });
            status[zone.id] = 'in';
            statusChanged = true;
        }
    });

    if (statusChanged) {
        saveSafeZoneStatus(userId, status);
    }
  },
};
