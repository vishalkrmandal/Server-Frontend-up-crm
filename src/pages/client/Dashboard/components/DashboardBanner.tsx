import React, { useEffect, useState } from 'react';
import { platformApi, Banner } from '@/api/platformApi';
import { useTheme } from '@/context/ThemeContext';
import { X } from 'lucide-react';

const DashboardBanner: React.FC = () => {
    const { theme } = useTheme();
    const [banners, setBanners] = useState<Banner[]>([]);
    const [loading, setLoading] = useState(true);
    const [closedBanners, setClosedBanners] = useState<string[]>([]);

    useEffect(() => {
        const fetchBanners = async () => {
            try {
                const data = await platformApi.getActiveBanners();
                setBanners(data);
            } catch (error) {
                console.error('Failed to load banners');
            } finally {
                setLoading(false);
            }
        };
        fetchBanners();

        // Load closed banners from localStorage
        const closed = localStorage.getItem('closedBanners');
        if (closed) {
            setClosedBanners(JSON.parse(closed));
        }
    }, []);

    const handleClose = (bannerId: string) => {
        const updated = [...closedBanners, bannerId];
        setClosedBanners(updated);
        localStorage.setItem('closedBanners', JSON.stringify(updated));
    };

    const getSizeClass = (size: string) => {
        switch (size) {
            case 'small': return 'max-w-md mx-auto';
            case 'medium': return 'max-w-3xl mx-auto';
            case 'large': return 'max-w-5xl mx-auto';
            case 'full': return 'w-full';
            default: return 'max-w-3xl mx-auto';
        }
    };

    if (loading || banners.length === 0) {
        return null;
    }

    const visibleBanners = banners.filter(banner => !closedBanners.includes(banner._id));

    if (visibleBanners.length === 0) {
        return null;
    }

    return (
        <div className="space-y-4">
            {visibleBanners.map((banner) => (
                <div
                    key={banner._id}
                    className={`relative ${getSizeClass(banner.size)} rounded-xl overflow-hidden shadow-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'
                        }`}
                >
                    <button
                        onClick={() => handleClose(banner._id)}
                        className="absolute top-2 right-2 z-10 p-1 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
                        aria-label="Close banner"
                    >
                        <X className="w-4 h-4" />
                    </button>
                    <img
                        src={`${import.meta.env.VITE_API_URL}${banner.imageUrl}`}
                        alt="Dashboard Banner"
                        className="w-full h-auto"
                    />
                </div>
            ))}
        </div>
    );
};

export default DashboardBanner;