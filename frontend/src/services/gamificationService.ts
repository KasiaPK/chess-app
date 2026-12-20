import axios from 'axios';
import type { UserProfile } from '../types/chess';

const API_URL = 'http://localhost:8080/api/gamification';

export const gamificationService = {
  getUserProfile: async (userId: number): Promise<UserProfile> => {
    const response = await axios.get<UserProfile>(`${API_URL}/users/${userId}`);
    return response.data;
  },

  getLeaderboard: async (): Promise<UserProfile[]> => {
    const response = await axios.get<UserProfile[]>(`${API_URL}/leaderboard`);
    return response.data;
  },

  completeTraining: async (userId: number, variantId: number): Promise<UserProfile> => {
    const response = await axios.post<UserProfile>(`${API_URL}/complete`, null, {
      params: { userId, variantId },
    });
    return response.data;
  },

  loseLife: async (userId: number): Promise<UserProfile> => {
    const response = await axios.post<UserProfile>(`${API_URL}/lose-life`, null, {
      params: { userId },
    });
    return response.data;
  },

  getTodayCompletions: async (userId: number): Promise<Record<number, number>> => {
    const response = await axios.get<Record<number, number>>(`${API_URL}/today-completions/${userId}`);
    return response.data;
  },
};