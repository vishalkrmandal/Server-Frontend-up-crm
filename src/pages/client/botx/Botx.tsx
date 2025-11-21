// Frontend\src\pages\client\botx\Botx.tsx
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import axios from 'axios';
import { Server, Zap, TrendingUp, AlertCircle, Loader2, X } from 'lucide-react';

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

interface MyAsset {
    _id: string;
    algorithmType: string;
    algorithmName: string;
    mt5Account: string;
    status: string;
    createdAt: string;
    isActive: boolean;
}

const Botx = () => {
    const [accounts, setAccounts] = useState<Account[]>([]);
    const [algorithms, setAlgorithms] = useState<Algorithm[]>([]);
    const [selectedAccounts, setSelectedAccounts] = useState<Record<string, string>>({});
    const [loadingAlgorithm, setLoadingAlgorithm] = useState<string | null>(null);

    const [pageLoading, setPageLoading] = useState(true);
    const [activeBot, setActiveBot] = useState<ActiveBot | null>(null);
    const [showMyAssets, setShowMyAssets] = useState(false);
    const [myAssets, setMyAssets] = useState<MyAsset[]>([]);
    const [assetsLoading, setAssetsLoading] = useState(false);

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
                fetchActiveBot()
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

    const fetchMyAssets = async () => {
        try {
            setAssetsLoading(true);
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
                setMyAssets(response.data.data);
            }
        } catch (error: any) {
            console.error('Error fetching my assets:', error);
            toast.error('Failed to load assets');
        } finally {
            setAssetsLoading(false);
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
                return 'text-green-600 dark:text-green-400';
            case 'pending':
                return 'text-yellow-600 dark:text-yellow-400';
            case 'rejected':
                return 'text-red-600 dark:text-red-400';
            default:
                return 'text-gray-600 dark:text-gray-400';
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
                <div className="mb-8 text-center">
                    <button
                        onClick={() => {
                            setShowMyAssets(true);
                            fetchMyAssets();
                        }}
                        className="px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg font-semibold shadow-lg transition-all duration-300"
                    >
                        My Assets
                    </button>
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
                            Select a different option below to modify your configuration.
                        </p>
                    </div>
                )}

                {/* Algorithms Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
                                    Minimum Deposit: ${algorithm.minimumDeposit.toLocaleString()}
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

                {/* My Assets Modal */}
                {showMyAssets && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-4xl w-full h-[80vh] flex flex-col">
                            {/* Modal Header */}
                            <div className="p-6 bg-gradient-to-r from-purple-500 to-purple-600 text-white flex justify-between items-center">
                                <h2 className="text-2xl font-bold">My Assets</h2>
                                <button
                                    onClick={() => setShowMyAssets(false)}
                                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                                >
                                    <X className="h-6 w-6" />
                                </button>
                            </div>

                            {/* Modal Body */}
                            <div className="p-6 overflow-y-auto max-h-[calc(80vh-120px)]">
                                {assetsLoading ? (
                                    <div className="flex items-center justify-center py-12">
                                        <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
                                    </div>
                                ) : myAssets.length === 0 ? (
                                    <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                                        <AlertCircle className="h-12 w-12 mx-auto mb-4" />
                                        <p>No assets found</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {myAssets.map((asset) => (
                                            <div
                                                key={asset._id}
                                                className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border-l-4 border-purple-500"
                                            >
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="text-sm text-purple-600 dark:text-purple-400 font-semibold">
                                                                Bot Type:
                                                            </span>
                                                            <span className="text-gray-700 dark:text-gray-300">
                                                                {asset.algorithmName}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="text-sm text-purple-600 dark:text-purple-400 font-semibold">
                                                                Trade Account:
                                                            </span>
                                                            <span className="text-gray-700 dark:text-gray-300">
                                                                {asset.mt5Account}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <span className="text-sm text-purple-600 dark:text-purple-400 font-semibold">
                                                                Status:
                                                            </span>
                                                            <span className={`font-semibold capitalize ${getStatusColor(asset.status)}`}>
                                                                {asset.status}
                                                            </span>
                                                        </div>
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-sm text-purple-600 dark:text-purple-400 font-semibold">
                                                                Created:
                                                            </span>
                                                            <span className="text-gray-700 dark:text-gray-300">
                                                                {new Date(asset.createdAt).toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col gap-2">
                                                        {asset.isActive && (
                                                            <span className="px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full">
                                                                Active
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Modal Footer */}
                            <div className="p-6 bg-gray-50 dark:bg-gray-700 border-t border-gray-200 dark:border-gray-600">
                                <button
                                    onClick={() => setShowMyAssets(false)}
                                    className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white rounded-lg font-semibold shadow-lg transition-all duration-300"
                                >
                                    Close
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Botx;