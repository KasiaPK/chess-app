import axios from 'axios';
import type { Opening } from '../types/chess';

const API_URL = 'http://localhost:8080/api/openings';

export const openingService = {
  getAllOpenings: async (
    name?: string,
    firstMove?: string,
    variantName?: string
  ): Promise<Opening[]> => {
    const params: Record<string, string> = {};
    if (name) params.name = name;
    if (firstMove) params.firstMove = firstMove;
    if (variantName) params.variantName = variantName;

    const response = await axios.get<Opening[]>(API_URL, { params });
    return response.data;
  },
};