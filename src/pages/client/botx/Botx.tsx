import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import axios from 'axios';
import { Server, Zap, TrendingUp, AlertCircle, Loader2, CheckCircle, Clock, XCircle } from 'lucide-react';

interface Account {
    _id: string;
    mt5Account: string;
    accountType: string;
    balance: number;
}

interface Algorithm {
    id: string;
    name: string;
    minimumDeposit: number;
    description: string;
}

interface ActiveBot {
    _id: string;
    mt5Account: string;
    algorithmType: string;
    algorithmName: string;
    status: string;
    createdAt: string;
    isActive: boolean;
}

interface MyRequest {
    _id: string;
    algorithmType: string;
    algorithmName: string;
    mt5Account: string;
    status: string;
    createdAt: string;
    isActive: boolean;
    rejectionReason?: string;
    approvedAt?: string;
    rejectedAt?: string;
}

const Botx = () => {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [algorithms, setAlgorithms] = useState<Algorithm[]>([]);
    const [selectedAccounts, setSelectedAccounts] = useState<Record<string, string>>({});
    const [loadingAlgorithm, setLoadingAlgorithm] = useState<string | null>(null);
    const [pageLoading, setPageLoading] = useState(true);
    const [activeBot, setActiveBot] = useState<ActiveBot | null>(null);
    const [myRequests, setMyRequests] = useState<MyRequest[]>([]);
    const [requestsLoading, setRequestsLoading] = useState(false);

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setPageLoading(true);
            await Promise.all([
                fetchAccounts(),
                fetchAlgorithms(),
                fetchActiveBot(),
                fetchMyRequests()
            ]);
        } catch (error) {
            console.error('Error fetching data:', error);
            toast.error('Failed to load data');
        } finally {
            setPageLoading(false);
        }
    };

    const fetchAccounts = async () => {
        try {
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.get(`${API_URL}/api/accounts`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-Id': sessionId,
                    'X-Session-Token': sessionToken
                }
            });

            if (response.data.success) {
                setAccounts(response.data.data);
            }
        } catch (error: any) {
            console.error('Error fetching accounts:', error);
        }
    };

    const fetchAlgorithms = async () => {
        try {
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.get(`${API_URL}/api/Botx/algorithms`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-Id': sessionId,
                    'X-Session-Token': sessionToken
                }
            });

            if (response.data.success) {
                setAlgorithms(response.data.data);
            }
        } catch (error: any) {
            console.error('Error fetching algorithms:', error);
        }
    };

    const fetchActiveBot = async () => {
        try {
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.get(`${API_URL}/api/Botx/active`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-Id': sessionId,
                    'X-Session-Token': sessionToken
                }
            });

            if (response.data.success && response.data.data) {
                setActiveBot(response.data.data);
            }
        } catch (error: any) {
            console.error('Error fetching active bot:', error);
        }
    };

    const fetchMyRequests = async () => {
        try {
            setRequestsLoading(true);
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.get(`${API_URL}/api/Botx/my-requests`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-Id': sessionId,
                    'X-Session-Token': sessionToken
                }
            });

            if (response.data.success) {
                setMyRequests(response.data.data);
            }
        } catch (error: any) {
            console.error('Error fetching my requests:', error);
            toast.error('Failed to load requests');
        } finally {
            setRequestsLoading(false);
        }
    };

    const handleAccountSelect = (algorithmId: string, accountId: string) => {
        setSelectedAccounts(prev => ({
            ...prev,
            [algorithmId]: accountId
        }));
    };

    const handleActivate = async (algorithmId: string) => {
        const accountId = selectedAccounts[algorithmId];

        if (!accountId) {
            toast.error('Please select a trading account');
            return;
        }

        try {
            setLoadingAlgorithm(algorithmId);
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.post(
                `${API_URL}/api/Botx/request`,
                {
                    tradingAccountId: accountId,
                    algorithmType: algorithmId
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
                toast.success('Botx request submitted successfully');
                setSelectedAccounts(prev => {
                    const newState = { ...prev };
                    delete newState[algorithmId];
                    return newState;
                });
                await fetchActiveBot();
                await fetchMyRequests();
            }
        } catch (error: any) {
            const errorMessage = error.response?.data?.message || 'Failed to submit request';
            toast.error(errorMessage);
        } finally {
            setLoadingAlgorithm(null);
        }
    };

    const getAlgorithmIcon = (algorithmId: string) => {
        switch (algorithmId) {
            case 'cognix':
                return <Server className="h-6 w-6" />;
            case 'velnix':
                return <Zap className="h-6 w-6" />;
            case 'fironix':
                return <TrendingUp className="h-6 w-6" />;
            default:
                return <Server className="h-6 w-6" />;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'approved':
                return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400';
            case 'pending':
                return 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400';
            case 'rejected':
                return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400';
            default:
                return 'bg-gray-100 dark:bg-gray-900/30 text-gray-700 dark:text-gray-400';
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'approved':
                return <CheckCircle className="h-5 w-5" />;
            case 'pending':
                return <Clock className="h-5 w-5" />;
            case 'rejected':
                return <XCircle className="h-5 w-5" />;
            default:
                return null;
        }
    };

    if (pageLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
        );
    }

    return (
        <div className="min-h-screen p-6 bg-background">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">BOTX Trading</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">
                        Automated trading with advanced algorithms
                    </p>
                </div>

                {/* Active Bot Alert */}
                {activeBot && (
                    <div className="mb-8 p-4 bg-purple-100 dark:bg-purple-900/30 border border-purple-300 dark:border-purple-700 rounded-lg">
                        <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                            <Zap className="h-5 w-5" />
                            <p className="font-semibold">
                                You currently have an active bot configured for account {activeBot.mt5Account}
                            </p>
                        </div>
                        <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">
                            Algorithm: {activeBot.algorithmName}
                        </p>
                    </div>
                )}

                {/* Algorithms Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                    {algorithms.map((algorithm) => (
                        <div
                            key={algorithm.id}
                            className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:shadow-xl"
                        >
                            {/* Header */}
                            <div className="p-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white">
                                <div className="flex items-center gap-3 mb-2">
                                    {getAlgorithmIcon(algorithm.id)}
                                    <h3 className="text-xl font-bold">{algorithm.name}</h3>
                                </div>
                                <div className="inline-block px-3 py-1 bg-teal-500 rounded-full text-sm font-semibold">
                                    Minimum: ${algorithm.minimumDeposit.toLocaleString()}
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-6">
                                <div className="flex items-center gap-2 mb-6 text-gray-700 dark:text-gray-300">
                                    <span className="text-2xl">✓</span>
                                    <p className="font-medium">{algorithm.description}</p>
                                </div>

                                {/* Account Selection */}
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        Select Trading Account
                                    </label>
                                    <select
                                        value={selectedAccounts[algorithm.id] || ''}
                                        onChange={(e) => handleAccountSelect(algorithm.id, e.target.value)}
                                        className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent text-gray-900 dark:text-white"
                                    >
                                        <option value="">Select Account</option>
                                        {accounts.map((account) => (
                                            <option key={account._id} value={account._id}>
                                                {account.mt5Account} - {account.accountType} (${account.balance.toLocaleString()})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Activate Button */}
                                <button
                                    onClick={() => handleActivate(algorithm.id)}
                                    disabled={loadingAlgorithm === algorithm.id || !selectedAccounts[algorithm.id]}
                                    className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-lg font-semibold shadow-lg transition-all duration-300 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                                >
                                    {loadingAlgorithm === algorithm.id ? (
                                        <>
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                            <span>Processing...</span>
                                        </>
                                    ) : (
                                        <span>Activate {algorithm.name.split(' ')[0]}</span>
                                    )}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>

                {/* My Requests Table */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-500 to-purple-600">
                        <h2 className="text-xl font-bold text-white">My BOTX Requests</h2>
                    </div>

                    <div className="p-6">
                        {requestsLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
                            </div>
                        ) : myRequests.length === 0 ? (
                            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                                <AlertCircle className="h-12 w-12 mx-auto mb-4" />
                                <p className="text-lg font-medium">No requests found</p>
                                <p className="text-sm mt-2">Submit a request above to get started with BOTX trading</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-gray-50 dark:bg-gray-700">
                                        <tr>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Algorithm
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Account
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Status
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Active
                                            </th>
                                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                Requested Date
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                        {myRequests.map((request) => (
                                            <tr key={request._id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center gap-2">
                                                        {getAlgorithmIcon(request.algorithmType)}
                                                        <span className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {request.algorithmName}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="text-sm font-mono text-gray-900 dark:text-gray-300">
                                                        {request.mt5Account}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(request.status)}`}>
                                                        {getStatusIcon(request.status)}
                                                        <span className="capitalize">{request.status}</span>
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    {request.status === 'approved' && (
                                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${request.isActive
                                                                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400'
                                                            }`}>
                                                            {request.isActive ? 'Active' : 'Inactive'}
                                                        </span>
                                                    )}
                                                    {request.status === 'pending' && (
                                                        <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
                                                    )}
                                                    {request.status === 'rejected' && (
                                                        <span className="text-sm text-gray-500 dark:text-gray-400">-</span>
                                                    )}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-300">
                                                    {new Date(request.createdAt).toLocaleDateString('en-US', {
                                                        year: 'numeric',
                                                        month: 'short',
                                                        day: 'numeric',
                                                        hour: '2-digit',
                                                        minute: '2-digit'
                                                    })}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Botx;