// Frontend\src\services\api\clientService.ts

import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const clientService = {

    getAuthHeaders: () => {
        const sessionId = sessionStorage.getItem('sessionId');
        const sessionToken = sessionStorage.getItem('sessionToken');
        return {
            Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
            'X-Session-ID': sessionId || '',
            'X-Session-Token': sessionToken || ''
        };
    },

    // Get all clients
    getAllClients: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/clients`, {
                headers: clientService.getAuthHeaders()
            });
            console.log("Client data response:", response.data);
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Get client details
    getClientDetails: async (id: string) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/clients/${id}`, {
                headers: clientService.getAuthHeaders()
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Update client
    updateClient: async (id: string, clientData: any) => {
        try {
            const response = await axios.put(`${API_BASE_URL}/api/clients/${id}`, clientData, {
                headers: clientService.getAuthHeaders()
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Update client password
    updateClientPassword: async (id: string, password: string) => {
        try {
            const response = await axios.put(`${API_BASE_URL}/api/clients/${id}/update-password`, { password }, {
                headers: clientService.getAuthHeaders()
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Get client password
    getClientPassword: async (id: string) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/clients/${id}/password`, {
                headers: clientService.getAuthHeaders()
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Suspend client
    suspendClient: async (id: string) => {
        try {
            const response = await axios.put(`${API_BASE_URL}/api/clients/${id}/suspend`, {}, {
                headers: clientService.getAuthHeaders()
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Activate client
    activateClient: async (id: string) => {
        try {
            const response = await axios.put(`${API_BASE_URL}/api/clients/${id}/activate`, {}, {
                headers: clientService.getAuthHeaders()
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Get all accounts for a specific user
    getUserAccounts: async (userId: string) => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/clients/users/${userId}/accounts`, {
                headers: clientService.getAuthHeaders()
            });
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Export clients to Excel
    exportToExcel: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/clients/export/excel`, {
                headers: clientService.getAuthHeaders(),
                responseType: 'blob'
            });

            // Create a download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'clients.xlsx');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            throw error;
        }
    },

    // Export clients to PDF
    exportToPdf: async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/api/clients/export/pdf`, {
                headers: clientService.getAuthHeaders(),
                responseType: 'blob'
            });

            // Create a download link
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'clients.pdf');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            throw error;
        }
    },

    // Impersonate client
    impersonateClient: async (clientId: string) => {
        const response = await axios.post(`${API_BASE_URL}/api/auth/admin/impersonate/${clientId}`, {}, {
            headers: clientService.getAuthHeaders()
        });
        return response.data;
    },

    // Toggle withdrawal for specific user
    toggleWithdrawal: async (id: string, disabled: boolean) => {
        try {
            const response = await axios.put(
                `${API_BASE_URL}/api/clients/${id}/toggle-withdrawal`,
                { withdrawalDisabled: disabled },
                { headers: clientService.getAuthHeaders() }
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

    // Toggle withdrawal for all users
    toggleWithdrawalForAll: async (disabled: boolean) => {
        try {
            const response = await axios.put(
                `${API_BASE_URL}/api/clients/toggle-withdrawal-all`,
                { withdrawalDisabled: disabled },
                { headers: clientService.getAuthHeaders() }
            );
            return response.data;
        } catch (error) {
            throw error;
        }
    },

};

export default clientService;