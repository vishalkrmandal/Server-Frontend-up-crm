// src/services/AuthService.ts

import sessionConfig from '@/config/sessionConfig';

interface AuthConfig {
    ACTIVITY_EVENTS: string[];
    API_BASE_URL: string;
    STORAGE_KEYS: {
        AUTH_TOKEN: string;
        REFRESH_TOKEN: string;
        USER_PROFILE: string;
        SESSION_ID: string;
        SESSION_TOKEN: string;
        LOGIN_TIMESTAMP: string;
    };
}

const authConfig: AuthConfig = {
    ACTIVITY_EVENTS: ['keypress', 'click'],
    API_BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:5000',
    STORAGE_KEYS: {
        AUTH_TOKEN: 'authToken',
        REFRESH_TOKEN: 'refreshToken',
        USER_PROFILE: 'userProfile',
        SESSION_ID: 'sessionId',
        SESSION_TOKEN: 'sessionToken',
        LOGIN_TIMESTAMP: 'loginTimestamp'
    }
};

// Global state variables
let activityTimer: NodeJS.Timeout | null = null;
let lastActivity: number = Date.now();
let isActivityListenerActive: boolean = false;

console.log("lastActivity:", lastActivity);
console.log('AuthService initialized with session timeout:', sessionConfig.SESSION_TIMEOUT, 'ms');

