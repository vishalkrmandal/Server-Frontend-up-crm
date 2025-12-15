import React, { useState } from 'react';
// import { toast } from 'sonner';
import { useTheme } from '@/context/ThemeContext';
import PlatformLinksSection from './components/PlatformLinksSection';
import BannerManagementSection from './components/BannerManagementSection';

const PlatformManagement: React.FC = () => {
    const { theme } = useTheme();
    const [activeTab, setActiveTab] = useState<'links' | 'banners'>('links');

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Platform Management</h1>
                <p className="text-muted-foreground">Manage platform links and dashboard banners</p>
            </div>

            {/* Tabs */}
            <div className={`rounded-xl ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'} shadow-sm border`}>
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        <button
                            onClick={() => setActiveTab('links')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'links'
                                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                }`}
                        >
                            Platform Links
                        </button>
                        {/* <button
                            onClick={() => setActiveTab('banners')}
                            className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${activeTab === 'banners'
                                ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300'
                                }`}
                        >
                            Banners
                        </button> */}
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'links' && <PlatformLinksSection />}
                    {activeTab === 'banners' && <BannerManagementSection />}
                </div>
            </div>
        </div>
    );
};

export default PlatformManagement;