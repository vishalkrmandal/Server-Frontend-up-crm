// Frontend\src\utils\impersonation.ts
import AuthService from '@/services/authService';

interface UserData {
    id: string;
    firstname: string;
    lastname: string;
    email: string;
    role: string;
    isEmailVerified: boolean;
}
interface ImpersonationData {
    clientToken: string;
    sessionId: string;
    sessionToken: string;
    user: UserData;
    impersonationInfo: {
        isImpersonated: boolean;
        adminId: string;
    };
}

/**
 * Handles client impersonation by an admin
 * 
 * @param clientToken JWT token for the client
 * @param userData Client user data
 */
export const impersonateClient = (data: ImpersonationData, userData: UserData) => {

    const { clientToken, sessionId, sessionToken, impersonationInfo } = data;

    // Store the client token in localStorage with a different key than the admin token
    localStorage.setItem('clientToken', clientToken);
    localStorage.setItem('clientUser', JSON.stringify(userData));

    // Store session data in sessionStorage for the new tab
    const impersonationSession = {
        sessionId,
        sessionToken,
        authStatus: 'authenticated',
        sessionStartTime: Date.now().toString(),
        isImpersonated: true,
        adminId: impersonationInfo.adminId
    };

    // Flag to indicate impersonation mode - useful for UI indicators
    localStorage.setItem('isImpersonated', 'true');
    localStorage.setItem('impersonationInfo', JSON.stringify(impersonationInfo));

    // Add admin reference for returning to admin panel
    const adminToken = localStorage.getItem('adminToken');
    const adminUser = localStorage.getItem('adminUser');

    if (adminToken && adminUser) {
        localStorage.setItem('adminToken', adminToken);
        localStorage.setItem('adminUser', adminUser);
    }

    // Open client dashboard in a new tab
    // Open client dashboard in a new tab with session data
    const clientUrl = `${window.location.origin}/client`;
    const newWindow = window.open(clientUrl, '_blank');

    // Transfer session data to the new tab
    if (newWindow) {
        newWindow.addEventListener('load', () => {
            Object.entries(impersonationSession).forEach(([key, value]) => {
                newWindow.sessionStorage.setItem(key, value.toString());
            });
        });
    }
};

/**
 * Ends client impersonation and returns to admin state
 */
export const endImpersonation = async () => {

    try {
        // Get current session info
        const sessionId = sessionStorage.getItem('sessionId');

        if (sessionId) {
            // Invalidate the impersonation session
            await AuthService.apiCall(`/api/sessions/${sessionId}`, {
                method: 'DELETE'
            });
        }
    } catch (error) {
        console.error('Error ending impersonation session:', error);
    }

    // Restore admin token and user
    const adminToken = localStorage.getItem('adminToken');
    const adminUser = localStorage.getItem('adminUser');

    if (adminToken && adminUser) {
        localStorage.setItem('adminToken', adminToken);
        localStorage.setItem('adminUser', adminUser);
    }

    // Remove client-specific items
    localStorage.removeItem('clientToken');
    localStorage.removeItem('clientUser');
    localStorage.removeItem('isImpersonated');
    localStorage.removeItem('impersonationInfo');
    // localStorage.removeItem('adminToken');
    // localStorage.removeItem('adminUser');

    // Clear session storage
    sessionStorage.clear();

    // Redirect to admin panel
    window.location.href = `${window.location.origin}/admin`;
};

/**
 * Check if current session is an impersonation
 */
export const isImpersonationActive = (): boolean => {
    const isImpersonated = localStorage.getItem('isImpersonated') === 'true';
    const hasSessionData = sessionStorage.getItem('isImpersonated') === 'true';

    return isImpersonated && hasSessionData;
};

/**
 * Get impersonation info for UI display
 */
export const getImpersonationInfo = () => {
    if (!isImpersonationActive()) {
        return null;
    }

    try {
        const clientUser = JSON.parse(localStorage.getItem('clientUser') || '{}');
        const adminUser = JSON.parse(localStorage.getItem('adminUser') || '{}');
        const impersonationInfo = JSON.parse(localStorage.getItem('impersonationInfo') || '{}');

        return {
            clientName: `${clientUser.firstname} ${clientUser.lastname}`,
            clientEmail: clientUser.email,
            adminName: `${adminUser.firstname} ${adminUser.lastname}`,
            adminId: impersonationInfo.adminId,
            sessionId: sessionStorage.getItem('sessionId'),
            startTime: sessionStorage.getItem('sessionStartTime')
        };
    } catch (error) {
        console.error('Error parsing impersonation info', error);
        return null;
    }
};