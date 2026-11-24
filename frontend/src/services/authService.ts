import axios from 'axios';
import type { UserProfile } from '../types/chess';

const API_URL = 'http://localhost:8080/api/auth';

export const authService = {
  login: async (username: string, password: string): Promise<UserProfile> => {
    const response = await axios.post<UserProfile>(`${API_URL}/login`, { username, password });
    return response.data;
  },

  register: async (username: string, email: string, password: string): Promise<UserProfile> => {
    const response = await axios.post<UserProfile>(`${API_URL}/register`, { username, email, password });
    return response.data;
  },
};