import axios from 'axios';
import type { UserProfile } from '../types/chess';

const API_URL = 'http://localhost:8080/api/social';

export interface PokeNotification {
  id: number;
  sender: UserProfile;
  receiver: UserProfile;
  message: string;
  read: boolean;
  createdAt: string;
}

export const socialService = {
  getFriends: async (userId: number): Promise<UserProfile[]> => {
    const res = await axios.get<UserProfile[]>(`${API_URL}/friends/${userId}`);
    return res.data;
  },

  searchUsers: async (userId: number, query: string): Promise<UserProfile[]> => {
    const res = await axios.get<UserProfile[]>(`${API_URL}/search/${userId}`, {
      params: { q: query },
    });
    return res.data;
  },

  addFriend: async (userId: number, friendId: number): Promise<void> => {
    await axios.post(`${API_URL}/friends/add`, null, {
      params: { userId, friendId },
    });
  },

  pokeFriend: async (senderId: number, receiverId: number): Promise<void> => {
    await axios.post(`${API_URL}/poke`, null, {
      params: { senderId, receiverId },
    });
  },

  getUnreadPokes: async (userId: number): Promise<PokeNotification[]> => {
    const res = await axios.get<PokeNotification[]>(`${API_URL}/pokes/${userId}`);
    return res.data;
  },

  markPokesAsRead: async (userId: number): Promise<void> => {
    await axios.post(`${API_URL}/pokes/read/${userId}`);
  },
};