import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { PlayCircle, Apple, Laptop, Globe, Trash2, Save } from 'lucide-react';
import { platformApi, PlatformLinks } from '@/api/platformApi';
import { useTheme } from '@/context/ThemeContext';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const PlatformLinksSection: React.FC = () => {
    const { theme } = useTheme();
    const [links, setLinks] = useState<PlatformLinks | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; platform: string; name: string }>({
        open: false,
        platform: '',
        name: ''
    });

    const platformConfig = [
        { key: 'playStore', name: 'Play Store', icon: PlayCircle, placeholder: 'https://play.google.com/store/apps/...' },
        { key: 'appStore', name: 'App Store', icon: Apple, placeholder: 'https://apps.apple.com/...' },
        { key: 'desktop', name: 'Desktop', icon: Laptop, placeholder: 'https://yoursite.com/desktop-download' },
        { key: 'mac', name: 'Mac', icon: Laptop, placeholder: 'https://yoursite.com/mac-download' },
        { key: 'webPlatform', name: 'Web Platform', icon: Globe, placeholder: 'https://yoursite.com/web-platform' },
    ];

    useEffect(() => {
        fetchLinks();
    }, []);

    const fetchLinks = async () => {
        try {
            setLoading(true);
            const data = await platformApi.getAdminLinks();
            setLinks(data);
        } catch (error) {
            toast.error('Failed to load platform links');
        } finally {
            setLoading(false);
        }
    };
    const handleUpdate = async () => {
        if (!links) return;

        try {
            setSaving(true);
            const data = await platformApi.updateLinks({
                playStore: links.playStore,
                appStore: links.appStore,
                desktop: links.desktop,
                mac: links.mac,
                webPlatform: links.webPlatform,
            });
            toast.success('Platform links updated successfully');
            setLinks(data);
        } catch (error) {
            toast.error('Failed to update platform links');
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        try {
            const data = await platformApi.deleteLink(deleteDialog.platform);
            toast.success(`${deleteDialog.name} link deleted successfully`);
            setLinks(data);
            setDeleteDialog({ open: false, platform: '', name: '' });
        } catch (error) {
            toast.error('Failed to delete link');
        }
    };

    const handleInputChange = (key: string, value: string) => {
        if (links) {
            setLinks({ ...links, [key]: value });
        }
    };

    if (loading) {
        return <div className="flex justify-center py-12">Loading...</div>;
    }

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-xl font-semibold">Platform Download Links</h2>
                    <p className="text-sm text-muted-foreground">Configure links for different platforms</p>
                </div>
                <button
                    onClick={handleUpdate}
                    disabled={saving}
                    className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
                >
                    <Save className="w-4 h-4" />
                    {saving ? 'Saving...' : 'Save All Changes'}
                </button>
            </div>

            <div className="grid grid-cols-1 gap-4">
                {platformConfig.map(({ key, name, icon: Icon, placeholder }) => (
                    <div
                        key={key}
                        className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'
                            }`}
                    >
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-lg ${theme === 'dark' ? 'bg-gray-800' : 'bg-white'}`}>
                                <Icon className="w-6 h-6 text-blue-600" />
                            </div>
                            <div className="flex-1 space-y-2">
                                <label className="block text-sm font-medium">{name}</label>
                                <div className="flex gap-2">
                                    <input
                                        type="url"
                                        value={links?.[key as keyof PlatformLinks] as string || ''}
                                        onChange={(e) => handleInputChange(key, e.target.value)}
                                        placeholder={placeholder}
                                        className={`flex-1 px-4 py-2 rounded-lg border ${theme === 'dark'
                                            ? 'bg-gray-800 border-gray-700 text-white'
                                            : 'bg-white border-gray-300 text-gray-900'
                                            } focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                                    />
                                    <button
                                        onClick={() => setDeleteDialog({ open: true, platform: key, name })}
                                        disabled={!links?.[key as keyof PlatformLinks]}
                                        className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Delete Confirmation Dialog */}
            <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete {deleteDialog.name} Link?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This will remove the {deleteDialog.name} link. Users won't be able to access this download option until a new link is added.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
};

export default PlatformLinksSection;