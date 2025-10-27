import React, { useState, useEffect } from 'react';
import { User, Language } from '../../types';
import { t } from '../../services/i18n';
import { cognitiveService } from '../../services/cognitiveService';
import Button from '../common/Button';

interface MemoryGameProps {
  user: User;
  onGameEnd: () => void;
  language: Language;
}

const MemoryGame: React.FC<MemoryGameProps> = ({ user, onGameEnd, language }) => {
  const symbols = ['🍎', '🍌', '🍇', '🍓', '🍒', '🍑', '🥝', '🍍'];

  const generateCards = () => {
    const duplicatedSymbols = [...symbols, ...symbols];
    return duplicatedSymbols.sort(() => Math.random() - 0.5).map((symbol, index) => ({
      id: index,
      symbol,
      isFlipped: false,
      isMatched: false,
    }));
  };

  const [cards, setCards] = useState(generateCards());
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [startTime, setStartTime] = useState(Date.now());
  const [isGameOver, setIsGameOver] = useState(false);

  useEffect(() => {
    if (flippedIndices.length === 2) {
      const [firstIndex, secondIndex] = flippedIndices;
      if (cards[firstIndex].symbol === cards[secondIndex].symbol) {
        // It's a match
        setTimeout(() => {
          setCards(prev =>
            prev.map(card =>
              card.symbol === cards[firstIndex].symbol ? { ...card, isMatched: true } : card
            )
          );
          setFlippedIndices([]);
        }, 500);
      } else {
        // Not a match, flip back
        setTimeout(() => setFlippedIndices([]), 1000);
      }
      setMoves(prev => prev + 1);
    }
  }, [flippedIndices, cards]);
  
  useEffect(() => {
    const allMatched = cards.every(card => card.isMatched);
    if (allMatched && cards.length > 0 && !isGameOver) {
      const durationSeconds = Math.floor((Date.now() - startTime) / 1000);
      cognitiveService.logExercise(user.uid, {
          gameType: 'Memory',
          score: moves,
          durationSeconds: durationSeconds
      });
      setIsGameOver(true);
    }
  }, [cards, isGameOver, moves, startTime, user.uid]);

  const handleCardClick = (index: number) => {
    if (flippedIndices.length < 2 && !cards[index].isFlipped) {
      setFlippedIndices(prev => [...prev, index]);
    }
  };

  const restartGame = () => {
    setCards(generateCards());
    setFlippedIndices([]);
    setMoves(0);
    setIsGameOver(false);
    setStartTime(Date.now());
  };

  if (isGameOver) {
      return (
          <div className="text-center space-y-4 animate-fade-in p-4 bg-green-50 rounded-lg">
              <h2 className="text-2xl font-bold text-green-700">{t('congratulations', language)}</h2>
              <p className="text-lg text-gray-600">{t('memoryGameCompleted', language, { moves: moves.toString() })}</p>
              <div className="flex gap-4">
                <Button onClick={restartGame} fullWidth>{t('playAgain', language)}</Button>
                <Button onClick={onGameEnd} variant="secondary" fullWidth>{t('backToMenu', language)}</Button>
              </div>
          </div>
      )
  }

  return (
    <div className="w-full max-w-md mx-auto animate-fade-in">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold text-gray-800">{t('memoryGame', language)}</h1>
        <p className="text-lg font-semibold text-blue-600">{t('moves', language)}: {moves}</p>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {cards.map((card, index) => (
          <div
            key={card.id}
            onClick={() => handleCardClick(index)}
            className={`aspect-square rounded-lg flex items-center justify-center text-4xl cursor-pointer transition-transform duration-300 transform-style-3d ${
              flippedIndices.includes(index) || card.isMatched ? 'transform-rotate-y-180' : ''
            }`}
          >
            <div className={`absolute w-full h-full backface-hidden rounded-lg ${card.isMatched ? 'bg-green-200' : 'bg-blue-400 hover:bg-blue-500'}`}></div>
            <div className="absolute w-full h-full backface-hidden transform-rotate-y-180 rounded-lg bg-white flex items-center justify-center">
              {card.symbol}
            </div>
          </div>
        ))}
      </div>
      <Button onClick={onGameEnd} variant="secondary" fullWidth className="mt-6">{t('endGame', language)}</Button>
    </div>
  );
};

export default MemoryGame;