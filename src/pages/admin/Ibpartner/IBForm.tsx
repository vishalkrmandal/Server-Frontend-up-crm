// Frontend\src\pages\admin\Ibpartner\IBForm.tsx
import { useState, useEffect } from 'react';
import { Search, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface User {
    _id: string;
    firstname: string;
    lastname: string;
    email: string;
    isEmailVerified: boolean;
}

export default function IBForm() {
    const [parentEmail, setParentEmail] = useState('');
    const [userEmail, setUserEmail] = useState('');
    const [parentSearchResults, setParentSearchResults] = useState<User[]>([]);
    const [userSearchResults, setUserSearchResults] = useState<User[]>([]);
    const [selectedParent, setSelectedParent] = useState<User | null>(null);
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [searchingParent, setSearchingParent] = useState(false);
    const [searchingUser, setSearchingUser] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [showParentDropdown, setShowParentDropdown] = useState(false);
    const [showUserDropdown, setShowUserDropdown] = useState(false);

    // Get auth headers
    const getAuthHeaders = () => {
        const token = localStorage.getItem('adminToken');
        const sessionId = sessionStorage.getItem('sessionId');
        const sessionToken = sessionStorage.getItem('sessionToken');

        if (!token) {
            throw new Error('Authentication token not found');
        }

        return {
            Authorization: `Bearer ${token}`,
            'X-Session-ID': sessionId || '',
            'X-Session-Token': sessionToken || ''
        };
    };

    // Debounced search for parent email
    useEffect(() => {
        // Don't search if already selected
        if (selectedParent) {
            return;
        }

        if (parentEmail.length < 2) {
            setParentSearchResults([]);
            return;
        }

        const timer = setTimeout(async () => {
            await searchUsers(parentEmail, 'parent');
        }, 300);

        return () => clearTimeout(timer);
    }, [parentEmail, selectedParent]);

    // Debounced search for user email
    useEffect(() => {
        // Don't search if already selected
        if (selectedUser) {
            return;
        }

        if (userEmail.length < 2) {
            setUserSearchResults([]);
            return;
        }

        const timer = setTimeout(async () => {
            await searchUsers(userEmail, 'user');
        }, 300);

        return () => clearTimeout(timer);
    }, [userEmail, selectedUser]);

    const searchUsers = async (email: string, type: 'parent' | 'user') => {
        try {
            if (type === 'parent') {
                setSearchingParent(true);
            } else {
                setSearchingUser(true);
            }

            const headers = getAuthHeaders();
            const response = await axios.get(
                `${API_BASE_URL}/api/admin/ib-form/search-users?email=${email}`,
                { headers }
            );

            if (response.data.success) {
                if (type === 'parent') {
                    setParentSearchResults(response.data.data);
                    setShowParentDropdown(true);
                } else {
                    setUserSearchResults(response.data.data);
                    setShowUserDropdown(true);
                }
            }
        } catch (error: any) {
            console.error('Search error:', error);
            if (error.message === 'Authentication token not found') {
                toast.error('Please login again');
            }
        } finally {
            if (type === 'parent') {
                setSearchingParent(false);
            } else {
                setSearchingUser(false);
            }
        }
    };

    const handleSelectParent = (user: User) => {
        setSelectedParent(user);
        setParentEmail(user.email);
        setShowParentDropdown(false);
        setParentSearchResults([]);
    };

    const handleSelectUser = (user: User) => {
        setSelectedUser(user);
        setUserEmail(user.email);
        setShowUserDropdown(false);
        setUserSearchResults([]);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedParent || !selectedUser) {
            toast.error('Please select both parent and user from the search results');
            return;
        }

        if (!selectedParent.isEmailVerified) {
            toast.error('Parent email is not verified');
            return;
        }

        if (!selectedUser.isEmailVerified) {
            toast.error('User email is not verified');
            return;
        }

        if (selectedParent.email === selectedUser.email) {
            toast.error('Parent and user cannot be the same');
            return;
        }

        try {
            setSubmitting(true);

            const headers = getAuthHeaders();
            const response = await axios.post(
                `${API_BASE_URL}/api/admin/ib-form/create-with-parent`,
                {
                    parentEmail: selectedParent.email,
                    userEmail: selectedUser.email
                },
                { headers }
            );

            if (response.data.success) {
                toast.success('IB configuration created successfully');

                // Reset form
                setParentEmail('');
                setUserEmail('');
                setSelectedParent(null);
                setSelectedUser(null);
                setParentSearchResults([]);
                setUserSearchResults([]);
            }
        } catch (error: any) {
            console.error('Submit error:', error);
            const errorMessage = error.response?.data?.message || 'Failed to create IB configuration';
            toast.error(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.search-container')) {
                setShowParentDropdown(false);
                setShowUserDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="w-full max-w-2xl mx-auto p-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                    Create IB Configuration
                </h2>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Parent Email Input */}
                    <div className="relative search-container">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Parent Email
                        </label>
                        <div className="relative">
                            <input
                                type="email"
                                value={parentEmail}
                                onChange={(e) => {
                                    setParentEmail(e.target.value);
                                    if (e.target.value !== selectedParent?.email) {
                                        setSelectedParent(null);
                                    }
                                }}
                                onFocus={() => parentSearchResults.length > 0 && setShowParentDropdown(true)}
                                placeholder="Search parent by email..."
                                className="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                required
                            />
                            <div className="absolute right-3 top-2.5">
                                {searchingParent ? (
                                    <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                                ) : (
                                    <Search className="h-5 w-5 text-gray-400" />
                                )}
                            </div>
                        </div>

                        {/* Parent Search Dropdown */}
                        {showParentDropdown && parentSearchResults.length > 0 && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {parentSearchResults.map((user) => (
                                    <button
                                        key={user._id}
                                        type="button"
                                        onClick={() => handleSelectParent(user)}
                                        className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center justify-between border-b border-gray-200 dark:border-gray-600 last:border-b-0"
                                    >
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white">
                                                {user.firstname} {user.lastname}
                                            </div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                {user.email}
                                            </div>
                                        </div>
                                        {user.isEmailVerified ? (
                                            <CheckCircle className="h-5 w-5 text-green-500" />
                                        ) : (
                                            <XCircle className="h-5 w-5 text-red-500" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Selected Parent Display */}
                        {selectedParent && (
                            <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="font-medium text-gray-900 dark:text-white">
                                            {selectedParent.firstname} {selectedParent.lastname}
                                        </div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                            {selectedParent.email}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {selectedParent.isEmailVerified ? (
                                            <>
                                                <CheckCircle className="h-5 w-5 text-green-500" />
                                                <span className="text-sm text-green-600 dark:text-green-400">Verified</span>
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="h-5 w-5 text-red-500" />
                                                <span className="text-sm text-red-600 dark:text-red-400">Not Verified</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* User Email Input */}
                    <div className="relative search-container">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            User Email
                        </label>
                        <div className="relative">
                            <input
                                type="email"
                                value={userEmail}
                                onChange={(e) => {
                                    setUserEmail(e.target.value);
                                    if (e.target.value !== selectedUser?.email) {
                                        setSelectedUser(null);
                                    }
                                }}
                                onFocus={() => userSearchResults.length > 0 && setShowUserDropdown(true)}
                                placeholder="Search user by email..."
                                className="w-full px-4 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                                required
                            />
                            <div className="absolute right-3 top-2.5">
                                {searchingUser ? (
                                    <Loader2 className="h-5 w-5 animate-spin text-gray-400" />
                                ) : (
                                    <Search className="h-5 w-5 text-gray-400" />
                                )}
                            </div>
                        </div>

                        {/* User Search Dropdown */}
                        {showUserDropdown && userSearchResults.length > 0 && (
                            <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                {userSearchResults.map((user) => (
                                    <button
                                        key={user._id}
                                        type="button"
                                        onClick={() => handleSelectUser(user)}
                                        className="w-full px-4 py-3 text-left hover:bg-gray-100 dark:hover:bg-gray-600 flex items-center justify-between border-b border-gray-200 dark:border-gray-600 last:border-b-0"
                                    >
                                        <div>
                                            <div className="font-medium text-gray-900 dark:text-white">
                                                {user.firstname} {user.lastname}
                                            </div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                {user.email}
                                            </div>
                                        </div>
                                        {user.isEmailVerified ? (
                                            <CheckCircle className="h-5 w-5 text-green-500" />
                                        ) : (
                                            <XCircle className="h-5 w-5 text-red-500" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Selected User Display */}
                        {selectedUser && (
                            <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <div className="font-medium text-gray-900 dark:text-white">
                                            {selectedUser.firstname} {selectedUser.lastname}
                                        </div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                            {selectedUser.email}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        {selectedUser.isEmailVerified ? (
                                            <>
                                                <CheckCircle className="h-5 w-5 text-green-500" />
                                                <span className="text-sm text-green-600 dark:text-green-400">Verified</span>
                                            </>
                                        ) : (
                                            <>
                                                <XCircle className="h-5 w-5 text-red-500" />
                                                <span className="text-sm text-red-600 dark:text-red-400">Not Verified</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Verification Status Summary */}
                    {(selectedParent || selectedUser) && (
                        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                            <h3 className="font-medium text-gray-900 dark:text-white mb-2">Verification Status</h3>
                            <div className="space-y-1 text-sm">
                                {selectedParent && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-600 dark:text-gray-400">Parent:</span>
                                        {selectedParent.isEmailVerified ? (
                                            <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                                                <CheckCircle className="h-4 w-4" /> Verified
                                            </span>
                                        ) : (
                                            <span className="text-red-600 dark:text-red-400 flex items-center gap-1">
                                                <XCircle className="h-4 w-4" /> Not Verified
                                            </span>
                                        )}
                                    </div>
                                )}
                                {selectedUser && (
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-600 dark:text-gray-400">User:</span>
                                        {selectedUser.isEmailVerified ? (
                                            <span className="text-green-600 dark:text-green-400 flex items-center gap-1">
                                                <CheckCircle className="h-4 w-4" /> Verified
                                            </span>
                                        ) : (
                                            <span className="text-red-600 dark:text-red-400 flex items-center gap-1">
                                                <XCircle className="h-4 w-4" /> Not Verified
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={
                            submitting ||
                            !selectedParent ||
                            !selectedUser ||
                            !selectedParent.isEmailVerified ||
                            !selectedUser.isEmailVerified
                        }
                        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="h-5 w-5 animate-spin" />
                                Creating...
                            </>
                        ) : (
                            'Create IB Configuration'
                        )}
                    </button>
                </form>
            </div>
        </div>
    );
}