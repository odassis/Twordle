import React from 'react';

interface GridProps {
  guesses: string[];
  currentGuess: string;
  targetWord: string;
  maxGuesses: number;
  currentRow: number;
}

interface CellProps {
  letter: string;
  status: 'correct' | 'present' | 'absent' | 'empty' | 'tbd';
  reveal?: boolean;
  index?: number;
}

const Cell: React.FC<CellProps> = ({ letter, status, reveal, index = 0 }) => {
  // Base styles for layout and text
  const baseClasses = "w-12 h-12 sm:w-14 sm:h-14 border-2 flex items-center justify-center text-2xl font-bold uppercase select-none rounded transition-all ease-in-out";
  
  let borderColor = "border-gray-700";
  let bgColor = "bg-transparent";
  
  // Determine styling based on status and reveal state
  if (reveal) {
    if (status === 'correct') {
      borderColor = "border-green-600";
      bgColor = "bg-green-600";
    } else if (status === 'present') {
      borderColor = "border-yellow-600";
      bgColor = "bg-yellow-600";
    } else if (status === 'absent') {
      borderColor = "border-gray-700";
      bgColor = "bg-gray-700";
    }
  } else {
    // Styling for current row (typing)
    if (letter) {
      borderColor = "border-gray-400"; // Highlight border when filled
      bgColor = "bg-transparent";
    } else {
      borderColor = "border-gray-700"; // Default empty border
      bgColor = "bg-transparent";
    }
  }

  // Animation configuration
  // Stagger the animation based on index when revealing
  const transitionDelay = reveal ? `${index * 300}ms` : '0ms';
  // Use a slower duration for the reveal effect, faster for typing
  const durationClass = reveal ? 'duration-500' : 'duration-100';

  return (
    <div 
      className={`${baseClasses} ${borderColor} ${bgColor} ${durationClass} text-white`}
      style={{ transitionDelay }}
    >
      {letter}
    </div>
  );
};

export const Grid: React.FC<GridProps> = ({ guesses, currentGuess, targetWord, maxGuesses, currentRow }) => {
  const rows = Array.from({ length: maxGuesses });

  // Helper to determine status of a completed row
  const getRowStatuses = (guess: string): ('correct' | 'present' | 'absent')[] => {
    const statuses: ('correct' | 'present' | 'absent')[] = Array(5).fill('absent');
    const targetChars = targetWord.split('');
    const guessChars = guess.split('');
    
    // First pass: correct positions
    guessChars.forEach((char, i) => {
      if (char === targetChars[i]) {
        statuses[i] = 'correct';
        targetChars[i] = '_'; // Mark as used
      }
    });

    // Second pass: present but wrong position
    guessChars.forEach((char, i) => {
      if (statuses[i] !== 'correct') {
        const index = targetChars.indexOf(char);
        if (index !== -1) {
          statuses[i] = 'present';
          targetChars[index] = '_';
        }
      }
    });

    return statuses;
  };

  return (
    <div className="grid grid-rows-6 gap-2 mb-4">
      {rows.map((_, rowIndex) => {
        let rowContent: string = '';
        let isCompletedRow = rowIndex < currentRow;
        let isCurrentRow = rowIndex === currentRow;

        if (isCompletedRow) {
          rowContent = guesses[rowIndex];
        } else if (isCurrentRow) {
          rowContent = currentGuess;
        }

        const paddedRow = rowContent.padEnd(5, ' ');
        const rowStatuses = isCompletedRow ? getRowStatuses(rowContent) : Array(5).fill('empty');

        return (
          <div key={rowIndex} className="grid grid-cols-5 gap-2">
            {paddedRow.split('').map((char, charIndex) => (
              <Cell 
                key={charIndex} 
                letter={char.trim()} 
                status={isCompletedRow ? rowStatuses[charIndex] : (char.trim() ? 'tbd' : 'empty')}
                reveal={isCompletedRow}
                index={charIndex}
              />
            ))}
          </div>
        );
      })}
    </div>
  );
};
