// Frontend/src/pages/client/Dashboard/components/KYCVerificationPopup.tsx
import React, { useEffect, useState } from 'react';
import { X, ShieldAlert, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface KYCVerificationPopupProps {
    isOpen: boolean;
    onClose: () => void;
    profileIncomplete: boolean;
}

const KYCVerificationPopup: React.FC<KYCVerificationPopupProps> = ({
    isOpen,
    onClose,
    profileIncomplete
}) => {
    const navigate = useNavigate();
    const [timeLeft, setTimeLeft] = useState(5);

    // Reset timer when popup opens
    useEffect(() => {
        if (!isOpen || !profileIncomplete) {
            return;
        }
        setTimeLeft(5);
    }, [isOpen, profileIncomplete]);

    // Countdown timer
    useEffect(() => {
        if (!isOpen || !profileIncomplete) {
            return;
        }

        if (timeLeft === 0) {
            onClose();
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [isOpen, profileIncomplete, timeLeft, onClose]);

    // Don't render if not open or profile is complete
    if (!isOpen || !profileIncomplete) return null;

    const handleCompleteKYC = () => {
        onClose();
        navigate('/client/profile/my-profile');
    };

    return (
        <>
            {/* Backdrop */}
            <div
                className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 transition-opacity duration-300"
                onClick={onClose}
            />

            {/* Popup - Mobile Responsive */}
            <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 pointer-events-none">
                <div
                    className="bg-white dark:bg-gray-900 rounded-xl sm:rounded-2xl shadow-2xl max-w-md w-full pointer-events-auto transform transition-all duration-300 scale-100 animate-in fade-in slide-in-from-bottom-4 max-h-[95vh] overflow-y-auto"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Header */}
                    <div className="relative bg-gradient-to-r from-orange-500 to-red-500 p-4 sm:p-6 rounded-t-xl sm:rounded-t-2xl">
                        <button
                            onClick={onClose}
                            className="absolute top-3 right-3 sm:top-4 sm:right-4 text-white hover:bg-white/20 rounded-full p-1.5 transition-colors"
                            aria-label="Close popup"
                        >
                            <X className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>

                        <div className="flex items-start sm:items-center gap-3 pr-8">
                            <div className="bg-white/20 backdrop-blur-sm rounded-full p-2 sm:p-3 flex-shrink-0">
                                <ShieldAlert className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <h2 className="text-lg sm:text-2xl font-bold text-white break-words">
                                    KYC Verification Required
                                </h2>
                                <p className="text-white/90 text-xs sm:text-sm mt-1 break-words">
                                    Complete your profile to unlock all features
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-4 sm:p-6 space-y-3 sm:space-y-4">
                        {/* Status Banner */}
                        <div className="bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-3 sm:p-4">
                            <div className="flex items-start gap-2 sm:gap-3">
                                <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-orange-600 dark:text-orange-400 mt-0.5 flex-shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <h3 className="font-semibold text-sm sm:text-base text-orange-900 dark:text-orange-100 mb-1">
                                        Your Account is Incomplete
                                    </h3>
                                    <p className="text-xs sm:text-sm text-orange-700 dark:text-orange-300 break-words">
                                        To ensure account security and enable withdrawals, please complete your KYC verification.
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Benefits List */}
                        <div className="space-y-2 sm:space-y-3">
                            <p className="text-xs sm:text-sm font-semibold text-gray-700 dark:text-gray-300">
                                Complete KYC to unlock:
                            </p>

                            {[
                                'Process withdrawal requests',
                                'Higher transaction limits',
                                'Enhanced account security',
                                'Access to premium features'
                            ].map((benefit, index) => (
                                <div
                                    key={index}
                                    className="flex items-start sm:items-center gap-2 sm:gap-3 text-xs sm:text-sm text-gray-600 dark:text-gray-400"
                                >
                                    <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5 text-green-500 flex-shrink-0 mt-0.5 sm:mt-0" />
                                    <span className="break-words">{benefit}</span>
                                </div>
                            ))}
                        </div>

                        {/* Auto-close timer */}
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-2.5 sm:p-3 text-center">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                This popup will auto-close in{' '}
                                <span className="font-bold text-gray-700 dark:text-gray-300">
                                    {timeLeft}s
                                </span>
                            </p>
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-4 sm:p-6 pt-0 space-y-2 sm:space-y-3">
                        <button
                            onClick={handleCompleteKYC}
                            className="w-full bg-gradient-to-r from-orange-500 to-red-500 hover:from-orange-600 hover:to-red-600 text-white font-semibold py-2.5 sm:py-3 px-4 rounded-lg sm:rounded-xl transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 active:scale-95 text-sm sm:text-base"
                        >
                            Complete KYC Now
                            <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                        </button>

                        <button
                            onClick={onClose}
                            className="w-full bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 font-medium py-2.5 sm:py-3 px-4 rounded-lg sm:rounded-xl transition-colors active:scale-95 text-sm sm:text-base"
                        >
                            I'll Do This Later
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
};

export default KYCVerificationPopup;