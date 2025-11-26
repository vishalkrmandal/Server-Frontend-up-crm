import { useState, useEffect } from 'react';
import { Mail, Users, User, Send, Paperclip, X, Loader2 } from 'lucide-react';
import axios from 'axios';
import { toast } from 'react-hot-toast';

interface UserEmail {
    _id: string;
    email: string;
    name: string;
}

export default function MailManagement() {
    const [activeTab, setActiveTab] = useState<'selected' | 'all'>('selected');
    const [userEmails, setUserEmails] = useState<UserEmail[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetchingUsers, setFetchingUsers] = useState(false);

    // Form states
    const [selectedEmails, setSelectedEmails] = useState<string[]>([]);
    const [subject, setSubject] = useState('');
    const [content, setContent] = useState('');
    const [attachments, setAttachments] = useState<File[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [manualEmail, setManualEmail] = useState('');

    // Fetch user emails on component mount
    useEffect(() => {
        fetchUserEmails();
    }, []);

    const token = localStorage.getItem('adminToken');
    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

    const fetchUserEmails = async () => {
        setFetchingUsers(true);
        try {
            const response = await axios.get(
                `${import.meta.env.VITE_API_URL}/api/admin/mail/users`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'x-session-id': sessionId,
                        'x-session-token': sessionToken,
                    },
                }
            );

            if (response.data.success) {
                setUserEmails(response.data.data);
            }
        } catch (error: any) {
            console.error('Error fetching user emails:', error);
            toast.error('Failed to fetch user emails');
        } finally {
            setFetchingUsers(false);
        }
    };

    const handleEmailSelect = (email: string) => {
        setSelectedEmails(prev =>
            prev.includes(email)
                ? prev.filter(e => e !== email)
                : [...prev, email]
        );
    };

    const validateEmail = (email: string) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    const handleAddManualEmail = () => {
        const trimmedEmail = manualEmail.trim().toLowerCase();

        if (!trimmedEmail) {
            toast.error('Please enter an email address');
            return;
        }

        if (!validateEmail(trimmedEmail)) {
            toast.error('Please enter a valid email address');
            return;
        }

        if (selectedEmails.includes(trimmedEmail)) {
            toast.error('Email already added');
            return;
        }

        setSelectedEmails(prev => [...prev, trimmedEmail]);
        setManualEmail('');
        toast.success('Email added successfully');
    };

    const handleRemoveEmail = (email: string) => {
        setSelectedEmails(prev => prev.filter(e => e !== email));
    };

    const filteredUsers = userEmails.filter(user => {
        if (!user || !user.email) return false;

        const searchLower = searchQuery.toLowerCase();
        const emailLower = user.email.toLowerCase();
        const nameLower = user.name ? user.name.toLowerCase() : '';

        return emailLower.includes(searchLower) || nameLower.includes(searchLower);
    });

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            const validFiles = files.filter(file => file.size <= 10 * 1024 * 1024); // 10MB limit

            if (validFiles.length !== files.length) {
                toast.error('Some files exceed 10MB limit and were not added');
            }

            setAttachments(prev => [...prev, ...validFiles]);
        }
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const handleSendMail = async () => {
        if (activeTab === 'selected' && selectedEmails.length === 0) {
            toast.error('Please select at least one recipient');
            return;
        }

        if (!subject.trim() || !content.trim()) {
            toast.error('Subject and content are required');
            return;
        }

        setLoading(true);
        try {
            const formData = new FormData();

            if (activeTab === 'selected') {
                selectedEmails.forEach(email => {
                    formData.append('recipients[]', email);
                });
            }

            formData.append('subject', subject);
            formData.append('content', content);

            attachments.forEach(file => {
                formData.append('attachments', file);
            });

            const endpoint = activeTab === 'selected'
                ? '/api/admin/mail/send-selected'
                : '/api/admin/mail/send-all';

            const response = await axios.post(
                `${import.meta.env.VITE_API_URL}${endpoint}`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'x-session-id': sessionId,
                        'x-session-token': sessionToken,
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            if (response.data.success) {
                toast.success(response.data.message);
                // Reset form
                setSelectedEmails([]);
                setSubject('');
                setContent('');
                setAttachments([]);
            }
        } catch (error: any) {
            console.error('Error sending mail:', error);
            toast.error(error.response?.data?.message || 'Failed to send email');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-6 max-w-7xl mx-auto">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <Mail className="w-6 h-6" />
                    Mail Management
                </h1>
                <p className="text-gray-600 dark:text-gray-400 mt-1">
                    Send emails to selected users or all users
                </p>
            </div>

            {/* Tab Selection */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow mb-6">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <div className="flex">
                        <button
                            onClick={() => setActiveTab('selected')}
                            className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${activeTab === 'selected'
                                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                }`}
                        >
                            <div className="flex items-center justify-center gap-2">
                                <User className="w-5 h-5" />
                                Selected Users
                            </div>
                        </button>
                        <button
                            onClick={() => setActiveTab('all')}
                            className={`flex-1 px-6 py-4 text-center font-medium transition-colors ${activeTab === 'all'
                                ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
                                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                                }`}
                        >
                            <div className="flex items-center justify-center gap-2">
                                <Users className="w-5 h-5" />
                                All Users
                            </div>
                        </button>
                    </div>
                </div>
            </div>

            {/* Mail Form */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                {/* Recipients Section - Only for Selected Users */}
                {activeTab === 'selected' && (
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            Recipients *
                        </label>

                        {/* Manual Email Input */}
                        <div className="mb-4">
                            <div className="flex gap-2">
                                <input
                                    type="email"
                                    value={manualEmail}
                                    onChange={(e) => setManualEmail(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleAddManualEmail()}
                                    placeholder="Enter email address manually"
                                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                />
                                <button
                                    onClick={handleAddManualEmail}
                                    className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
                                >
                                    Add Email
                                </button>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                Add email addresses that may not exist in the database
                            </p>
                        </div>

                        {/* Selected Emails Display */}
                        {selectedEmails.length > 0 && (
                            <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <div className="flex items-center justify-between mb-2">
                                    <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                        Selected Recipients ({selectedEmails.length})
                                    </p>
                                    <button
                                        onClick={() => setSelectedEmails([])}
                                        className="text-xs text-red-600 hover:text-red-700 font-medium"
                                    >
                                        Clear All
                                    </button>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    {selectedEmails.map((email, index) => (
                                        <div
                                            key={index}
                                            className="flex items-center gap-1 px-3 py-1 bg-white dark:bg-gray-700 rounded-full border border-gray-300 dark:border-gray-600"
                                        >
                                            <span className="text-sm text-gray-700 dark:text-gray-300">
                                                {email}
                                            </span>
                                            <button
                                                onClick={() => handleRemoveEmail(email)}
                                                className="text-red-600 hover:text-red-700 ml-1"
                                            >
                                                <X className="w-3 h-3" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Search Input */}
                        <div className="mb-3">
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search users by name or email..."
                                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                        </div>

                        {/* Users List from Database */}
                        {fetchingUsers ? (
                            <div className="flex justify-center py-8">
                                <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                            </div>
                        ) : (
                            <div className="border border-gray-300 dark:border-gray-600 rounded-lg p-4 max-h-64 overflow-y-auto">
                                {filteredUsers.length === 0 ? (
                                    <p className="text-gray-500 dark:text-gray-400 text-center py-4">
                                        {searchQuery ? 'No users found matching your search' : 'No users found in database'}
                                    </p>
                                ) : (
                                    <div className="space-y-2">
                                        {filteredUsers.map(user => (
                                            <label
                                                key={user._id}
                                                className="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded cursor-pointer"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={selectedEmails.includes(user.email)}
                                                    onChange={() => handleEmailSelect(user.email)}
                                                    className="w-4 h-4 text-blue-600 rounded"
                                                />
                                                <div className="flex-1">
                                                    {user.name && (
                                                        <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {user.name}
                                                        </p>
                                                    )}
                                                    <p className={`text-xs ${user.name ? 'text-gray-500 dark:text-gray-400' : 'text-sm font-medium text-gray-900 dark:text-white'}`}>
                                                        {user.email}
                                                    </p>
                                                </div>
                                            </label>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {searchQuery && filteredUsers.length > 0 && (
                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
                                Showing {filteredUsers.length} of {userEmails.length} users
                            </p>
                        )}
                    </div>
                )}

                {/* To Field - For All Users (Read-only) */}
                {activeTab === 'all' && (
                    <div className="mb-6">
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                            To
                        </label>
                        <input
                            type="text"
                            value="All Users"
                            disabled
                            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                        />
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            Email will be sent to all {userEmails.length} users in the database
                        </p>
                    </div>
                )}

                {/* Subject */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Subject *
                    </label>
                    <input
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        placeholder="Enter email subject"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                {/* Content */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Email Content *
                    </label>
                    <div className="mb-2 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                        <p className="text-sm text-blue-800 dark:text-blue-200">
                            <strong>Note:</strong> Your content will be wrapped in a professional email template with:
                        </p>
                        <ul className="text-xs text-blue-700 dark:text-blue-300 mt-2 ml-4 list-disc space-y-1">
                            <li>Personalized greeting with recipient's name</li>
                            <li>Professional header with subject</li>
                            <li>Risk warning and disclaimers</li>
                            <li>Company footer with contact information</li>
                        </ul>
                    </div>
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Enter your email content here. HTML tags are supported for formatting (e.g., <strong>bold</strong>, <em>italic</em>, <p>paragraphs</p>)"
                        rows={12}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                    />
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        HTML tags are supported. Example: &lt;p&gt;Paragraph&lt;/p&gt;, &lt;strong&gt;Bold&lt;/strong&gt;, &lt;em&gt;Italic&lt;/em&gt;
                    </p>
                </div>

                {/* Attachments */}
                <div className="mb-6">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Attachments (Optional)
                    </label>
                    <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4">
                        <input
                            type="file"
                            multiple
                            onChange={handleFileChange}
                            className="hidden"
                            id="file-upload"
                            accept=".jpg,.jpeg,.png,.gif,.pdf,.doc,.docx,.xls,.xlsx,.txt"
                        />
                        <label
                            htmlFor="file-upload"
                            className="flex flex-col items-center justify-center cursor-pointer"
                        >
                            <Paperclip className="w-8 h-8 text-gray-400 mb-2" />
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                                Click to upload files (Max 10MB per file)
                            </span>
                        </label>
                    </div>

                    {/* Attached Files List */}
                    {attachments.length > 0 && (
                        <div className="mt-4 space-y-2">
                            {attachments.map((file, index) => (
                                <div
                                    key={index}
                                    className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg"
                                >
                                    <div className="flex items-center gap-2">
                                        <Paperclip className="w-4 h-4 text-gray-500" />
                                        <span className="text-sm text-gray-700 dark:text-gray-300">
                                            {file.name}
                                        </span>
                                        <span className="text-xs text-gray-500">
                                            ({(file.size / 1024).toFixed(2)} KB)
                                        </span>
                                    </div>
                                    <button
                                        onClick={() => removeAttachment(index)}
                                        className="text-red-600 hover:text-red-700"
                                    >
                                        <X className="w-4 h-4" />
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Send Button */}
                <div className="flex justify-end">
                    <button
                        onClick={handleSendMail}
                        disabled={loading}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                        {loading ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Sending...
                            </>
                        ) : (
                            <>
                                <Send className="w-5 h-5" />
                                Send Email
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}