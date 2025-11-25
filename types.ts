export enum GameStatus {
  PLAYING = 'PLAYING',
  WON = 'WON',
  LOST = 'LOST',
}

export enum Language {
  SPANISH = 'Spanish',
  FRENCH = 'French',
  GERMAN = 'German',
  ITALIAN = 'Italian',
  PORTUGUESE = 'Portuguese',
}

export interface WordData {
  word: string;
  meaning: string;
  context?: string;
}

export interface CellStatus {
  letter: string;
  status: 'correct' | 'present' | 'absent' | 'empty' | 'tbd'; // tbd = to be determined (before submit)
}

export interface GuessResult {
  word: string;
  statuses: ('correct' | 'present' | 'absent')[];
}