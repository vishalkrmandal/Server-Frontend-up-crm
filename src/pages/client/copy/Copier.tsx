// Frontend/src/pages/client/copy/Copier.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Eye, StopCircle, TrendingUp,
    // TrendingDown,
    DollarSign, Users, ChevronDown, ChevronUp,
    AlertTriangle,
    // X
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '@/hooks/useAuth';
import { useQuery } from '@tanstack/react-query';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface MasterData {
    login: number;
    name: string;
    commission: number;
    created_at: string;
    total_profit: number;
    total_commission: number;
    copiers_count: number;
    copiers: CopierData[];
}

interface CopierData {
    login: number;
    balance: number;
    equity: number;
    totalMasterCommission: number;
    totalProfit: number;
    created_at: string;
}

interface TradeData {
    master_trade: {
        id: number;
        Ticket: number;
        BUY_SELL: number;
        Symbol: string;
        Open_Price: number;
        Close_Price: number | null;
        Open_Time: string;
        Close_Time: string | null;
        Profit: number;
        Volume: number;
    };
    associated_trades: {
        id: number;
        Ticket: number;
        MT5Account: number;
        Open_Price: number;
        Close_Price: number | null;
        Open_Time: string;
        Close_Time: string | null;
        Profit: number;
        Volume: number;
    }[];
}

// interface TradeHistoryResponse {
//     error: boolean;
//     total_trades: number;
//     total_pages: number;
//     current_page: number;
//     page_size: number;
//     trades: TradeData[];
// }

