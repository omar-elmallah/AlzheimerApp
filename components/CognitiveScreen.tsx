import React, { useState } from 'react';
import { User, Language } from '../types';
import { t } from '../services/i18n';
import MemoryGame from './games/MemoryGame';
import MathQuiz from './games/MathQuiz';
import Button from './common/Button';
import BrainIcon from './icons/BrainIcon';

interface CognitiveScreenProps {
  user: User;
  language: Language;
}

const CognitiveScreen: React.FC<CognitiveScreenProps> = ({ user, language }) => {
  const [activeGame, setActiveGame] = useState<'menu' | 'memory' | 'math'>('menu');

  const handleGameEnd = () => {
    setActiveGame('menu');
  };

  if (activeGame === 'memory') {
    return <MemoryGame user={user} onGameEnd={handleGameEnd} language={language} />;
  }

  if (activeGame === 'math') {
    return <MathQuiz user={user} onGameEnd={handleGameEnd} language={language} />;
  }

  return (
    <div className="w-full max-w-md mx-auto space-y-6 text-center animate-fade-in">
      <BrainIcon className="w-24 h-24 mx-auto text-blue-500" />
      <h1 className="text-3xl font-bold text-gray-800">{t('cognitiveExercises', language)}</h1>
      <p className="text-gray-600">
        {t('cognitiveExercisesDescription', language)}
      </p>

      <div className="space-y-4 pt-4">
        <Button onClick={() => setActiveGame('memory')} fullWidth>
          {t('playMemoryGame', language)}
        </Button>
        <Button onClick={() => setActiveGame('math')} fullWidth>
          {t('startMathQuiz', language)}
        </Button>
      </div>

      <div className="text-sm text-gray-400 pt-4">
        <p>{t('cognitiveExercisesDisclaimer', language)}</p>
      </div>
    </div>
  );
};

export default CognitiveScreen;