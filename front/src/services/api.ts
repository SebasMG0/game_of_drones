import axios from 'axios';
import type { Player, Match } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const playerApi = {
  getAll: async (): Promise<Player[]> => {
    const response = await api.get('/players');
    return response.data.data.players;
  },

  create: async (name: string): Promise<Player> => {
    const response = await api.post('/players', { name });
    return response.data.data.player;
  },

  getById: async (id: string): Promise<Player> => {
    const response = await api.get(`/players/${id}`);
    return response.data.data.player;
  },

  getLeaderboard: async (): Promise<Player[]> => {
    const response = await api.get('/players/leaderboard');
    return response.data.data.players;
  },
};

export const matchApi = {
  create: async (player1Id: string, player2Id: string): Promise<Match> => {
    const response = await api.post('/matches', { player1Id, player2Id });
    return response.data.data.match;
  },

  getById: async (id: string): Promise<Match> => {
    const response = await api.get(`/matches/${id}`);
    return response.data.data.match;
  },

  getAll: async (): Promise<Match[]> => {
    const response = await api.get('/matches');
    return response.data.data.matches;
  },

  getSummary: async (matchId: string): Promise<string> => {
    const response = await api.get(`/summary/${matchId}`);
    return response.data.data.summary;
  },
};

export default api;
