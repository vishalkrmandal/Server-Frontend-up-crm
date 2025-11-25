import React, { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { Upload, Trash2, Edit2, Eye, EyeOff } from 'lucide-react';
import { platformApi, Banner } from '@/api/platformApi';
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

const BannerManagementSection: React.FC = () => {
    const { theme } = useTheme();
    const [banners, setBanners] = useState<Banner[]>([]);
    const [loading, setLoading] = useState(true);
    const [uploading, setUploading] = useState(false);
    const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; banner: Banner | null }>({
        open: false,
        banner: null
    });
    const [editDialog, setEditDialog] = useState<{ open: boolean; banner: Banner | null }>({
        open: false,
        banner: null
    });

    // Upload form state
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [uploadSize, setUploadSize] = useState<string>('medium');
    const [previewUrl, setPreviewUrl] = useState<string>('');

    // Edit form state
    const [editFile, setEditFile] = useState<File | null>(null);
    const [editSize, setEditSize] = useState<string>('');
    const [editPreviewUrl, setEditPreviewUrl] = useState<string>('');

    useEffect(() => {
        fetchBanners();
    }, []);

    const fetchBanners = async () => {
        try {
            setLoading(true);
            const data = await platformApi.getAdminBanners();
            setBanners(data);
        } catch (error) {
            toast.error('Failed to load banners');
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean = false) => {
        const file = e.target.files?.[0];
        if (file) {
            if (!file.type.startsWith('image/')) {
                toast.error('Please select an image file');
                return;
            }
            if (file.size > 5 * 1024 * 1024) {
                toast.error('File size must be less than 5MB');
                return;
            }

            const url = URL.createObjectURL(file);
            if (isEdit) {
                setEditFile(file);
                setEditPreviewUrl(url);
            } else {
                setUploadFile(file);
                setPreviewUrl(url);
            }
        }
    };

    const handleUpload = async () => {
        if (!uploadFile) {
            toast.error('Please select an image');
            return;
        }

        try {
            setUploading(true);
            await platformApi.uploadBanner(uploadFile, uploadSize);
            toast.success('Banner uploaded successfully');
            setUploadFile(null);
            setPreviewUrl('');
            setUploadSize('medium');
            fetchBanners();
        } catch (error) {
            toast.error('Failed to upload banner');
        } finally {
            setUploading(false);
        }
    };

    const handleUpdate = async () => {
        if (!editDialog.banner) return;

        try {
            await platformApi.updateBanner(
                editDialog.banner._id,
                editFile,
                editSize || editDialog.banner.size
            );
            toast.success('Banner updated successfully');
            setEditDialog({ open: false, banner: null });
            setEditFile(null);
            setEditPreviewUrl('');
            setEditSize('');
            fetchBanners();
        } catch (error) {
            toast.error('Failed to update banner');
        }
    };

    const handleToggleActive = async (banner: Banner) => {
        try {
            await platformApi.updateBanner(banner._id, null, undefined, !banner.isActive);
            toast.success(`Banner ${!banner.isActive ? 'activated' : 'deactivated'} successfully`);
            fetchBanners();
        } catch (error) {
            toast.error('Failed to update banner status');
        }
    };

    const handleDelete = async () => {
        if (!deleteDialog.banner) return;

        try {
            await platformApi.deleteBanner(deleteDialog.banner._id);
            toast.success('Banner deleted successfully');
            setDeleteDialog({ open: false, banner: null });
            fetchBanners();
        } catch (error) {
            toast.error('Failed to delete banner');
        }
    };

    const getSizeLabel = (size: string) => {
        const labels = {
            small: 'Small (300x100)',
            medium: 'Medium (728x90)',
            large: 'Large (970x250)',
            full: 'Full Width (1920x400)'
        };
        return labels[size as keyof typeof labels] || size;
    };

    return (
        <div className="space-y-6">
            {/* Upload Section */}
            <div className={`p-6 rounded-lg border ${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                <h2 className="text-xl font-semibold mb-4">Upload New Banner</h2>
                <div className="space-y-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Select Size</label>
                        <select
                            value={uploadSize}
                            onChange={(e) => setUploadSize(e.target.value)}
                            className={`w-full px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'
                                }`}
                        >
                            <option value="small">Small (300x100)</option>
                            <option value="medium">Medium (728x90)</option>
                            <option value="large">Large (970x250)</option>
                            <option value="full">Full Width (1920x400)</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-2">Upload Image</label>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => handleFileChange(e, false)}
                            className={`w-full px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'
                                }`}
                        />
                    </div>

                    {previewUrl && (
                        <div>
                            <label className="block text-sm font-medium mb-2">Preview</label>
                            <img src={previewUrl} alt="Preview" className="max-w-full h-auto rounded-lg border" />
                        </div>
                    )}

                    <button
                        onClick={handleUpload}
                        disabled={!uploadFile || uploading}
                        className="flex items-center gap-2 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50"
                    >
                        <Upload className="w-4 h-4" />
                        {uploading ? 'Uploading...' : 'Upload Banner'}
                    </button>
                </div>
            </div>

            {/* Banners List */}
            <div>
                <h2 className="text-xl font-semibold mb-4">Existing Banners</h2>
                {loading ? (
                    <div className="text-center py-12">Loading banners...</div>
                ) : banners.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground">No banners uploaded yet</div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        {banners.map((banner) => (
                            <div
                                key={banner._id}
                                className={`p-4 rounded-lg border ${theme === 'dark' ? 'bg-gray-900 border-gray-700' : 'bg-white border-gray-200'
                                    }`}
                            >
                                <div className="flex items-start gap-4">
                                    <img
                                        src={`${import.meta.env.VITE_API_URL}${banner.imageUrl}`}
                                        alt="Banner"
                                        className="w-48 h-auto rounded border"
                                    />
                                    <div className="flex-1">
                                        <div className="flex justify-between items-start mb-2">
                                            <div>
                                                <p className="font-medium">{getSizeLabel(banner.size)}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    Uploaded {new Date(banner.createdAt).toLocaleDateString()}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleToggleActive(banner)}
                                                    className={`p-2 rounded-lg ${banner.isActive
                                                        ? 'bg-green-100 text-green-600 dark:bg-green-900/30'
                                                        : 'bg-gray-100 text-gray-600 dark:bg-gray-800'
                                                        }`}
                                                    title={banner.isActive ? 'Active' : 'Inactive'}
                                                >
                                                    {banner.isActive ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                                                </button>
                                                <button
                                                    onClick={() => {
                                                        setEditDialog({ open: true, banner });
                                                        setEditSize(banner.size);
                                                    }}
                                                    className="p-2 bg-blue-100 text-blue-600 dark:bg-blue-900/30 rounded-lg"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                                <button
                                                    onClick={() => setDeleteDialog({ open: true, banner })}
                                                    className="p-2 bg-red-100 text-red-600 dark:bg-red-900/30 rounded-lg"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>
                                        </div>
                                        <div className={`inline-block px-3 py-1 rounded-full text-xs ${banner.isActive
                                            ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                            : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                                            }`}>
                                            {banner.isActive ? 'Active' : 'Inactive'}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Edit Dialog */}
            <AlertDialog open={editDialog.open} onOpenChange={(open) => setEditDialog({ ...editDialog, open })}>
                <AlertDialogContent className="max-w-2xl">
                    <AlertDialogHeader>
                        <AlertDialogTitle>Edit Banner</AlertDialogTitle>
                    </AlertDialogHeader>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-2">Size</label>
                            <select
                                value={editSize}
                                onChange={(e) => setEditSize(e.target.value)}
                                className={`w-full px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'
                                    }`}
                            >
                                <option value="small">Small (300x100)</option>
                                <option value="medium">Medium (728x90)</option>
                                <option value="large">Large (970x250)</option>
                                <option value="full">Full Width (1920x400)</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-2">Replace Image (Optional)</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => handleFileChange(e, true)}
                                className={`w-full px-4 py-2 rounded-lg border ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-300'
                                    }`}
                            />
                        </div>

                        {editPreviewUrl ? (
                            <img src={editPreviewUrl} alt="New preview" className="max-w-full h-auto rounded-lg border" />
                        ) : editDialog.banner && (
                            <img
                                src={`${import.meta.env.VITE_API_URL}${editDialog.banner.imageUrl}`}
                                alt="Current banner"
                                className="max-w-full h-auto rounded-lg border"
                            />
                        )}
                    </div>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={() => {
                            setEditFile(null);
                            setEditPreviewUrl('');
                            setEditSize('');
                        }}>
                            Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction onClick={handleUpdate} className="bg-blue-600 hover:bg-blue-700">
                            Update Banner
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {/* Delete Dialog */}
            <AlertDialog open={deleteDialog.open} onOpenChange={(open) => setDeleteDialog({ ...deleteDialog, open })}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Banner?</AlertDialogTitle>
                        <AlertDialogDescription>
                            This action cannot be undone. The banner will be permanently deleted.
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

export default BannerManagementSection;