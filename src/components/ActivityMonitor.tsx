import React, { useEffect, useState } from 'react';
import { AlertTriangle, Clock } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import AuthService from '@/services/authService';


const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

interface ActivityMonitorProps {
    onSessionExpiring?: (timeRemaining: number) => void;
    onSessionExpired?: () => void;
}

const ActivityMonitor: React.FC<ActivityMonitorProps> = ({
    onSessionExpiring,
    onSessionExpired
}) => {
    const [timeRemaining, setTimeRemaining] = useState<number | null>(null);
    const [showWarning, setShowWarning] = useState(false);
    const [isExpired, setIsExpired] = useState(false);

    useEffect(() => {
        const checkSession = () => {
            const currentPath = sessionStorage.getItem('currentPath');
            let userRole = 'client'; // default
            console.log('Current Path:', currentPath);

            if (currentPath) {
                if (currentPath.startsWith('/admin/')) {
                    userRole = 'admin';
                } else if (currentPath.startsWith('/superadmin/')) {
                    userRole = 'superadmin';
                } else if (currentPath.startsWith('/agent/')) {
                    userRole = 'agent';
                }
            }

            if (!AuthService.isAuthenticated()) {
                // Store the role before session data gets cleared
                setIsExpired(true);
                onSessionExpired?.();
                return;
            }

            const sessionStart = sessionStorage.getItem('sessionStartTime');
            if (sessionStart) {
                const elapsed = Date.now() - parseInt(sessionStart);
                const remaining = (3 * 60 * 1000) - elapsed; // 3 minutes
                const remainingMinutes = Math.ceil(remaining / 1000 / 60);

                if (remaining <= 0) {
                    setIsExpired(true);
                    setShowWarning(false);
                    onSessionExpired?.();
                } else if (remaining <= 2 * 60 * 1000) { // 2 minutes warning
                    setTimeRemaining(remainingMinutes);
                    setShowWarning(true);
                    setIsExpired(false);
                    onSessionExpiring?.(remainingMinutes);
                } else {
                    setTimeRemaining(null);
                    setShowWarning(false);
                    setIsExpired(false);
                }
            }
        };

        const interval = setInterval(checkSession, 10000); // Check every 10 seconds
        checkSession();

        return () => clearInterval(interval);
    }, [onSessionExpiring, onSessionExpired]);

    const handleExtendSession = async () => {
        try {
            const response = await AuthService.apiCall(`${API_BASE_URL}/api/sessions/extend`, {
                method: 'POST'
            });
            console.log('Extend session response:', response);
            if (response.ok) {
                // Update session start time
                sessionStorage.setItem('sessionStartTime', Date.now().toString());
                setShowWarning(false);
                setTimeRemaining(null);
            }
        } catch (error) {
            console.error('Failed to extend session:', error);
        }
    };

    if (isExpired) {
        return (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999]">
                <Alert className="w-96 border-red-500 bg-red-50 dark:bg-red-900/20">
                    <AlertTriangle className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-red-800 dark:text-red-200">
                        <div className="font-medium mb-2">Session Expired</div>
                        <p className="text-sm mb-4">Your session has expired due to inactivity. Please log in again.</p>
                        <Button
                            onClick={() => {
                                const currentPath = sessionStorage.getItem('currentPath');
                                let role = 'client'; // default

                                if (currentPath) {
                                    if (currentPath.startsWith('/admin/')) {
                                        role = 'admin';
                                    } else if (currentPath.startsWith('/superadmin/')) {
                                        role = 'superadmin';
                                    } else if (currentPath.startsWith('/agent/')) {
                                        role = 'agent';
                                    }
                                    // client is already the default
                                }

                                if (role === 'admin') {
                                    window.location.href = '/login/admin';
                                } else if (role === 'superadmin') {
                                    window.location.href = '/login/superadmin';
                                } else if (role === 'agent') {
                                    window.location.href = '/login/agent';
                                } else {
                                    window.location.href = '/login';
                                }
                            }}
                            className="w-full bg-red-600 hover:bg-red-700"
                        >
                            Go to Login
                        </Button>
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    if (showWarning && timeRemaining) {
        return (
            <div className="fixed bottom-4 right-4 z-50">
                <Alert className="w-80 border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 animate-bounce">
                    <Clock className="h-4 w-4 text-yellow-600" />
                    <AlertDescription className="text-yellow-800 dark:text-yellow-200">
                        <div className="font-medium mb-2">Session Expiring Soon</div>
                        <p className="text-sm mb-3">
                            Your session will expire in {timeRemaining} minute{timeRemaining !== 1 ? 's' : ''}.
                        </p>
                        <div className="flex gap-2">
                            <Button
                                size="sm"
                                onClick={handleExtendSession}
                                className="bg-yellow-600 hover:bg-yellow-700 text-white"
                            >
                                Extend Session
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setShowWarning(false)}
                                className="border-yellow-600 text-yellow-600"
                            >
                                Dismiss
                            </Button>
                        </div>
                    </AlertDescription>
                </Alert>
            </div>
        );
    }

    return null;
};

export default ActivityMonitor;