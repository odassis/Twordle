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
  // Container with perspective for 3D effect
  const baseClasses = "w-12 h-12 sm:w-14 sm:h-14 relative [perspective:1000px]";

  // FRONT FACE: Typing/Input State
  // Border is gray-700 (empty) or gray-400 (filled)
  const frontBorder = letter ? "border-gray-400" : "border-gray-700";
  const frontClasses = `absolute inset-0 w-full h-full border-2 ${frontBorder} bg-transparent flex items-center justify-center text-2xl font-bold uppercase select-none text-white [backface-visibility:hidden]`;

  // BACK FACE: Result State
  // Colors based on status
  let backBg = "bg-gray-700";
  let backBorder = "border-gray-700";
  
  if (status === 'correct') {
    backBg = "bg-green-600";
    backBorder = "border-green-600";
  } else if (status === 'present') {
    backBg = "bg-yellow-600";
    backBorder = "border-yellow-600";
  }

  // Back face is pre-rotated 180deg so it appears upright when the container flips
  const backClasses = `absolute inset-0 w-full h-full border-2 ${backBorder} ${backBg} flex items-center justify-center text-2xl font-bold uppercase select-none text-white [backface-visibility:hidden] [transform:rotateX(180deg)]`;

  // Animation delay: Stagger the flip based on the letter index
  const transitionDelay = reveal ? `${index * 300}ms` : '0ms';

  return (
    <div className={baseClasses}>
      <div 
        className={`w-full h-full transition-transform duration-500 [transform-style:preserve-3d] ${reveal ? '[transform:rotateX(180deg)]' : ''}`}
        style={{ transitionDelay }}
      >
        {/* Front Face */}
        <div className={frontClasses}>
          {letter}
        </div>
        
        {/* Back Face */}
        <div className={backClasses}>
          {letter}
        </div>
      </div>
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
