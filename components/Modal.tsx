import React from 'react';
import { GameStatus, WordData } from '../types';
import { RefreshCw, X } from 'lucide-react';

interface ModalProps {
  status: GameStatus;
  wordData: WordData | null;
  onRestart: () => void;
}

export const Modal: React.FC<ModalProps> = ({ status, wordData, onRestart }) => {
  if (status === GameStatus.PLAYING) return null;

  const isWon = status === GameStatus.WON;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="bg-gray-800 border border-gray-700 p-6 rounded-2xl shadow-2xl max-w-sm w-full animate-in fade-in zoom-in duration-300">
        <div className="text-center">
          <h2 className={`text-3xl font-bold mb-2 ${isWon ? 'text-green-400' : 'text-red-400'}`}>
            {isWon ? 'Bravo!' : 'Game Over'}
          </h2>
          
          <div className="my-6">
            <p className="text-gray-400 text-sm mb-1">The word was:</p>
            <p className="text-4xl font-bold tracking-widest text-white mb-4">{wordData?.word}</p>
            
            <div className="bg-gray-700/50 p-4 rounded-lg text-left">
              <p className="text-blue-300 font-semibold text-sm uppercase mb-1">Meaning</p>
              <p className="text-gray-100 mb-3">{wordData?.meaning}</p>
              
              {wordData?.context && (
                <>
                  <p className="text-purple-300 font-semibold text-sm uppercase mb-1">Example</p>
                  <p className="text-gray-100 italic">"{wordData.context}"</p>
                </>
              )}
            </div>
          </div>

          <button
            onClick={onRestart}
            className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-6 rounded-full transition-colors"
          >
            <RefreshCw size={20} />
            Play Again
          </button>
        </div>
      </div>
    </div>
  );
};