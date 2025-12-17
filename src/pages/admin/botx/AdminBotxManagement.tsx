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
    X,
    Plus,
    Mail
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
    botxMaster?: {
        _id: string;
        masterAccount: string;
        algorithmType: string;
    };
}

interface Statistics {
    total: number;
    pending: number;
    approved: number;
    rejected: number;
    active: number;
}

interface BotxMaster {
    _id: string;
    masterAccount: string;
    algorithmType: string;
    isActive: boolean;
    createdBy: {
        firstname: string;
        lastname: string;
    };
    createdAt: string;
}

const AdminBotxManagement = () => {
    const [requests, setRequests] = useState<BOTXRequest[]>([]);
    const [statistics, setStatistics] = useState<Statistics | null>(null);
    const [masters, setMasters] = useState<BotxMaster[]>([]);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);
    const [selectedStatus, setSelectedStatus] = useState<string>('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [totalRequests, setTotalRequests] = useState(0);


    // Modals
    const [showRejectModal, setShowRejectModal] = useState(false);
    const [rejectReason, setRejectReason] = useState('');
    const [selectedRequest, setSelectedRequest] = useState<BOTXRequest | null>(null);
    const [showDeactivateModal, setShowDeactivateModal] = useState(false);
    const [deactivateRequestId, setDeactivateRequestId] = useState<string | null>(null);
    const [showApproveModal, setShowApproveModal] = useState(false);
    const [approveRequestId, setApproveRequestId] = useState<string | null>(null);
    const [selectedMasterId, setSelectedMasterId] = useState<string>('');

    // Create Master Modal
    const [showCreateMasterModal, setShowCreateMasterModal] = useState(false);
    const [newMasterAccount, setNewMasterAccount] = useState('');
    const [newMasterAlgorithm, setNewMasterAlgorithm] = useState('');

    const API_URL = import.meta.env.VITE_API_URL;

    useEffect(() => {
        // Only show loading on initial mount
        if (requests.length === 0) {
            setLoading(true);
        }

        fetchData().finally(() => {
            if (loading) {
                setLoading(false);
            }
        });
    }, [selectedStatus, currentPage, rowsPerPage]);

    const fetchData = async (showLoading = true) => {
        try {
            if (showLoading) {
                setLoading(true);
            }
            await Promise.all([fetchRequests(), fetchStatistics(), fetchMasters()]);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load data');
        } finally {
            if (showLoading) {
                setLoading(false);
            }
        }
    };

    const fetchRequests = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const params: any = {
                page: currentPage,
                limit: rowsPerPage
            };

            if (selectedStatus !== 'all') {
                params.status = selectedStatus;
            }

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
                setTotalRequests(response.data.total);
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

    const fetchMasters = async () => {
        try {
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.get(`${API_URL}/api/admin/botx/masters`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-Id': sessionId,
                    'X-Session-Token': sessionToken
                }
            });

            if (response.data.success) {
                setMasters(response.data.data);
            }
        } catch (error: any) {
            console.error('Error fetching masters:', error);
        }
    };

    const handleApprove = async () => {
        if (!approveRequestId || !selectedMasterId) {
            toast.error('Please select a BOTX Master account');
            return;
        }

        try {
            setActionLoading(approveRequestId);
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.put(
                `${API_URL}/api/admin/botx/requests/${approveRequestId}/approve`,
                { masterAccountId: selectedMasterId },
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
                setShowApproveModal(false);
                setApproveRequestId(null);
                setSelectedMasterId('');
                await fetchData();
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Failed to approve request';
            toast.error(errorMessage);
        } finally {
            setActionLoading(null);
        }
    };

    const openApproveModal = (request: BOTXRequest) => {
        setApproveRequestId(request._id);
        const matchingMaster = masters.find(m => m.algorithmType === request.algorithmType);
        if (matchingMaster) {
            setSelectedMasterId(matchingMaster._id);
        }
        setShowApproveModal(true);
    };

    const closeApproveModal = () => {
        setShowApproveModal(false);
        setApproveRequestId(null);
        setSelectedMasterId('');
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

    const handleDeactivate = async () => {
        if (!deactivateRequestId) return;

        try {
            setActionLoading(deactivateRequestId);
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.put(
                `${API_URL}/api/admin/botx/requests/${deactivateRequestId}/deactivate`,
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
                toast.success('Bot deactivated successfully');
                setShowDeactivateModal(false);
                setDeactivateRequestId(null);
                await fetchData();
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Failed to deactivate bot';
            toast.error(errorMessage);
        } finally {
            setActionLoading(null);
        }
    };

    const handleCreateMaster = async () => {
        if (!newMasterAccount.trim() || !newMasterAlgorithm) {
            toast.error('Please fill in all fields');
            return;
        }

        try {
            setActionLoading('create-master');
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.post(
                `${API_URL}/api/admin/botx/masters`,
                {
                    masterAccount: newMasterAccount,
                    algorithmType: newMasterAlgorithm
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-Id': sessionId,
                        'X-Session-Token': sessionToken
                    }
                }
            );

            if (response.data.success) {
                toast.success('BOTX Master created successfully');
                setShowCreateMasterModal(false);
                setNewMasterAccount('');
                setNewMasterAlgorithm('');
                await fetchMasters();
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Failed to create master';
            toast.error(errorMessage);
        } finally {
            setActionLoading(null);
        }
    };

    const handleDeleteMaster = async (masterId: string) => {
        if (!confirm('Are you sure you want to delete this BOTX Master?')) return;

        try {
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.delete(
                `${API_URL}/api/admin/botx/masters/${masterId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-Id': sessionId,
                        'X-Session-Token': sessionToken
                    }
                }
            );

            if (response.data.success) {
                toast.success('BOTX Master deleted successfully');
                await fetchMasters();
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Failed to delete master';
            toast.error(errorMessage);
        }
    };

    const openDeactivateModal = (requestId: string) => {
        setDeactivateRequestId(requestId);
        setShowDeactivateModal(true);
    };

    const closeDeactivateModal = () => {
        setShowDeactivateModal(false);
        setDeactivateRequestId(null);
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

    // Removed unused getStatusBadge helper to avoid "declared but never read" warning.

    // Apply search filter to already paginated results
    const displayedRequests = searchTerm
        ? requests.filter(request => {
            const searchLower = searchTerm.toLowerCase();
            return (
                request.user.firstname.toLowerCase().includes(searchLower) ||
                request.user.lastname.toLowerCase().includes(searchLower) ||
                request.user.email.toLowerCase().includes(searchLower) ||
                request.mt5Account.toLowerCase().includes(searchLower) ||
                request.algorithmName.toLowerCase().includes(searchLower)
            );
        })
        : requests;

    const totalPages = Math.ceil(totalRequests / rowsPerPage);
    const startIndex = (currentPage - 1) * rowsPerPage + 1;
    const endIndex = Math.min(currentPage * rowsPerPage, totalRequests);

    const getAvailableMasters = (algorithmType: string) => {
        return masters.filter(m => m.algorithmType === algorithmType && m.isActive);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen p-6 bg-gray-50 dark:bg-gray-900">
            <div className="max-w-7xl mx-auto space-y-8">
                {/* Header */}
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        BOTX Management
                    </h1>
                    <p className="text-gray-600 dark:text-gray-400">
                        Manage bot trading requests and master accounts
                    </p>
                </div>

                {/* Statistics Cards */}
                {statistics && (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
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

                {/* SECTION 1: BOTX Masters */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <div className="px-6 py-4 border-b rounded-t-md border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-500 to-blue-600">
                        <div className="flex justify-between items-center">
                            <h2 className="text-xl font-bold text-white">BOTX Master Accounts</h2>
                            <button
                                onClick={() => setShowCreateMasterModal(true)}
                                className="px-4 py-2 bg-white hover:bg-gray-100 text-blue-600 rounded-lg flex items-center gap-2 transition-colors font-semibold"
                            >
                                <Plus className="h-4 w-4" />
                                Add Master
                            </button>
                        </div>
                    </div>

                    <div className="p-6">
                        {masters.length === 0 ? (
                            <div className="text-center py-12">
                                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                <p className="text-gray-600 dark:text-gray-400 text-lg font-medium">No BOTX Masters configured</p>
                                <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">Create a master account to start managing BOTX requests</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {masters.map((master) => (
                                    <div
                                        key={master._id}
                                        className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:shadow-md transition-shadow bg-gray-50 dark:bg-gray-700/50"
                                    >
                                        <div className="flex justify-between items-start mb-3">
                                            <div className="flex-1">
                                                <p className="font-semibold text-gray-900 dark:text-white text-lg">
                                                    {master.masterAccount}
                                                </p>
                                                <p className="text-sm text-blue-600 dark:text-blue-400 capitalize font-medium">
                                                    {master.algorithmType} Algorithm
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteMaster(master._id)}
                                                className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                                            >
                                                <XCircle className="h-5 w-5" />
                                            </button>
                                        </div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                            <div className="flex items-center gap-1 mb-1">
                                                <User className="h-3 w-3" />
                                                <span>Created by: {master.createdBy.firstname} {master.createdBy.lastname}</span>
                                            </div>
                                            <div className="flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                <span>{new Date(master.createdAt).toLocaleDateString()}</span>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* SECTION 2: BOTX Requests */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <div className="px-6 py-4 border-b rounded-t-md border-gray-200 dark:border-gray-700 bg-gradient-to-r from-blue-500 to-blue-600">
                        <h2 className="text-xl font-bold text-white">Client Requests</h2>
                    </div>

                    {/* Filters */}
                    <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-700/30">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search by name, email, or account..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white"
                                />
                            </div>

                            <div className="relative">
                                <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <select
                                    value={selectedStatus}
                                    onChange={(e) => setSelectedStatus(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white appearance-none"
                                >
                                    <option value="all">All Statuses</option>
                                    <option value="pending">Pending</option>
                                    <option value="approved">Approved</option>
                                    <option value="rejected">Rejected</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Requests Table */}
                    <div className="p-6">
                        {displayedRequests.length === 0 ? (
                            <div className="text-center py-12">
                                <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                <p className="text-gray-600 dark:text-gray-400 text-lg font-medium">No requests found</p>
                                <p className="text-gray-500 dark:text-gray-500 text-sm mt-2">
                                    {searchTerm || selectedStatus !== 'all'
                                        ? 'Try adjusting your filters'
                                        : 'No client requests have been submitted yet'}
                                </p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                User
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Algorithm
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Account
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Balance
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Master
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Date
                                            </th>
                                            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Actions
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {displayedRequests.map((request) => (
                                            <tr key={request._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                                <td className="px-3 py-2">
                                                    <div className="flex items-center gap-1.5">
                                                        <div className="p-1.5 bg-purple-100 dark:bg-purple-900/30 rounded">
                                                            <User className="h-3 w-3 text-purple-600 dark:text-purple-400" />
                                                        </div>
                                                        <div className="min-w-0">
                                                            <div className="text-xs font-medium text-gray-900 dark:text-white truncate">
                                                                {request.user.firstname} {request.user.lastname}
                                                            </div>
                                                            <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-0.5 truncate">
                                                                <Mail className="h-2.5 w-2.5 flex-shrink-0" />
                                                                <span className="truncate">{request.user.email}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex items-center gap-1.5">
                                                        <Server className="h-3 w-3 text-gray-400 flex-shrink-0" />
                                                        <span className="text-xs font-medium text-gray-900 dark:text-white">
                                                            {request.algorithmName}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex items-center gap-1.5">
                                                        <CreditCard className="h-3 w-3 text-gray-400 flex-shrink-0" />
                                                        <span className="text-xs font-mono text-gray-900 dark:text-white">
                                                            {request.mt5Account}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2 text-xs text-gray-900 dark:text-white">
                                                    ${request.tradingAccount.balance.toLocaleString()}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex flex-col gap-1">
                                                        {/* Status Badge - Smaller */}
                                                        {request.status === 'pending' && (
                                                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded-full text-xs font-semibold w-fit">
                                                                <Clock className="h-3 w-3" />
                                                                Pending
                                                            </span>
                                                        )}
                                                        {request.status === 'approved' && (
                                                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs font-semibold w-fit">
                                                                <CheckCircle className="h-3 w-3" />
                                                                Approved
                                                            </span>
                                                        )}
                                                        {request.status === 'rejected' && (
                                                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full text-xs font-semibold w-fit">
                                                                <XCircle className="h-3 w-3" />
                                                                Rejected
                                                            </span>
                                                        )}
                                                        {request.status === 'approved' && (
                                                            <span className={`px-2 py-0.5 rounded-full text-xs font-semibold w-fit ${request.isActive
                                                                ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400'
                                                                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400'
                                                                }`}>
                                                                {request.isActive ? 'Active' : 'Inactive'}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-3 py-2 text-xs text-gray-900 dark:text-white">
                                                    {request.botxMaster ? request.botxMaster.masterAccount : '-'}
                                                </td>
                                                <td className="px-3 py-2 text-xs text-gray-900 dark:text-white">
                                                    {new Date(request.createdAt).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: '2-digit'
                                                    })}
                                                </td>
                                                <td className="px-3 py-2">
                                                    <div className="flex gap-1.5">
                                                        {request.status === 'pending' && (
                                                            <>
                                                                <button
                                                                    onClick={() => openApproveModal(request)}
                                                                    disabled={actionLoading === request._id}
                                                                    className="p-1.5 bg-green-600 hover:bg-green-700 text-white rounded transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                                                    title="Approve"
                                                                >
                                                                    {actionLoading === request._id ? (
                                                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                                    ) : (
                                                                        <CheckCircle className="h-3.5 w-3.5" />
                                                                    )}
                                                                </button>
                                                                <button
                                                                    onClick={() => openRejectModal(request)}
                                                                    disabled={actionLoading === request._id}
                                                                    className="p-1.5 bg-red-600 hover:bg-red-700 text-white rounded transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                                                    title="Reject"
                                                                >
                                                                    <XCircle className="h-3.5 w-3.5" />
                                                                </button>
                                                            </>
                                                        )}
                                                        {request.status === 'approved' && request.isActive && (
                                                            <button
                                                                onClick={() => openDeactivateModal(request._id)}
                                                                disabled={actionLoading === request._id}
                                                                className="p-1.5 bg-orange-600 hover:bg-orange-700 text-white rounded transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                                                title="Deactivate"
                                                            >
                                                                {actionLoading === request._id ? (
                                                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                                                ) : (
                                                                    <XCircle className="h-3.5 w-3.5" />
                                                                )}
                                                            </button>
                                                        )}
                                                        {(request.status === 'rejected' || (request.status === 'approved' && !request.isActive)) && (
                                                            <span className="text-xs text-gray-500 dark:text-gray-400 px-1.5 py-1">-</span>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {/* Pagination */}
                        {displayedRequests.length > 0 && (
                            <div className="mt-6 flex items-center justify-between px-4">
                                <div className="text-sm text-gray-700 dark:text-gray-300">
                                    Showing <span className="font-medium">{displayedRequests.length > 0 ? startIndex : 0}</span> to{' '}
                                    <span className="font-medium">{endIndex}</span> of{' '}
                                    <span className="font-medium">{totalRequests}</span> requests
                                </div>

                                <div className="flex items-center gap-6">
                                    <div className="flex items-center gap-3">
                                        <span className="text-sm text-gray-700 dark:text-gray-300">Rows per page:</span>
                                        <select
                                            value={rowsPerPage}
                                            onChange={(e) => {
                                                setRowsPerPage(Number(e.target.value));
                                                setCurrentPage(1);
                                            }}
                                            className="px-2 py-1 bg-white dark:bg-gray-700 border-0 text-gray-900 dark:text-white text-sm focus:ring-0 cursor-pointer"
                                        >
                                            <option value={10}>10</option>
                                            <option value={20}>20</option>
                                            <option value={50}>50</option>
                                            <option value={100}>100</option>
                                        </select>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                                            disabled={currentPage === 1}
                                            className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
                                        >
                                            Previous
                                        </button>

                                        {[...Array(Math.min(5, totalPages))].map((_, idx) => {
                                            let pageNum;
                                            if (totalPages <= 5) {
                                                pageNum = idx + 1;
                                            } else if (currentPage <= 3) {
                                                pageNum = idx + 1;
                                            } else if (currentPage >= totalPages - 2) {
                                                pageNum = totalPages - 4 + idx;
                                            } else {
                                                pageNum = currentPage - 2 + idx;
                                            }

                                            return (
                                                <button
                                                    key={pageNum}
                                                    onClick={() => setCurrentPage(pageNum)}
                                                    className={`min-w-[32px] h-8 px-2 text-sm font-medium rounded transition-colors ${currentPage === pageNum
                                                        ? 'bg-blue-600 text-white'
                                                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                                        }`}
                                                >
                                                    {pageNum}
                                                </button>
                                            );
                                        })}

                                        <button
                                            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                                            disabled={currentPage === totalPages}
                                            className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-transparent transition-colors"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* All Modals remain the same - Create Master, Approve, Reject, Deactivate */}
                {/* ... (keeping all the modal code exactly as it was) ... */}

                {/* Create Master Modal */}
                {showCreateMasterModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                        Create BOTX Master
                                    </h3>
                                    <button
                                        onClick={() => setShowCreateMasterModal(false)}
                                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5 text-gray-500" />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6 space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Master Account Number
                                    </label>
                                    <input
                                        type="text"
                                        value={newMasterAccount}
                                        onChange={(e) => setNewMasterAccount(e.target.value)}
                                        placeholder="Enter MT5 account number"
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Algorithm Type
                                    </label>
                                    <select
                                        value={newMasterAlgorithm}
                                        onChange={(e) => setNewMasterAlgorithm(e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                                    >
                                        <option value="">Select Algorithm</option>
                                        <option value="cognix">Cognix</option>
                                        <option value="velnix">Velnix</option>
                                        <option value="fironix">Fironix</option>
                                    </select>
                                </div>
                            </div>

                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3">
                                <button
                                    onClick={() => setShowCreateMasterModal(false)}
                                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateMaster}
                                    disabled={!newMasterAccount.trim() || !newMasterAlgorithm || actionLoading === 'create-master'}
                                    className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {actionLoading === 'create-master' ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Creating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Plus className="h-4 w-4" />
                                            <span>Create</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Approve Modal */}
                {showApproveModal && approveRequestId && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                        Approve Request
                                    </h3>
                                    <button
                                        onClick={closeApproveModal}
                                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5 text-gray-500" />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6">
                                <p className="text-gray-600 dark:text-gray-400 mb-4">
                                    Select a BOTX Master account to link this request:
                                </p>
                                <select
                                    value={selectedMasterId}
                                    onChange={(e) => setSelectedMasterId(e.target.value)}
                                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent text-gray-900 dark:text-white"
                                >
                                    <option value="">Select Master Account</option>
                                    {(() => {
                                        const request = requests.find(r => r._id === approveRequestId);
                                        const availableMasters = request ? getAvailableMasters(request.algorithmType) : [];
                                        return availableMasters.map((master) => (
                                            <option key={master._id} value={master._id}>
                                                {master.masterAccount} - {master.algorithmType}
                                            </option>
                                        ));
                                    })()}
                                </select>
                                {(() => {
                                    const request = requests.find(r => r._id === approveRequestId);
                                    const availableMasters = request ? getAvailableMasters(request.algorithmType) : [];
                                    return availableMasters.length === 0 && (
                                        <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                                            No master accounts available for this algorithm type. Please create one first.
                                        </p>
                                    );
                                })()}
                            </div>

                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3">
                                <button
                                    onClick={closeApproveModal}
                                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleApprove}
                                    disabled={!selectedMasterId || actionLoading === approveRequestId}
                                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {actionLoading === approveRequestId ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Approving...</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle className="h-4 w-4" />
                                            <span>Confirm Approve</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Reject Modal */}
                {showRejectModal && selectedRequest && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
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

                {/* Deactivate Modal */}
                {showDeactivateModal && deactivateRequestId && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
                            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                                <div className="flex justify-between items-center">
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                        Deactivate Bot
                                    </h3>
                                    <button
                                        onClick={closeDeactivateModal}
                                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5 text-gray-500" />
                                    </button>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full">
                                        <AlertCircle className="h-6 w-6 text-orange-600 dark:text-orange-400" />
                                    </div>
                                    <div>
                                        <p className="text-gray-900 dark:text-white font-semibold mb-2">
                                            Are you sure you want to deactivate this bot?
                                        </p>
                                        <p className="text-gray-600 dark:text-gray-400 text-sm">
                                            This action will stop the bot from trading and unlink it from the master account.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3">
                                <button
                                    onClick={closeDeactivateModal}
                                    className="flex-1 px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleDeactivate}
                                    disabled={actionLoading === deactivateRequestId}
                                    className="flex-1 px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-semibold transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {actionLoading === deactivateRequestId ? (
                                        <>
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                            <span>Deactivating...</span>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle className="h-4 w-4" />
                                            <span>Confirm Deactivate</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div >
    );
};

export default AdminBotxManagement;