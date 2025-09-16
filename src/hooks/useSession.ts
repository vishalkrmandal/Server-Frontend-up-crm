// FRONTEND\src\hooks\useSession.ts

import { useState, useEffect } from 'react';
import AuthService from '@/services/authService';

interface SessionInfo {
    sessionId: string | null;
    timeRemaining: number | null;
    isExpiring: boolean;
    isExpired: boolean;
    lastActivity: number;
}

export const useSession = () => {
    const [sessionInfo, setSessionInfo] = useState<SessionInfo>({
        sessionId: null,
        timeRemaining: null,
        isExpiring: false,
        isExpired: false,
        lastActivity: Date.now()
    });

    useEffect(() => {
        const updateSessionInfo = () => {
            if (!AuthService.isAuthenticated()) {
                setSessionInfo(prev => ({
                    ...prev,
                    isExpired: true
                }));
                return;
            }

            const sessionId = sessionStorage.getItem('sessionId');
            const sessionStart = sessionStorage.getItem('sessionStartTime');

            if (sessionStart) {
                const elapsed = Date.now() - parseInt(sessionStart);
                const remaining = (15 * 60 * 1000) - elapsed;
                const remainingMinutes = Math.ceil(remaining / 1000 / 60);

                setSessionInfo({
                    sessionId: sessionId,
                    timeRemaining: remainingMinutes > 0 ? remainingMinutes : 0,
                    isExpiring: remaining <= 2 * 60 * 1000 && remaining > 0,
                    isExpired: remaining <= 0,
                    lastActivity: Date.now()
                });
            }
        };

        const interval = setInterval(updateSessionInfo, 10000);
        updateSessionInfo();

        return () => clearInterval(interval);
    }, []);

    const extendSession = async (): Promise<boolean> => {
        try {
            const response = await AuthService.apiCall('/api/sessions/extend', {
                method: 'POST'
            });

            if (response.ok) {
                sessionStorage.setItem('sessionStartTime', Date.now().toString());
                return true;
            }
            return false;
        } catch (error) {
            console.error('Failed to extend session:', error);
            return false;
        }
    };

    const endSession = (): void => {
        AuthService.logout();
    };

    return {
        sessionInfo,
        extendSession,
        endSession,
        isAuthenticated: AuthService.isAuthenticated()
    };
};