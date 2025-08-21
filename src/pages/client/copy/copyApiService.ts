// FRONTEND\src\pages\client\copy\copyApiService.ts
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export interface MasterData {
    _id: string;
    nickname: string;
    commission: number;
    totalCopiers: number;
    totalProfit: number;
    totalCommissionEarned: number;
    freeTrialEnabled: boolean;
    publicChatLink: string;
    strategyDescription: string;
    accountDetails: {
        accountNumber: string;
        balance: number;
    };
    userDetails: {
        firstname: string;
        lastname: string;
    };
    copiers: Array<any>;
    isActive: boolean;
}

export interface CopierData {
    _id: string;
    masters: Array<{
        masterId: {
            _id: string;
            nickname: string;
            userDetails: {
                firstname: string;
                lastname: string;
            };
        };
        masterAccountId: {
            accountNumber: string;
        };
        investmentAmount: number;
        currentProfit: number;
        totalCommissionPaid: number;
        totalEarned: number;
        status: string;
        startDate: string;
    }>;
    accountDetails: {
        accountNumber: string;
        balance: number;
    };
    totalInvestment: number;
    totalProfit: number;
    totalCommissionPaid: number;
}

export interface CreateMasterRequest {
    nickname: string;
    accountId: string;
    commission: number;
    freeTrialEnabled: boolean;
    publicChatLink: string;
    strategyDescription: string;
}

export interface StartCopyingRequest {
    masterId: string;
    accountId: string;
    investmentAmount: number;
    copyRatio?: number;
}

class CopyApiService {
    private getAuthHeaders(token: string) {
        return {
            headers: {
                Authorization: `Bearer ${token}`
            }
        };
    }

    // Master API methods
    async getMasters(token: string) {
        const response = await axios.get(`${API_URL}/api/copy/masters`, this.getAuthHeaders(token));
        return response.data;
    }

    async getMaster(token: string, masterId: string) {
        const response = await axios.get(`${API_URL}/api/copy/masters/${masterId}`, this.getAuthHeaders(token));
        return response.data;
    }

    async createOrUpdateMaster(token: string, data: CreateMasterRequest) {
        const response = await axios.post(`${API_URL}/api/copy/masters`, data, this.getAuthHeaders(token));
        return response.data;
    }

    async getMasterCopiers(token: string, masterId: string) {
        const response = await axios.get(`${API_URL}/api/copy/masters/${masterId}/copiers`, this.getAuthHeaders(token));
        return response.data;
    }

    async getPublicMasters(token: string, params?: { page?: number; limit?: number; search?: string }) {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.search) queryParams.append('search', params.search);

        const url = `${API_URL}/api/copy/masters/public${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
        const response = await axios.get(url, this.getAuthHeaders(token));
        return response.data;
    }

    async deleteMaster(token: string, masterId: string) {
        const response = await axios.delete(`${API_URL}/api/copy/masters/${masterId}`, this.getAuthHeaders(token));
        return response.data;
    }

    // Copier API methods
    async getCopiers(token: string) {
        const response = await axios.get(`${API_URL}/api/copy/copiers`, this.getAuthHeaders(token));
        return response.data;
    }

    async getCopier(token: string, copierId: string) {
        const response = await axios.get(`${API_URL}/api/copy/copiers/${copierId}`, this.getAuthHeaders(token));
        return response.data;
    }

    async startCopying(token: string, data: StartCopyingRequest) {
        const response = await axios.post(`${API_URL}/api/copy/copiers/start-copying`, data, this.getAuthHeaders(token));
        return response.data;
    }

    async stopCopying(token: string, masterId: string, accountId: string) {
        const response = await axios.post(
            `${API_URL}/api/copy/copiers/stop-copying`,
            { masterId, accountId },
            this.getAuthHeaders(token)
        );
        return response.data;
    }

    async getCopierTrades(token: string, copierId: string, masterId: string, page: number = 1, pageSize: number = 10) {
        const response = await axios.get(
            `${API_URL}/api/copy/copiers/${copierId}/masters/${masterId}/trades?page=${page}&pageSize=${pageSize}`,
            this.getAuthHeaders(token)
        );
        return response.data;
    }

    async getCopierStats(token: string, copierId: string) {
        const response = await axios.get(`${API_URL}/api/copy/copiers/${copierId}/stats`, this.getAuthHeaders(token));
        return response.data;
    }

    // Account API methods (assuming these exist)
    async getAccounts(token: string) {
        const response = await axios.get(`${API_URL}/api/accounts`, this.getAuthHeaders(token));
        return response.data;
    }
}

export const copyApiService = new CopyApiService();