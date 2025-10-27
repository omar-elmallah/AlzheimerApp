import React from 'react';
import { Tab, Language } from '../../types';
import { t } from '../../services/i18n';
import HomeIcon from '../icons/HomeIcon';
import MedsIcon from '../icons/MedsIcon';
import SosIcon from '../icons/SosIcon';
import LocationIcon from '../icons/LocationIcon';
import ProfileIcon from '../icons/ProfileIcon';
import JournalIcon from '../icons/JournalIcon';
import ChatIcon from '../icons/ChatIcon';
import RemindersIcon from '../icons/RemindersIcon';
import HealthIcon from '../icons/HealthIcon';
import BrainIcon from '../icons/BrainIcon';

interface BottomNavBarProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
  language: Language;
}

const NavItem: React.FC<{
  label: string;
  icon: React.ReactNode;
  isActive: boolean;
  onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${
        isActive ? 'text-blue-600' : 'text-gray-500 hover:text-blue-500'
      }`}
    >
      {icon}
      <span className="text-xs font-medium">{label}</span>
    </button>
  );
};

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, setActiveTab, language }) => {
  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'HOME', label: t('home', language), icon: <HomeIcon /> },
    { id: 'EXERCISES', label: t('exercises', language), icon: <BrainIcon /> },
    { id: 'REMINDERS', label: t('reminders', language), icon: <RemindersIcon /> },
    { id: 'LOCATION', label: t('location', language), icon: <LocationIcon /> },
    { id: 'HEALTH', label: t('health', language), icon: <HealthIcon /> },
    { id: 'PROFILE', label: t('profile', language), icon: <ProfileIcon /> },
  ];

  return (
    <div className="w-full max-w-md bg-white border-t border-gray-200 shadow-md flex justify-around sm:rounded-b-2xl">
      {navItems.map((item) => (
        <NavItem
          key={item.id}
          label={item.label}
          icon={item.icon}
          isActive={activeTab === item.id}
          onClick={() => setActiveTab(item.id)}
        />
      ))}
    </div>
  );
};

export default BottomNavBar;