const Copier = () => {
    // const [masters, setMasters] = useState<MasterData[]>([]);
    const [expandedMaster, setExpandedMaster] = useState<number | null>(null);
    const [selectedCopierAccount, setSelectedCopierAccount] = useState<number | null>(null);
    // const [trades, setTrades] = useState<TradeHistoryResponse | null>(null);
    // const [loading, setLoading] = useState(true);
    // const [tradesLoading, setTradesLoading] = useState(false);
    const [showTrades, setShowTrades] = useState(false);
    const [showUnlinkModal, setShowUnlinkModal] = useState(false);
    const [unlinkAccount, setUnlinkAccount] = useState<number | null>(null);
    const [checkingOpenTrades, setCheckingOpenTrades] = useState<number | null>(null);
    const [tradeFilter, setTradeFilter] = useState<'all' | 'open' | 'closed'>('all');
    const { getToken } = useAuth();
    const navigate = useNavigate();



    const { data: masters = [], isLoading: loading, refetch } = useQuery({
        queryKey: ['masters-copiers'],
        queryFn: async () => {
            const token = getToken('client');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');
            const response = await axios.get(`${API_URL}/api/copy-copier/masters-copiers`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (response.data.success) {
                return response.data.data;
            }
            return [];
        },
        staleTime: 2 * 60 * 1000, // 2 minutes - data stays fresh
        gcTime: 10 * 60 * 1000,   // 10 minutes - cache time
    });

    const { data: trades, isLoading: tradesLoading } = useQuery({
        queryKey: ['trade-history', selectedCopierAccount],
        queryFn: async () => {
            if (!selectedCopierAccount) return null;

            const token = getToken('client');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');
            const response = await axios.post(`${API_URL}/api/copy-copier/trade-history`, {
                copierAccounts: [selectedCopierAccount],
                page: 1,
                pageSize: 50
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (response.data.success) {
                return response.data.data;
            }
            return null;
        },
        enabled: !!selectedCopierAccount && showTrades,
        staleTime: 1 * 60 * 1000, // 1 minute for trade data
    });

    const handleViewTrades = (copierAccount: number) => {
        setSelectedCopierAccount(copierAccount);
        setShowTrades(true);
        // fetchTradeHistory(copierAccount);
    };

    const handleUnlinkClick = async (copierAccount: number) => {
        setCheckingOpenTrades(copierAccount);
        try {
            const token = getToken('client');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');
            const response = await axios.post(`${API_URL}/api/copy-copier/check-open-trades`, {
                copierAccounts: [copierAccount]
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (response.data.success && response.data.hasOpenTrades) {
                alert('Please close all open trades before unlinking this account.');
                return;
            }

            setUnlinkAccount(copierAccount);
            setShowUnlinkModal(true);
        } catch (error) {
            console.error('Error checking open trades:', error);
        } finally {
            setCheckingOpenTrades(null);
        }
    };

    const handleUnlinkConfirm = async () => {
        if (!unlinkAccount) return;

        try {
            const token = getToken('client');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');
            const response = await axios.delete(`${API_URL}/api/copy-copier/unlink-copier`, {
                data: { mt5Account: unlinkAccount },
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (response.data.success) {
                alert('Copier account unlinked successfully');
                refetch(); // Replace fetchMastersAndCopiers() with this
                setShowUnlinkModal(false);
                setUnlinkAccount(null);
            }
        } catch (error: any) {
            console.error('Error unlinking copier:', error);
            alert(error.response?.data?.message || 'Error unlinking copier');
        }
    };

    const toggleMasterExpansion = (masterLogin: number) => {
        setExpandedMaster(expandedMaster === masterLogin ? null : masterLogin);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const getFilteredTrades = () => {
        if (!trades) return [];

        switch (tradeFilter) {
            case 'open':
                return trades.trades.filter((trade: TradeData) =>
                    trade.associated_trades.some((assocTrade) =>
                        assocTrade.Close_Time === null && assocTrade.MT5Account === selectedCopierAccount
                    )
                );
            case 'closed':
                return trades.trades.filter((trade: TradeData) =>
                    trade.associated_trades.some((assocTrade) =>
                        assocTrade.Close_Time !== null && assocTrade.MT5Account === selectedCopierAccount
                    )
                );
            default:
                return trades.trades.filter((trade: TradeData) =>
                    trade.associated_trades.some(assocTrade => assocTrade.MT5Account === selectedCopierAccount)
                );
        }
    };

    // Calculate totals
    const totalMasters = masters.reduce((sum: number, master: MasterData) => sum + master.copiers_count, 0);
    const totalInvestment = masters.reduce((sum: number, master: MasterData) =>
        sum + master.copiers.reduce((copierSum: number, copier: CopierData) => copierSum + copier.balance, 0), 0
    );
    const totalProfit = masters.reduce((sum: number, master: MasterData) => sum + master.total_profit, 0);
    const totalCommission = masters.reduce((sum: number, master: MasterData) => sum + master.total_commission, 0);

    // if (loading && masters.length === 0) {
    //     return (
    //         <div className="flex items-center justify-center min-h-screen">
    //             <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
    //         </div>
    //     );
    // }

    // Show trades view
    if (showTrades) {
        const filteredTrades = getFilteredTrades();

        return (
            <div className="p-6 max-w-7xl rounded-lg mx-auto bg-background min-h-screen">
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => setShowTrades(false)}
                        className="p-2 bg-card hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-700 dark:text-gray-300"
                    >
                        ← Back
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Trade Details</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">Account: {selectedCopierAccount}</p>
                    </div>
                </div>

                {/* Trade Filter */}
                <div className="mb-6">
                    <div className="flex gap-2">
                        {['all', 'open', 'closed'].map((filter) => (
                            <button
                                key={filter}
                                onClick={() => setTradeFilter(filter as typeof tradeFilter)}
                                className={`px-4 py-2 rounded-lg capitalize transition-colors ${tradeFilter === filter
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-card text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                                    }`}
                            >
                                {filter}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Master Trades */}
                    <div className="bg-background rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-background">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Master Trades</h2>
                        </div>

                        {tradesLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            </div>
                        ) : filteredTrades.length === 0 ? (
                            <div className="text-center py-12">
                                <TrendingUp className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No trades found</h3>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">No trades match the selected filter.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto max-h-96 overflow-y-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-background sticky top-0">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Symbol</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Type</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Volume</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Open Price</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Profit</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-card divide-y divide-gray-200 dark:divide-gray-700">
                                        {filteredTrades.map((trade: TradeData) => (
                                            <tr key={trade.master_trade.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">
                                                    {trade.master_trade.Symbol}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${trade.master_trade.BUY_SELL === 1
                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                                        }`}>
                                                        {trade.master_trade.BUY_SELL === 1 ? 'BUY' : 'SELL'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                    {trade.master_trade.Volume.toFixed(2)}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                    {trade.master_trade.Open_Price.toFixed(5)}
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    <span className={`font-medium ${trade.master_trade.Profit >= 0
                                                        ? 'text-green-600 dark:text-green-400'
                                                        : 'text-red-600 dark:text-red-400'
                                                        }`}>
                                                        {formatCurrency(trade.master_trade.Profit)}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>

                    {/* Copier Trades */}
                    <div className="bg-background rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-background">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your Copied Trades</h2>
                        </div>

                        {tradesLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                            </div>
                        ) : filteredTrades.length === 0 ? (
                            <div className="text-center py-12">
                                <TrendingUp className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                                <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No trades found</h3>
                                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">No trades match the selected filter.</p>
                            </div>
                        ) : (
                            <div className="overflow-x-auto max-h-96 overflow-y-auto">
                                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                    <thead className="bg-background sticky top-0">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Symbol</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Volume</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Open Price</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Profit</th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Status</th>
                                        </tr>
                                    </thead>
                                    <tbody className="bg-card divide-y divide-gray-200 dark:divide-gray-700">
                                        {filteredTrades.map((trade: TradeData) =>
                                            trade.associated_trades
                                                .filter(assocTrade => assocTrade.MT5Account === selectedCopierAccount)
                                                .map((assocTrade) => (
                                                    <tr key={assocTrade.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                                        <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">
                                                            {trade.master_trade.Symbol}
                                                        </td>
                                                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                            {assocTrade.Volume.toFixed(2)}
                                                        </td>
                                                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                            {assocTrade.Open_Price.toFixed(5)}
                                                        </td>
                                                        <td className="px-4 py-3 text-sm">
                                                            <span className={`font-medium ${assocTrade.Profit >= 0
                                                                ? 'text-green-600 dark:text-green-400'
                                                                : 'text-red-600 dark:text-red-400'
                                                                }`}>
                                                                {formatCurrency(assocTrade.Profit)}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${assocTrade.Close_Time === null
                                                                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                                                : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                                                                }`}>
                                                                {assocTrade.Close_Time === null ? 'Open' : 'Closed'}
                                                            </span>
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
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl rounded-2xl mx-auto bg-background min-h-screen">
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

            {/* Add this after the header div */}
            {loading && masters.length > 0 && (
                <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                    <div className="flex items-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                        <span className="text-sm text-blue-700 dark:text-blue-300">Updating data...</span>
                    </div>
                </div>
            )}

            {/* Stats Cards */}
            {loading ? (
                // Skeleton for stats cards
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                    {[1, 2, 3, 4].map((index) => (
                        <div key={index} className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2 w-3/4"></div>
                                    <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse w-1/2"></div>
                                </div>
                                <div className="bg-gray-200 dark:bg-gray-700 p-3 rounded-full animate-pulse">
                                    <div className="h-6 w-6"></div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : masters.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                    <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Copiers</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {(totalMasters)}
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
                                    {formatCurrency(totalInvestment)}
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
                                <p className={`text-2xl font-bold ${totalProfit >= 0
                                    ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                    }`}>
                                    {formatCurrency(totalProfit)}
                                </p>
                            </div>
                            <div className="bg-emerald-100 dark:bg-emerald-900 p-3 rounded-full">
                                <TrendingUp className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Commission Paid</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(totalCommission)}
                                </p>
                            </div>
                            <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-full">
                                <DollarSign className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Masters Table */}
            <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-card">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Copy Trading Activities</h2>
                </div>

                {loading ? (
                    // Skeleton for table
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-backgrounds">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Master Details</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Account</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Commission</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Profit</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Started</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Commission Paid</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Copiers</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-card divide-y divide-gray-200 dark:divide-gray-700">
                                {[1, 2, 3, 4, 5, 6].map((index) => (
                                    <tr key={index} className="animate-pulse">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-32"></div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-12"></div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-8"></div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : masters.length === 0 ? (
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
                            <thead className="bg-background">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Master Details
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Account
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Commission
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Profit
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Started
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Commission Paid
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Copiers
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-card divide-y divide-gray-200 dark:divide-gray-700">
                                {masters.map((master: MasterData) => (
                                    <>
                                        <tr key={master.login} className="hover:bg-gray-100 dark:hover:bg-gray-900/60">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {master.name}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {master.login}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                                                    {master.commission}%
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`font-medium ${master.total_profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                                    }`}>
                                                    {formatCurrency(master.total_profit)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {formatDate(master.created_at)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {formatCurrency(master.total_commission)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {master.copiers_count}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                <button
                                                    onClick={() => toggleMasterExpansion(master.login)}
                                                    className="bg-blue-100 hover:bg-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 text-blue-700 dark:text-blue-300 px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors"
                                                >
                                                    {expandedMaster === master.login ? (
                                                        <>
                                                            <ChevronUp size={14} />
                                                            Hide Copiers
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ChevronDown size={14} />
                                                            View Copiers
                                                        </>
                                                    )}
                                                </button>
                                            </td>
                                        </tr>

                                        {/* Expanded Copiers Section */}
                                        {expandedMaster === master.login && (
                                            <tr className="bg-background">
                                                <td colSpan={8} className="px-6 py-4">
                                                    <div className="bg-card rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                                                        <div className="px-4 py-3 bg-background">
                                                            <h4 className="text-sm font-medium text-gray-900 dark:text-white">Copiers Details</h4>
                                                        </div>
                                                        <div className="overflow-x-auto">
                                                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                                                <thead className="bg-background/60">
                                                                    <tr>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Account</th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Balance</th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Profit</th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Commission Paid</th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Joined Date</th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Actions</th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="bg-card divide-y divide-gray-200 dark:divide-gray-700">
                                                                    {master.copiers.map((copier) => (
                                                                        <tr key={copier.login} className="hover:bg-gray-100 dark:hover:bg-gray-900/60">
                                                                            <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">
                                                                                {copier.login}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                                                {formatCurrency(copier.balance)}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm">
                                                                                <span className={`font-medium ${copier.totalProfit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                                                                                    }`}>
                                                                                    {formatCurrency(copier.totalProfit)}
                                                                                </span>
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                                                {formatCurrency(copier.totalMasterCommission)}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                                                {formatDate(copier.created_at)}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm font-medium">
                                                                                <div className="flex items-center space-x-2">
                                                                                    <button
                                                                                        onClick={() => handleViewTrades(copier.login)}
                                                                                        className="bg-green-100 hover:bg-green-200 dark:bg-green-900 dark:hover:bg-green-800 text-green-700 dark:text-green-300 px-2 py-1 rounded text-xs flex items-center gap-1 transition-colors"
                                                                                    >
                                                                                        <Eye size={12} />
                                                                                        View Trades
                                                                                    </button>
                                                                                    <button
                                                                                        onClick={() => handleUnlinkClick(copier.login)}
                                                                                        disabled={checkingOpenTrades === copier.login}
                                                                                        className="bg-red-100 hover:bg-red-200 dark:bg-red-900 dark:hover:bg-red-800 text-red-700 dark:text-red-300 px-2 py-1 rounded text-xs flex items-center gap-1 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                                                                    >
                                                                                        {checkingOpenTrades === copier.login ? (
                                                                                            <>
                                                                                                <div className="animate-spin rounded-full h-3 w-3 border-2 border-red-700 dark:border-red-300 border-t-transparent"></div>
                                                                                                Checking...
                                                                                            </>
                                                                                        ) : (
                                                                                            <>
                                                                                                <StopCircle size={12} />
                                                                                                Unlink
                                                                                            </>
                                                                                        )}
                                                                                    </button>
                                                                                </div>
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Unlink Confirmation Modal */}
            {showUnlinkModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-card rounded-2xl p-6 max-w-md w-full mx-4">
                        <div className="flex items-center mb-4">
                            <AlertTriangle className="h-6 w-6 text-red-500 mr-3" />
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Confirm Unlink</h3>
                        </div>
                        <p className="text-gray-600 dark:text-gray-400 mb-6">
                            Are you sure you want to unlink this copier account? This action will:
                        </p>
                        <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 mb-6 space-y-1">
                            <li>Remove the copy trading relationship</li>
                            <li>You may lose your copier trading history</li>
                            <li>You will no longer copy trades from this master</li>
                        </ul>
                        <p className="text-red-600 dark:text-red-400 text-sm font-medium mb-6">
                            Warning: Make sure all trades are closed before proceeding.
                        </p>
                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={() => {
                                    setShowUnlinkModal(false);
                                    setUnlinkAccount(null);
                                }}
                                className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-background hover:bg-gray-100 dark:hover:bg-gray-900/30 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleUnlinkConfirm}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center gap-2"
                            >
                                <AlertTriangle size={16} />
                                Confirm Unlink
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Copier;