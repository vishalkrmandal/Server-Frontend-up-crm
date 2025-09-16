// Frontend/src/services/copyRatingApi.ts
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
    baseURL: API_URL,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('clientToken') ||
        localStorage.getItem('adminToken') ||
        localStorage.getItem('superadminToken');

    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }

    // Add session headers
    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

    if (sessionId && sessionToken) {
        config.headers['x-session-id'] = sessionId;
        config.headers['x-session-token'] = sessionToken;
    }
    return config;
});

export interface MasterTrader {
    id: string;
    name: string;
    avatar: string;
    expertise: 'legend' | 'expert' | 'vertical_take_off' | 'young_talent' | 'new_comers';
    riskScore: number;
    growth: string;
    profitLoss: number;
    copiers: number;
    fees: string;
    capital: string;
    minInvestment: number;
    activeSince: string;
    description?: string;
    telegramLink?: string;
    performance?: {
        profit: string;
        copier: number;
        profitAndLoss: string;
    };
    accountDetails?: {
        unrealizedProfit: number;
        accountBalance: string;
        masterTraderBonus: string;
        lever: string;
    };
    riskManagement?: {
        maxUnrealizedLoss: number;
        maxLossDuration: string;
    };
    activityData?: {
        [key: string]: Array<{
            date: string;
            value: number;
            profit: number;
        }>;
    };
    trades?: Array<{
        id: string;
        symbol: string;
        type: 'buy' | 'sell';
        openTime: string;
        closeTime: string;
        duration: string;
        profit: number;
    }>;
    stats?: {
        weekly: any;
        monthly: any;
        threeMonths: any;
        sixMonths: any;
        all: any;
    };
}

export interface FilterOptions {
    showFirst: 'risk_score' | 'top_winners' | 'most_popular';
    minInvestment: string;
    duration: string;
    expertise: 'all' | 'legend' | 'expert' | 'vertical_take_off' | 'young_talent' | 'new_comers';
}

export interface CopierAccount {
    _id: string;
    mt5Account: string;
    name: string;
    balance: number;
    equity: number;
    accountType: string;
    platform: string;
}

export interface SetupCopyingRequest {
    masterAccount: string;
    copierAccount: string;
    minInvestment: number;
}

export type ViewMode = 'list' | 'grid';

// Get all master traders
export const getAllMasters = async (): Promise<{
    success: boolean;
    data: MasterTrader[];
    totalCount: number;
}> => {
    try {
        const response = await api.get('/api/copy-rating/masters');
        return response.data;
    } catch (error) {
        console.error('Error fetching masters:', error);
        throw error;
    }
};

// Get master trader details
export const getMasterDetails = async (masterId: string): Promise<{
    success: boolean;
    data: MasterTrader;
}> => {
    try {
        const response = await api.get(`/api/copy-rating/master/${masterId}`);
        return response.data;
    } catch (error) {
        console.error('Error fetching master details:', error);
        throw error;
    }
};


// Get copier accounts (user's accounts that can be used for copying)
export const getCopierAccounts = async (): Promise<{
    success: boolean;
    data: CopierAccount[];
}> => {
    try {
        const response = await api.get('/api/accounts');
        return {
            success: response.data.success,
            data: response.data.data
        };
    } catch (error) {
        console.error('Error fetching copier accounts:', error);
        throw error;
    }
};

// Setup copying
export const setupCopying = async (data: SetupCopyingRequest): Promise<{
    success: boolean;
    message: string;
}> => {
    try {
        const response = await api.post('/api/copy-rating/setup-copying', data);
        return response.data;
    } catch (error) {
        console.error('Error setting up copying:', error);
        throw error;
    }
};