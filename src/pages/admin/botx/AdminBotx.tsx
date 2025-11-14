// Frontend\src\pages\admin\botx\AdminBotx.tsx
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import axios from 'axios';
import {
    CheckCircle,
    XCircle,
    Clock,
    Loader2,
    User,
    CreditCard,
    Calendar,
    Server,
    AlertCircle,
    Search,
    Filter,
    X
} from 'lucide-react';

interface BOTXRequest {
    _id: string;
    user: {
        _id: string;
        firstname: string;
        lastname: string;
        email: string;
    };
    tradingAccount: {
        _id: string;
        mt5Account: string;
        accountType: string;
        balance: number;
    };
    mt5Account: string;
    algorithmType: string;
    algorithmName: string;
    minimumDeposit: number;
    status: 'pending' | 'approved' | 'rejected';
    rejectionReason?: string;
    isActive: boolean;
    createdAt: string;
    approvedAt?: string;
    rejectedAt?: string;
    approvedBy?: {
        firstname: string;
        lastname: string;
    };
    rejectedBy?: {
        firstname: string;
        lastname: string;
    };
}

interface Statistics {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    active: number;
}

const AdminBotx = () => {
    const [requests, setRequests] = useState<BOTXRequest[]>([]);
    const [statistics, setStatistics] = useState<Statistics | null>(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [selectedRequest, setSelectedRequest] = useState<BOTXRequest | null>(null);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        fetchData();
    }, [selectedStatus]);

    const fetchData = async () => {
        try {
            setLoading(true);
            await Promise.all([fetchRequests(), fetchStatistics()]);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const fetchRequests = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const params = selectedStatus !== 'all' ? { status: selectedStatus } : {};

            const response = await axios.get(`${API_URL}/api/admin/botx/requests`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-Id': sessionId,
                    'X-Session-Token': sessionToken
                },
                params
            });

            if (response.data.success) {
                setRequests(response.data.data);
            }
        } catch (error: any) {
            console.error('Error fetching requests:', error);
        }
    };

    const fetchStatistics = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.get(`${API_URL}/api/admin/botx/statistics`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-Id': sessionId,
                    'X-Session-Token': sessionToken
                }
            });

            if (response.data.success) {
                setStatistics(response.data.data);
            }
        } catch (error: any) {
            console.error('Error fetching statistics:', error);
        }
    };

    const handleApprove = async (requestId: string) => {
        if (!window.confirm('Are you sure you want to approve this request?')) {
            return;
        }

        try {
            setActionLoading(requestId);
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.put(
                `${API_URL}/api/admin/botx/requests/${requestId}/approve`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-Id': sessionId,
                        'X-Session-Token': sessionToken
                    }
                }
            );

            if (response.data.success) {
                toast.success('Request approved successfully');
                await fetchData();
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Failed to approve request';
            toast.error(errorMessage);
        } finally {
            setActionLoading(null);
        }
    };

    const handleReject = async () => {
        if (!rejectReason.trim()) {
            toast.error('Please provide a rejection reason');
            return;
        }

        if (!selectedRequest) return;

        try {
            setActionLoading(selectedRequest._id);
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.put(
                `${API_URL}/api/admin/botx/requests/${selectedRequest._id}/reject`,
                { reason: rejectReason },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-Id': sessionId,
                        'X-Session-Token': sessionToken
                    }
                }
            );

            if (response.data.success) {
                toast.success('Request rejected successfully');
                setShowRejectModal(false);
                setRejectReason('');
                setSelectedRequest(null);
                await fetchData();
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Failed to reject request';
            toast.error(errorMessage);
        } finally {
            setActionLoading(null);
        }
    };

    const openRejectModal = (request: BOTXRequest) => {
        setSelectedRequest(request);
        setShowRejectModal(true);
    };

    const closeRejectModal = () => {
        setShowRejectModal(false);
        setRejectReason('');
        setSelectedRequest(null);
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending':
                return (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full text-sm font-semibold">
                        <Clock className="h-4 w-4" />
                        Pending
                    </span>
                );
            case 'approved':
                return (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-sm font-semibold">
                        <CheckCircle className="h-4 w-4" />
                        Approved
                    </span>
                );
            case 'rejected':
                return (
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full text-sm font-semibold">
                        <XCircle className="h-4 w-4" />
                        Rejected
                    </span>
                );
            default:
                return null;
        }
    };

    const filteredRequests = requests.filter(request => {
        const searchLower = searchTerm.toLowerCase();
        return (
            request.user.firstname.toLowerCase().includes(searchLower) ||
            request.user.lastname.toLowerCase().includes(searchLower) ||
            request.user.email.toLowerCase().includes(searchLower) ||
            request.mt5Account.toLowerCase().includes(searchLower) ||
            request.algorithmName.toLowerCase().includes(searchLower)
        );
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        BOTX Management
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Manage bot trading requests and configurations
                    </p>
                </div>

                {/* Statistics Cards */}
                {statistics && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total</p>
                                    <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                        {statistics.total}
                                    </p>
                                </div>
                                <Server className="h-8 w-8 text-gray-400" />
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Pending</p>
                                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                                        {statistics.pending}
                                    </p>
                                </div>
                                <Clock className="h-8 w-8 text-yellow-400" />
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Approved</p>
                                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                        {statistics.approved}
                                    </p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-green-400" />
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Rejected</p>
                                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                                        {statistics.rejected}
                                    </p>
                                </div>
                                <XCircle className="h-8 w-8 text-red-400" />
                            </div>
                        </div>

                        <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Active</p>
                                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                        {statistics.active}
                                    </p>
                                </div>
                                <CheckCircle className="h-8 w-8 text-purple-400" />
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters and Search */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border border-gray-200 dark:border-gray-700 mb-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Search */}
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search by name, email, or account..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                            />
                        </div>

                        {/* Status Filter */}
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <select
                                value={selectedStatus}
                                onChange={(e) => setSelectedStatus(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white appearance-none"
                            >
                                <option value="all">All Statuses</option>
                                <option value="pending">Pending</option>
                                <option value="approved">Approved</option>
                                <option value="rejected">Rejected</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Requests List */}
                {filteredRequests.length === 0 ? (
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-12 shadow-lg border border-gray-200 dark:border-gray-700 text-center">
                        <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-600 dark:text-gray-400">No requests found</p>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {filteredRequests.map((request) => (
                            <div
                                key={request._id}
                                className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-lg border border-gray-200 dark:border-gray-700 hover:shadow-xl transition-shadow"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                    {/* Request Info */}
                                    <div className="flex-1 space-y-3">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                                                <User className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-gray-900 dark:text-white">
                                                    {request.user.firstname} {request.user.lastname}
                                                </p>
                                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                                    {request.user.email}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                            <div className="flex items-center gap-2 text-sm">
                                                <Server className="h-4 w-4 text-gray-400" />
                                                <span className="text-gray-600 dark:text-gray-400">Algorithm:</span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {request.algorithmName}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 text-sm">
                                                <CreditCard className="h-4 w-4 text-gray-400" />
                                                <span className="text-gray-600 dark:text-gray-400">Account:</span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {request.mt5Account}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 text-sm">
                                                <Calendar className="h-4 w-4 text-gray-400" />
                                                <span className="text-gray-600 dark:text-gray-400">Created:</span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    {new Date(request.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-2 text-sm">
                                                <span className="text-gray-600 dark:text-gray-400">Balance:</span>
                                                <span className="font-semibold text-gray-900 dark:text-white">
                                                    ${request.tradingAccount.balance.toLocaleString()}
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            {getStatusBadge(request.status)}
                                            {request.isActive && (
                                                <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-sm font-semibold">
                                                    Active
                                                </span>
                                            )}
                                        </div>

                                        {request.rejectionReason && (
                                            <div className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                                                <p className="text-sm text-red-700 dark:text-red-400">
                                                    <strong>Rejection Reason:</strong> {request.rejectionReason}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Actions */}
                                    {request.status === 'pending' && (
                                        <div className="flex flex-col gap-2 lg:w-48">
                                            <button
                                                onClick={() => handleApprove(request._id)}
                                                disabled={actionLoading === request._id}
                                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                {actionLoading === request._id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin" />
                                                ) : (
                                                    <>
                                                        <CheckCircle className="h-4 w-4" />
                                                        <span>Approve</span>
                                                    </>
                                                )}
                                            </button>

                                            <button
                                                onClick={() => openRejectModal(request)}
                                                disabled={actionLoading === request._id}
                                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                            >
                                                <XCircle className="h-4 w-4" />
                                                <span>Reject</span>
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Reject Modal */}
                {showRejectModal && selectedRequest && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
                            {/* Modal Header */}
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                        Reject Request
                                    </h3>
                                    <button
                                        onClick={closeRejectModal}
                                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5 text-gray-500" />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6">
                                <p className="text-gray-600 dark:text-gray-400 mb-4">
                                    Please provide a reason for rejecting this request:
                                </p>
                                <textarea
                                    value={rejectReason}
                                    onChange={(e) => setRejectReason(e.target.value)}
                                    rows={4}
                                    placeholder="Enter rejection reason..."
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent text-gray-900 dark:text-white resize-none"
                                />
                            </div>

                            {/* Modal Footer */}
                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3">
                                <button
                                    onClick={closeRejectModal}
                                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleReject}
                                    disabled={!rejectReason.trim() || actionLoading === selectedRequest._id}
                                    className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {actionLoading === selectedRequest._id ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Rejecting...</span>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle className="h-4 w-4" />
                                            <span>Confirm Reject</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminBotx;