import React, { useState, useEffect } from 'react';
import { authService } from './services/authService';
import { User, Tab, Language } from './types';
import { socialReminderService } from './services/socialReminderService';
import { medicationLogService } from './services/medicationLogService';
import { reminderService } from './services/reminderService';
import { locationService } from './services/locationService';
import { moodService } from './services/moodService';
import { getLanguage, setLanguage as saveLanguage } from './services/i18n';

import LoginScreen from './components/LoginScreen';
import RegisterScreen from './components/RegisterScreen';
import ForgotPasswordScreen from './components/ForgotPasswordScreen';
import ProfileScreen from './components/ProfileScreen';
import MedicationScreen from './components/MedicationScreen';
import EmergencyScreen from './components/EmergencyScreen';
import LocationsScreen from './components/LocationsScreen';
import HomeScreen from './components/HomeScreen';
import Spinner from './components/common/Spinner';
import BottomNavBar from './components/common/BottomNavBar';
import JournalScreen from './components/JournalScreen';
import ChatbotScreen from './components/ChatbotScreen';
import RemindersScreen from './components/RemindersScreen';
import HealthDashboardScreen from './components/HealthDashboardScreen';
import FloatingSOSButton from './components/common/FloatingSOSButton';
import CognitiveScreen from './components/CognitiveScreen';


// AuthView enum for the login flow
enum AuthView {
  LOGIN,
  REGISTER,
  FORGOT_PASSWORD,
}

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [authView, setAuthView] = useState<AuthView>(AuthView.LOGIN);
  const [activeTab, setActiveTab] = useState<Tab>('HOME');
  const [language, setLanguage] = useState<Language>(getLanguage());

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    saveLanguage(lang);
  };

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    if (currentUser) {
      setUser(currentUser);
    }
    setLoading(false);
  }, []);
  
  // Effect for checking social reminder notifications
  useEffect(() => {
    if (user) {
        const intervalId = setInterval(() => {
            socialReminderService.checkAndNotifyForDueReminders(user.uid);
        }, 60000); // Check every minute

        return () => clearInterval(intervalId);
    }
  }, [user]);

  // Effect for checking and logging missed medications
  useEffect(() => {
    if (user) {
        const intervalId = setInterval(async () => {
            const medications = await reminderService.fetchMedications(user.uid);
            await medicationLogService.checkForMissedDoses(user.uid, medications);
        }, 5 * 60 * 1000); // Check every 5 minutes

        return () => clearInterval(intervalId);
    }
  }, [user]);

  // Effect for checking snoozed medication notifications
  useEffect(() => {
    if (user) {
      const intervalId = setInterval(async () => {
        if (Notification.permission === 'granted') {
          const dueSnoozes = await medicationLogService.checkSnoozedDoses(user.uid);
          dueSnoozes.forEach(snooze => {
            new Notification('Medication Reminder', {
              body: `It's time to take your ${snooze.medicationName}.`,
              // icon: '/logo.png'
            });
          });
        }
      }, 60000); // Check every minute
      return () => clearInterval(intervalId);
    }
  }, [user]);

  // Effect for sending friendly encouragement notifications
  useEffect(() => {
    if (user) {
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }

      const notificationInterval = setInterval(() => {
        const now = new Date();
        const hour = now.getHours();
        
        // Only send notifications between 8 AM and 9 PM
        if (hour >= 8 && hour <= 21) {
          if (Notification.permission === 'granted') {
            socialReminderService.getRandomEncouragementMessage(user.uid, user.displayName || 'there')
              .then(message => {
                if (message) {
                  new Notification('A gentle thought for you... 💭', {
                    body: message,
                    // icon: '/logo.png' // Assuming a logo exists in public folder
                  });
                }
              });
          }
        }
      }, 3 * 60 * 60 * 1000); // Every 3 hours

      return () => clearInterval(notificationInterval);
    }
  }, [user]);
  
  // Effect for geo-fencing alerts
  useEffect(() => {
    if (user) {
      const intervalId = setInterval(() => {
        navigator.geolocation.getCurrentPosition(
          (position) => {
            locationService.checkSafeZones(user.uid, {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude
            });
          },
          (error) => {
            console.error("Error getting location for geofencing:", error);
          },
          { enableHighAccuracy: true }
        );
      }, 60000); // Check every minute

      return () => clearInterval(intervalId);
    }
  }, [user]);

  // Effect for daily mood reminder notification
  useEffect(() => {
    if (user) {
      const key = `moodReminderSent_${user.uid}_${new Date().toISOString().slice(0, 10)}`;
      
      const intervalId = setInterval(() => {
        const hour = new Date().getHours();
        
        // Check in the evening and if not already reminded today
        if (hour >= 20 && localStorage.getItem(key) !== 'true') {
          moodService.getTodaysMood(user.uid).then(mood => {
            if (!mood && Notification.permission === 'granted') {
              new Notification('How are you today?', { 
                body: 'A quick reminder to log your mood. It helps track your wellbeing. ✨' 
              });
              localStorage.setItem(key, 'true');
            }
          });
        }
      }, 30 * 60 * 1000); // Check every 30 minutes
      
      return () => clearInterval(intervalId);
    }
  }, [user]);


  const navigateAuth = (view: AuthView) => {
    setAuthView(view);
  };
  
  const handleLoginSuccess = (loggedInUser: User) => {
    setUser(loggedInUser);
    setActiveTab('HOME'); // Default to home screen on login
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
    setAuthView(AuthView.LOGIN);
  };
  
  const handleProfileUpdate = (updatedUser: User) => {
    setUser(updatedUser);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Spinner className="w-16 h-16 text-blue-600" />
      </div>
    );
  }

  const renderActiveTab = () => {
    switch (activeTab) {
      case 'HOME':
        return <HomeScreen user={user!} onNavigate={setActiveTab} language={language} />;
      case 'MEDS':
        return <MedicationScreen user={user!} language={language} />;
      case 'SOS':
        return <EmergencyScreen user={user!} language={language} />;
      case 'EXERCISES':
        return <CognitiveScreen user={user!} language={language} />;
      case 'REMINDERS':
        return <RemindersScreen user={user!} language={language} />;
      case 'HEALTH':
        return <HealthDashboardScreen user={user!} language={language} />;
      case 'LOCATION':
        return <LocationsScreen user={user!} language={language} />;
      case 'PROFILE':
        return <ProfileScreen user={user!} onLogout={handleLogout} onProfileUpdate={handleProfileUpdate} language={language} onLanguageChange={handleLanguageChange} />;
      default:
        return <HomeScreen user={user!} onNavigate={setActiveTab} language={language} />;
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-0 sm:p-4">
      <div className="w-full h-screen sm:h-auto max-w-md bg-white sm:rounded-2xl shadow-lg flex flex-col">
        {user ? (
          <>
            <main className="flex-1 overflow-y-auto p-6">
              {renderActiveTab()}
            </main>
            <FloatingSOSButton onClick={() => setActiveTab('SOS')} language={language} />
            <BottomNavBar activeTab={activeTab} setActiveTab={setActiveTab} language={language} />
          </>
        ) : (
          <div className="flex items-center justify-center h-full animate-fade-in p-4">
            {authView === AuthView.LOGIN && <LoginScreen onNavigate={() => navigateAuth(AuthView.REGISTER)} onForgotPassword={() => navigateAuth(AuthView.FORGOT_PASSWORD)} onLoginSuccess={handleLoginSuccess} language={language} onLanguageChange={handleLanguageChange} />}
            {authView === AuthView.REGISTER && <RegisterScreen onNavigate={() => navigateAuth(AuthView.LOGIN)} language={language} />}
            {authView === AuthView.FORGOT_PASSWORD && <ForgotPasswordScreen onNavigate={() => navigateAuth(AuthView.LOGIN)} language={language} />}
          </div>
        )}
      </div>
    </div>
  );
};

export default App;