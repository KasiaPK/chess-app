export interface OpeningVariant {
  id: number;
  variantName: string;
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  pgnMoves: string;
  startingFen: string;
  analysis?: string;
}

export interface Opening {
  id: number;
  name: string;
  ecoCode: string;
  firstMove: string;
  playerColor: 'white' | 'black';
  description: string;
  variants: OpeningVariant[];
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  score: number;
  dailyStreak: number;
  lastActiveDate: string | null;
  lives: number;
  lastLifeLostAt: string | null;
}