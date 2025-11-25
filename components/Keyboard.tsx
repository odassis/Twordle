import React from 'react';
import { Delete, Check } from 'lucide-react';

interface KeyboardProps {
  onChar: (char: string) => void;
  onDelete: () => void;
  onEnter: () => void;
  guesses: string[];
  targetWord: string;
}

export const Keyboard: React.FC<KeyboardProps> = ({ onChar, onDelete, onEnter, guesses, targetWord }) => {
  const keys = [
    ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
    ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
    ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACKSPACE'],
  ];

  // Calculate key statuses
  const keyStatus: Record<string, 'correct' | 'present' | 'absent' | 'default'> = {};

  guesses.forEach((guess) => {
    guess.split('').forEach((char, i) => {
      if (targetWord[i] === char) {
        keyStatus[char] = 'correct';
      } else if (targetWord.includes(char)) {
        if (keyStatus[char] !== 'correct') {
          keyStatus[char] = 'present';
        }
      } else {
        if (keyStatus[char] !== 'correct' && keyStatus[char] !== 'present') {
          keyStatus[char] = 'absent';
        }
      }
    });
  });

  const getKeyStyles = (key: string) => {
    const base = "h-14 font-bold rounded flex items-center justify-center cursor-pointer select-none transition-colors duration-200 shadow-md active:scale-95";
    const status = keyStatus[key] || 'default';
    
    let color = "bg-gray-600 hover:bg-gray-500 text-white";
    if (status === 'correct') color = "bg-green-600 hover:bg-green-500 text-white";
    if (status === 'present') color = "bg-yellow-600 hover:bg-yellow-500 text-white";
    if (status === 'absent') color = "bg-gray-800 text-gray-400";

    const width = key.length > 1 ? "px-4 w-auto flex-1 text-xs" : "w-8 sm:w-10 text-lg flex-1";

    return `${base} ${color} ${width}`;
  };

  return (
    <div className="w-full max-w-lg px-2 flex flex-col gap-2 mt-4">
      {keys.map((row, rowIndex) => (
        <div key={rowIndex} className="flex gap-1.5 justify-center w-full">
          {row.map((key) => (
            <button
              key={key}
              className={getKeyStyles(key)}
              onClick={() => {
                if (key === 'ENTER') onEnter();
                else if (key === 'BACKSPACE') onDelete();
                else onChar(key);
              }}
            >
              {key === 'ENTER' ? <Check size={20} /> : key === 'BACKSPACE' ? <Delete size={20} /> : key}
            </button>
          ))}
        </div>
      ))}
    </div>
  );
};