const createAuthService = () => {
    // ... (keep init, login, isAuthenticated, hasValidJWT, hasValidSession methods as is)

    const init = () => {
        initializeActivityTracking();
        setupStorageListener();
    };

    const login = async (credentials: any, navigate: any): Promise<void> => {
        try {
            const response = await fetch(`${authConfig.API_BASE_URL}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(credentials),
            });

            const data = await response.json();

            if (data.success) {
                const { token, sessionId, sessionToken, refreshToken, user } = data;
                const role = user.role;

                // Store in localStorage (persistent)
                localStorage.setItem(`${role}Token`, token);
                localStorage.setItem(`${role}User`, JSON.stringify(user));
                localStorage.setItem(authConfig.STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
                localStorage.setItem(authConfig.STORAGE_KEYS.LOGIN_TIMESTAMP, Date.now().toString());

                // Store in sessionStorage (tab-specific)
                sessionStorage.setItem(authConfig.STORAGE_KEYS.SESSION_ID, sessionId);
                sessionStorage.setItem(authConfig.STORAGE_KEYS.SESSION_TOKEN, sessionToken);
                sessionStorage.setItem('authStatus', 'authenticated');
                sessionStorage.setItem('sessionStartTime', Date.now().toString());

                startSessionManagement();

                // Role-based navigation
                if (role === 'superadmin') {
                    navigate('/superadmin/configure');
                } else if (role === 'admin') {
                    navigate('/admin/dashboard');
                } else if (role === 'agent') {
                    navigate('/agent/dashboard');
                } else {
                    navigate('/client/dashboard');
                }
            } else {
                throw new Error(data.message || 'Login failed');
            }
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    };

    const isAuthenticated = (): boolean => {
        const hasJWT = hasValidJWT();
        const hasSession = hasValidSession();
        return hasJWT && hasSession;
    };

    const hasValidJWT = (): boolean => {
        const roles = ['client', 'admin', 'agent', 'superadmin'];
        return roles.some(role => {
            const token = localStorage.getItem(`${role}Token`);
            const user = localStorage.getItem(`${role}User`);
            return token && user;
        });
    };

    const hasValidSession = (): boolean => {
        const sessionId = sessionStorage.getItem(authConfig.STORAGE_KEYS.SESSION_ID);
        const sessionToken = sessionStorage.getItem(authConfig.STORAGE_KEYS.SESSION_TOKEN);
        const authStatus = sessionStorage.getItem('authStatus');
        return !!(sessionId && sessionToken && authStatus === 'authenticated');
    };

    const getAuthHeaders = (): Record<string, string> => {
        const activeRole = getActiveRole();
        const token = activeRole ? localStorage.getItem(`${activeRole}Token`) : null;
        const sessionId = sessionStorage.getItem(authConfig.STORAGE_KEYS.SESSION_ID);
        const sessionToken = sessionStorage.getItem(authConfig.STORAGE_KEYS.SESSION_TOKEN);

        const headers: Record<string, string> = {
            'Content-Type': 'application/json',
        };

        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        if (sessionId && sessionToken) {
            headers['X-Session-ID'] = sessionId;
            headers['X-Session-Token'] = sessionToken;
        }

        return headers;
    };

    const apiCall = async (url: string, options: RequestInit = {}): Promise<Response> => {
        const headers = getAuthHeaders();

        const response = await fetch(url, {
            ...options,
            headers: { ...headers, ...options.headers }
        });

        if (response.status === 401) {
            const refreshed = await refreshToken();
            if (!refreshed) {
                logout();
                window.location.href = '/login';
                throw new Error('Authentication failed');
            }

            const newHeaders = getAuthHeaders();
            return fetch(url, {
                ...options,
                headers: { ...newHeaders, ...options.headers }
            });
        }

        updateActivity();
        return response;
    };

    // Activity tracking
    const initializeActivityTracking = (): void => {
        if (isActivityListenerActive) return;

        const handleActivity = () => {
            updateActivity();
        };

        authConfig.ACTIVITY_EVENTS.forEach(event => {
            document.addEventListener(event, handleActivity, true);
        });

        isActivityListenerActive = true;
    };

    const updateActivity = (): void => {
        lastActivity = Date.now();

        if (isAuthenticated()) {
            extendSession();
        }
    };

    // Session management - UPDATED with sessionConfig
    const startSessionManagement = (): void => {
        resetActivityTimer();
    };

    const resetActivityTimer = (): void => {
        if (activityTimer) {
            clearTimeout(activityTimer);
        }

        activityTimer = setTimeout(() => {
            handleSessionTimeout();
        }, sessionConfig.SESSION_TIMEOUT); // UPDATED: using centralized config
    };

    const extendSession = async (): Promise<void> => {
        try {
            const response = await fetch(`${authConfig.API_BASE_URL}/api/sessions/extend`, {
                method: 'POST',
                headers: getAuthHeaders()
            });

            if (response.ok) {
                resetActivityTimer();
                sessionStorage.setItem('sessionStartTime', Date.now().toString());
            }
        } catch (error) {
            console.error('Session extension failed:', error);
        }
    };

    const handleSessionTimeout = (): void => {
        console.log('Session timed out due to inactivity');
        logout(undefined, undefined, 'Session expired due to inactivity');
    };

    const logout = (role?: string, navigate?: any, reason?: string): void => {
        if (role) {
            localStorage.removeItem(`${role}Token`);
            localStorage.removeItem(`${role}User`);
        } else {
            ['client', 'admin', 'agent', 'superadmin'].forEach(r => {
                localStorage.removeItem(`${r}Token`);
                localStorage.removeItem(`${r}User`);
            });
            localStorage.removeItem(authConfig.STORAGE_KEYS.REFRESH_TOKEN);
            localStorage.removeItem(authConfig.STORAGE_KEYS.LOGIN_TIMESTAMP);
        }

        sessionStorage.clear();
        localStorage.clear();

        localStorage.setItem('logout-event', Date.now().toString());
        localStorage.removeItem('logout-event');

        if (activityTimer) {
            clearTimeout(activityTimer);
        }

        if (navigate) {
            navigate('/login');
        }

        if (reason) {
            console.log('Logout reason:', reason);
        }
    };

    const setupStorageListener = (): void => {
        window.addEventListener('storage', (e) => {
            if (e.key === 'logout-event') {
                forceLogout();
            }
        });
    };

    const forceLogout = (): void => {
        sessionStorage.clear();
        if (activityTimer) {
            clearTimeout(activityTimer);
        }
        window.location.href = '/login';
    };

    const refreshToken = async (): Promise<boolean> => {
        try {
            const refreshTokenValue = localStorage.getItem(authConfig.STORAGE_KEYS.REFRESH_TOKEN);
            if (!refreshTokenValue) return false;

            const response = await fetch(`${authConfig.API_BASE_URL}/api/auth/refresh`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ refreshToken: refreshTokenValue })
            });

            const data = await response.json();

            if (data.success) {
                const { token, user } = data;
                localStorage.setItem(`${user.role}Token`, token);
                return true;
            }

            return false;
        } catch (error) {
            console.error('Token refresh failed:', error);
            return false;
        }
    };

    const getActiveRole = (): string | null => {
        const roles = ['superadmin', 'admin', 'agent', 'client'];
        const currentPath = window.location.pathname;

        for (const role of roles) {
            if (currentPath.startsWith(`/${role}`) && hasValidTokenForRole(role)) {
                return role;
            }
        }

        for (const role of roles) {
            if (hasValidTokenForRole(role)) {
                return role;
            }
        }

        return null;
    };

    const hasValidTokenForRole = (role: string): boolean => {
        const token = localStorage.getItem(`${role}Token`);
        const user = localStorage.getItem(`${role}User`);
        return !!(token && user);
    };

    const storeIntendedDestination = (url: string): void => {
        if (validateRedirectUrl(url)) {
            sessionStorage.setItem('intendedDestination', url);
        }
    };

    const handleSmartRedirect = (navigate: any): void => {
        const intended = sessionStorage.getItem('intendedDestination');
        if (intended && validateRedirectUrl(intended)) {
            sessionStorage.removeItem('intendedDestination');
            navigate(intended);
        }
    };

    const validateRedirectUrl = (url: string): boolean => {
        try {
            const parsedUrl = new URL(url, window.location.origin);
            const allowedOrigins = [window.location.origin];

            return allowedOrigins.includes(parsedUrl.origin) &&
                !url.includes('login') &&
                !url.includes('logout');
        } catch {
            return false;
        }
    };

    init();

    return {
        login,
        isAuthenticated,
        getAuthHeaders,
        apiCall,
        logout,
        getActiveRole,
        storeIntendedDestination,
        handleSmartRedirect
    };
};

export default createAuthService();