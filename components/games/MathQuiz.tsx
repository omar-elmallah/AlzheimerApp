import React, { useState, useEffect, useMemo } from 'react';
import { User, Language } from '../../types';
import { t } from '../../services/i18n';
import { cognitiveService } from '../../services/cognitiveService';
import Button from '../common/Button';

interface MathQuizProps {
  user: User;
  onGameEnd: () => void;
  language: Language;
}

interface Problem {
  text: string;
  answer: number;
}

const MathQuiz: React.FC<MathQuizProps> = ({ user, onGameEnd, language }) => {
  const [questionNumber, setQuestionNumber] = useState(1);
  const [score, setScore] = useState(0);
  const [userAnswer, setUserAnswer] = useState('');
  const [feedback, setFeedback] = useState<{ message: string; color: string } | null>(null);
  const [startTime, setStartTime] = useState(Date.now());
  const [isQuizOver, setIsQuizOver] = useState(false);

  const generateProblem = (): Problem => {
    const num1 = Math.floor(Math.random() * 10) + 1;
    const num2 = Math.floor(Math.random() * 10) + 1;
    const isAddition = Math.random() > 0.5;

    if (isAddition) {
      return { text: `${num1} + ${num2} = ?`, answer: num1 + num2 };
    } else {
      // Ensure the result is not negative
      const max = Math.max(num1, num2);
      const min = Math.min(num1, num2);
      return { text: `${max} - ${min} = ?`, answer: max - min };
    }
  };

  const [currentProblem, setCurrentProblem] = useState<Problem>(generateProblem());
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const answer = parseInt(userAnswer, 10);
    if (isNaN(answer)) {
        setFeedback({ message: t('enterANumber', language), color: "text-yellow-600" });
        return;
    }

    if (answer === currentProblem.answer) {
      setScore(s => s + 1);
      setFeedback({ message: t('correct', language), color: "text-green-600" });
    } else {
      setFeedback({ message: t('incorrect', language, { answer: currentProblem.answer.toString() }), color: "text-red-600" });
    }
    
    setUserAnswer('');
    
    setTimeout(() => {
        if (questionNumber < 10) {
            setQuestionNumber(n => n + 1);
            setCurrentProblem(generateProblem());
            setFeedback(null);
        } else {
            const finalScore = score + (answer === currentProblem.answer ? 1 : 0);
            const durationSeconds = Math.floor((Date.now() - startTime) / 1000);
            cognitiveService.logExercise(user.uid, {
                gameType: 'MathQuiz',
                score: finalScore,
                durationSeconds: durationSeconds
            });
            setIsQuizOver(true);
        }
    }, 1500);
  };

  if (isQuizOver) {
    return (
        <div className="text-center space-y-4 animate-fade-in p-4 bg-blue-50 rounded-lg">
            <h2 className="text-2xl font-bold text-blue-700">{t('quizComplete', language)}</h2>
            <p className="text-lg text-gray-700">{t('yourFinalScore', language)}</p>
            <p className="text-4xl font-bold text-blue-600">{score} / 10</p>
            <div className="flex gap-4">
              <Button onClick={onGameEnd} variant="secondary" fullWidth>{t('backToMenu', language)}</Button>
            </div>
        </div>
    )
  }

  return (
    <div className="w-full max-w-md mx-auto animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">{t('mathQuiz', language)}</h1>
        <p className="text-lg font-semibold text-blue-600">{t('score', language)}: {score}</p>
      </div>

      <div className="bg-white p-6 rounded-lg shadow-md text-center">
        <p className="text-gray-500 mb-2">{t('questionXofY', language, { x: questionNumber.toString(), y: '10' })}</p>
        <p className="text-4xl font-bold text-gray-800 mb-6">{currentProblem.text}</p>
        
        <form onSubmit={handleSubmit}>
          <input
            type="number"
            value={userAnswer}
            onChange={(e) => setUserAnswer(e.target.value)}
            className="w-full p-3 text-2xl text-center border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
            placeholder={t('yourAnswer', language)}
            autoFocus
            disabled={!!feedback}
          />
          <Button type="submit" fullWidth className="mt-4" disabled={!!feedback}>
            {t('submit', language)}
          </Button>
        </form>

        {feedback && (
          <p className={`mt-4 font-semibold text-lg animate-fade-in ${feedback.color}`}>
            {feedback.message}
          </p>
        )}
      </div>
       <Button onClick={onGameEnd} variant="secondary" fullWidth className="mt-6">{t('endQuiz', language)}</Button>
    </div>
  );
};

export default MathQuiz;