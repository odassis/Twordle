import React, { useState, useEffect, useCallback } from 'react';
import { Grid } from './components/Grid';
import { Keyboard } from './components/Keyboard';
import { Modal } from './components/Modal';
import { generateTargetWord, getHintForWord } from './services/geminiService';
import { GameStatus, Language, WordData } from './types';
import { Globe, Lightbulb, Loader2 } from 'lucide-react';

const MAX_GUESSES = 6;
const WORD_LENGTH = 5;
const ANIMATION_DELAY_MS = 2000; // Delay for win/loss modal to allow tile reveal animation

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>(Language.SPANISH);
  const [targetData, setTargetData] = useState<WordData | null>(null);
  const [guesses, setGuesses] = useState<string[]>([]);
  const [currentGuess, setCurrentGuess] = useState<string>('');
  const [gameStatus, setGameStatus] = useState<GameStatus>(GameStatus.PLAYING);
  const [loading, setLoading] = useState<boolean>(true);
  const [hint, setHint] = useState<string | null>(null);
  const [loadingHint, setLoadingHint] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const initGame = useCallback(async (lang: Language = language) => {
    setLoading(true);
    setError(null);
    setGameStatus(GameStatus.PLAYING);
    setGuesses([]);
    setCurrentGuess('');
    setHint(null);
    setTargetData(null);
    
    try {
      const data = await generateTargetWord(lang);
      setTargetData(data);
    } catch (err) {
      setError("Failed to load word. Check your connection.");
    } finally {
      setLoading(false);
    }
  }, [language]);

  // Initial load
  useEffect(() => {
    initGame();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount, then use language changer

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLang = e.target.value as Language;
    setLanguage(newLang);
    initGame(newLang);
  };

  const onChar = (char: string) => {
    if (gameStatus !== GameStatus.PLAYING || loading) return;
    if (currentGuess.length < WORD_LENGTH) {
      setCurrentGuess((prev) => prev + char);
    }
  };

  const onDelete = () => {
    if (gameStatus !== GameStatus.PLAYING) return;
    setCurrentGuess((prev) => prev.slice(0, -1));
  };

  const onEnter = () => {
    if (gameStatus !== GameStatus.PLAYING || loading) return;
    if (currentGuess.length !== WORD_LENGTH) return;
    
    // Validate guess? For MVP we skip API validation and assume valid letters.
    // In a real app we'd validate against a dictionary.
    
    const newGuesses = [...guesses, currentGuess];
    setGuesses(newGuesses);
    setCurrentGuess('');

    if (currentGuess === targetData?.word) {
      // Delay status change to let animations finish
      setTimeout(() => setGameStatus(GameStatus.WON), ANIMATION_DELAY_MS);
    } else if (newGuesses.length >= MAX_GUESSES) {
      setTimeout(() => setGameStatus(GameStatus.LOST), ANIMATION_DELAY_MS);
    }
  };

  const handleGetHint = async () => {
    if (!targetData || hint || loadingHint || gameStatus !== GameStatus.PLAYING) return;
    setLoadingHint(true);
    try {
      const hintText = await getHintForWord(targetData.word, language);
      setHint(hintText);
    } finally {
      setLoadingHint(false);
    }
  };

  // Keyboard listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameStatus !== GameStatus.PLAYING) return;
      const key = e.key.toUpperCase();
      
      if (key === 'ENTER') onEnter();
      else if (key === 'BACKSPACE') onDelete();
      else if (/^[A-Z]$/.test(key)) onChar(key);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentGuess, gameStatus, loading, guesses, targetData]); // Dependencies for closure freshness

  return (
    <div className="flex flex-col items-center justify-start h-full w-full max-w-2xl mx-auto p-4 relative">
      {/* Header */}
      <header className="w-full flex items-center justify-between mb-6 pb-4 border-b border-gray-700">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
          LinguaWordle
        </h1>
        
        <div className="flex items-center gap-2">
          <Globe size={18} className="text-gray-400" />
          <select 
            value={language}
            onChange={handleLanguageChange}
            className="bg-gray-800 text-white text-sm border border-gray-600 rounded px-2 py-1 outline-none focus:border-blue-500"
            disabled={loading}
          >
            {Object.values(Language).map((lang) => (
              <option key={lang} value={lang}>{lang}</option>
            ))}
          </select>
        </div>
      </header>

      {/* Main Game Area */}
      <main className="flex-1 flex flex-col items-center w-full justify-center min-h-0">
        {loading ? (
          <div className="flex flex-col items-center justify-center flex-1">
            <Loader2 className="animate-spin text-blue-500 mb-4" size={48} />
            <p className="text-gray-400 animate-pulse">Generating word with Gemini AI...</p>
          </div>
        ) : error ? (
            <div className="text-center text-red-400 flex-1 flex flex-col items-center justify-center">
                <p className="mb-4">{error}</p>
                <button onClick={() => initGame()} className="bg-blue-600 px-4 py-2 rounded">Retry</button>
            </div>
        ) : (
          <>
            <div className="flex-1 flex items-center justify-center">
                {targetData && (
                <Grid 
                    guesses={guesses}
                    currentGuess={currentGuess}
                    targetWord={targetData.word}
                    maxGuesses={MAX_GUESSES}
                    currentRow={guesses.length}
                />
                )}
            </div>

            {/* Hint Section */}
            <div className="w-full max-w-md my-2 min-h-[4rem] flex flex-col items-center justify-center">
              {hint ? (
                <div className="bg-blue-900/30 border border-blue-800 text-blue-100 px-4 py-2 rounded-lg text-sm text-center animate-in fade-in slide-in-from-bottom-2">
                  <span className="font-bold text-blue-400">Hint:</span> {hint}
                </div>
              ) : (
                <button 
                  onClick={handleGetHint}
                  disabled={loadingHint || gameStatus !== GameStatus.PLAYING}
                  className="flex items-center gap-2 text-yellow-500 hover:text-yellow-400 transition-colors text-sm disabled:opacity-50"
                >
                  {loadingHint ? <Loader2 className="animate-spin" size={16} /> : <Lightbulb size={16} />}
                  <span>Need a hint?</span>
                </button>
              )}
            </div>

            <Keyboard 
              onChar={onChar}
              onDelete={onDelete}
              onEnter={onEnter}
              guesses={guesses}
              targetWord={targetData?.word || ''}
            />
          </>
        )}
      </main>

      <Modal 
        status={gameStatus} 
        wordData={targetData} 
        onRestart={() => initGame()} 
      />
    </div>
  );
};

export default App;
