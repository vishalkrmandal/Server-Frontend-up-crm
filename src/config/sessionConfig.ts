// src/config/sessionConfig.ts

interface SessionConfig {
    SESSION_TIMEOUT: number;
    SESSION_WARNING_TIME: number;
    SESSION_CHECK_INTERVAL: number;
    JWT_EXPIRY: string;

    // Computed values
    getTimeRemaining: (sessionStart: number) => number;
    shouldShowWarning: (remaining: number) => boolean;
    isSessionExpired: (remaining: number) => boolean;
}

const SESSION_TIMEOUT = parseInt(import.meta.env.VITE_SESSION_TIMEOUT || '3600000'); // 1 hour default
const SESSION_WARNING_TIME = parseInt(import.meta.env.VITE_SESSION_WARNING_TIME || '120000'); // 2 minutes default
const SESSION_CHECK_INTERVAL = parseInt(import.meta.env.VITE_SESSION_CHECK_INTERVAL || '10000'); // 10 seconds default
const JWT_EXPIRY = import.meta.env.VITE_JWT_EXPIRY || '1h';

export const sessionConfig: SessionConfig = {
    SESSION_TIMEOUT,
    SESSION_WARNING_TIME,
    SESSION_CHECK_INTERVAL,
    JWT_EXPIRY,

    // Helper methods
    getTimeRemaining: (sessionStart: number): number => {
        const elapsed = Date.now() - sessionStart;
        return SESSION_TIMEOUT - elapsed;
    },

    shouldShowWarning: (remaining: number): boolean => {
        return remaining <= SESSION_WARNING_TIME && remaining > 0;
    },

    isSessionExpired: (remaining: number): boolean => {
        return remaining <= 0;
    }
};

export default sessionConfig;