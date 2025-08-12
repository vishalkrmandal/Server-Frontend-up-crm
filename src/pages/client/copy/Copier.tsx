// Frontend/src/pages/client/copy/Copier.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Eye, StopCircle, TrendingUp,
    // TrendingDown,
    DollarSign, Users
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '@/hooks/useAuth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface CopierData {
    _id: string;
    masters: Array<{
        masterId: {
            _id: string;
            nickname: string;
            userDetails: {
                firstname: string;
                lastname: string;
            };
        };
        masterAccountId: {
            accountNumber: string;
        };
        investmentAmount: number;
        currentProfit: number;
        totalCommissionPaid: number;
        totalEarned: number;
        status: string;
        startDate: string;
    }>;
    accountDetails: {
        accountNumber: string;
        balance: number;
    };
    totalInvestment: number;
    totalProfit: number;
    totalCommissionPaid: number;
}

interface TradeData {
    _id: string;
    masterTradeId: string;
    copierTradeId: string;
    symbol: string;
    volume: number;
    openPrice: number;
    closePrice: number | null;
    profit: number;
    commission: number;
    status: string;
    openTime: string;
    closeTime: string | null;
}

const Copier = () => {
    const [copiers, setCopiers] = useState<CopierData[]>([]);
    // const [selectedCopier, setSelectedCopier] = useState<string | null>(null);
    // const [selectedMaster, setSelectedMaster] = useState<string | null>(null);
    const [trades, setTrades] = useState<TradeData[]>([]);
    // const [loading, setLoading] = useState(true);
    const [tradesLoading, setTradesLoading] = useState(false);
    const [showTrades, setShowTrades] = useState(false);
    const { getToken } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchCopiers();
    }, []);

    const fetchCopiers = async () => {
        try {
            // setLoading(true);
            const token = getToken('client');
            const response = await axios.get(`${API_URL}/api/copy/copiers`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            if (response.data.success) {
                setCopiers(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching copiers:', error);
        } finally {
            // setLoading(false);
        }
    };

    const fetchTrades = async (copierId: string, masterId: string) => {
        try {
            setTradesLoading(true);
            const token = getToken('client');
            const response = await axios.get(
                `${API_URL}/api/copy/copiers/${copierId}/masters/${masterId}/trades`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                setTrades(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching trades:', error);
        } finally {
            setTradesLoading(false);
        }
    };

    const handleViewTrades = (copierId: string, masterId: string,
        // masterNickname: string
    ) => {
        // setSelectedCopier(copierId);
        // setSelectedMaster(masterId);
        setShowTrades(true);
        fetchTrades(copierId, masterId);
    };

    const handleStopCopying = async (
        // copierId: string,
        masterId: string, accountId: string) => {
        if (!confirm('Are you sure you want to stop copying this master? All open positions will be closed.')) {
            return;
        }

        try {
            const token = getToken('client');
            const response = await axios.post(
                `${API_URL}/api/copy/copiers/stop-copying`,
                {
                    masterId,
                    accountId
                },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            if (response.data.success) {
                alert('Successfully stopped copying master');
                fetchCopiers();
            }
        } catch (error: any) {
            console.error('Error stopping copy:', error);
            alert(error.response?.data?.message || 'Error stopping copy');
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    // const formatDate = (dateString: string) => {
    //     return new Date(dateString).toLocaleDateString('en-US', {
    //         year: 'numeric',
    //         month: 'short',
    //         day: 'numeric',
    //         hour: '2-digit',
    //         minute: '2-digit'
    //     });
    // };

    // Show trades view
    if (showTrades) {
        return (
            <div className="p-6 max-w-7xl mx-auto bg-background min-h-screen">
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => setShowTrades(false)}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
                    >
                        ← Back
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Trade Details</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">All trades copied from selected master</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Trade History</h2>
                    </div>

                    {tradesLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                        </div>
                    ) : trades.length === 0 ? (
                        <div className="text-center py-12">
                            <TrendingUp className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                            <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No trades yet</h3>
                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Trades will appear here once the master starts trading.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                <thead className="bg-gray-50 dark:bg-gray-900">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            MT5 Account
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Symbol
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Volume
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Open Price
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Close Price
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Profit
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Commission
                                        </th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                            Status
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                    {trades.map((trade) => (
                                        <tr key={trade._id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {trade.copierTradeId}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                                                {trade.symbol}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {trade.volume.toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {trade.openPrice.toFixed(5)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {trade.closePrice ? trade.closePrice.toFixed(5) : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`font-medium ${trade.profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                                    }`}>
                                                    {formatCurrency(trade.profit)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {formatCurrency(trade.commission)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${trade.status === 'open'
                                                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                                                    : trade.status === 'closed'
                                                        ? 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'
                                                        : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                                                    }`}>
                                                    {trade.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto bg-background min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Copy Trading</h1>
                    <p className="text-gray-600 dark:text-gray-400 mt-2">Manage your copy trading activities and monitor performance</p>
                </div>
                <button
                    onClick={() => navigate('/client/copy-trading/rating')}
                    className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <Users size={20} />
                    Browse Masters
                </button>
            </div>

            {/* Stats Cards */}
            {copiers.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                    <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Masters</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {copiers.reduce((sum, copier) =>
                                        sum + copier.masters.filter(m => m.status === 'active').length, 0
                                    )}
                                </p>
                            </div>
                            <div className="bg-blue-100 dark:bg-blue-900 p-3 rounded-full">
                                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Investment</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(copiers.reduce((sum, copier) => sum + copier.totalInvestment, 0))}
                                </p>
                            </div>
                            <div className="bg-green-100 dark:bg-green-900 p-3 rounded-full">
                                <DollarSign className="h-6 w-6 text-green-600 dark:text-green-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Profit</p>
                                <p className={`text-2xl font-bold ${copiers.reduce((sum, copier) => sum + copier.totalProfit, 0) >= 0
                                    ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                    }`}>
                                    {formatCurrency(copiers.reduce((sum, copier) => sum + copier.totalProfit, 0))}
                                </p>
                            </div>
                            <div className="bg-emerald-100 dark:bg-emerald-900 p-3 rounded-full">
                                <TrendingUp className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Commission Paid</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(copiers.reduce((sum, copier) => sum + copier.totalCommissionPaid, 0))}
                                </p>
                            </div>
                            <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-full">
                                <DollarSign className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Copiers Table */}
            <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-card">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your Copy Trading Activities</h2>
                </div>

                {copiers.length === 0 ? (
                    <div className="text-center py-12">
                        <Users className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No copy trading activities</h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Start copying successful traders to grow your portfolio.</p>
                        <div className="mt-6">
                            <button
                                onClick={() => navigate('/client/copy-trading/rating')}
                                className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                            >
                                Browse Masters
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-900">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Master Name
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Account
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Profit
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Commission
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Total Earned
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                {copiers.map((copier) =>
                                    copier.masters
                                        .filter(master => master.status === 'active')
                                        .map((master) => (
                                            <tr key={`${copier._id}-${master.masterId._id}`} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                            {master.masterId.nickname}
                                                        </div>
                                                        <div className="text-sm text-gray-500 dark:text-gray-400">
                                                            by {master.masterId.userDetails.firstname} {master.masterId.userDetails.lastname}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                    {master.masterAccountId.accountNumber}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                    <span className={`font-medium ${master.currentProfit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                                        }`}>
                                                        {formatCurrency(master.currentProfit)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                    {formatCurrency(master.totalCommissionPaid)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                    {formatCurrency(master.totalEarned)}
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                    <div className="flex items-center space-x-2">
                                                        <button
                                                            onClick={() => handleViewTrades(
                                                                copier._id,
                                                                master.masterId._id,
                                                                // master.masterId.nickname
                                                            )}
                                                            className="bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors"
                                                        >
                                                            <Eye size={14} />
                                                            View Trades
                                                        </button>
                                                        <button
                                                            onClick={() => handleStopCopying(
                                                                copier._id,
                                                                master.masterId._id,
                                                                // copier.accountDetails.accountNumber
                                                            )}
                                                            className="bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 text-red-700 dark:text-red-300 px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors"
                                                        >
                                                            <StopCircle size={14} />
                                                            Stop
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Copier;