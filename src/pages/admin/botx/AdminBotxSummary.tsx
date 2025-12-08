import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import axios from 'axios';
import {
    Users,
    DollarSign,
    TrendingUp,
    ChevronDown,
    ChevronUp,
    Loader2,
    AlertCircle,
    ArrowLeft
} from 'lucide-react';

interface MasterData {
    login: number;
    name: string;
    algorithmType: string;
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
    isActive: boolean;
    user: {
        firstname: string;
        lastname: string;
        email: string;
    } | null;
    botxMasterAccount: number;
    algorithmType: string;
}

const AdminBotxSummary = () => {
    const [masters, setMasters] = useState<MasterData[]>([]);
    const [expandedMaster, setExpandedMaster] = useState<number | null>(null);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        totalAccounts: 0,
        totalBalance: 0,
        totalProfit: 0,
        totalCommission: 0
    });
    const navigate = useNavigate();

    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

    useEffect(() => {
        fetchBotxSummary();
    }, []);

    const fetchBotxSummary = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('adminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.get(`${API_URL}/api/admin/botx/accounts-summary`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-Id': sessionId,
                    'X-Session-Token': sessionToken
                }
            });

            if (response.data.success) {
                const data = response.data.data;
                setMasters(data || []);

                // Calculate statistics
                let totalAccounts = 0;
                let totalBalance = 0;
                let totalProfit = 0;
                let totalCommission = 0;

                data.forEach((master: MasterData) => {
                    totalAccounts += master.copiers_count;
                    totalCommission += master.total_commission;
                    totalProfit += master.total_profit;
                    master.copiers.forEach((copier: CopierData) => {
                        totalBalance += copier.balance || 0;
                    });
                });

                setStats({
                    totalAccounts,
                    totalBalance,
                    totalProfit,
                    totalCommission
                });
            }
        } catch (error: any) {
            console.error('Error fetching BOTX summary:', error);
            toast.error('Failed to load BOTX summary');
        } finally {
            setLoading(false);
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

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-purple-600" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl rounded-2xl mx-auto bg-background min-h-screen">
            {/* Header */}
            <div className="mb-8">
                <button
                    onClick={() => navigate('/admin/botx')}
                    className="mb-4 flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
                >
                    <ArrowLeft className="h-5 w-5" />
                    <span>Back to BOTX Management</span>
                </button>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">BOTX Portfolio Overview</h1>
                <p className="text-gray-600 dark:text-gray-400 mt-2">
                    Monitor all automated trading activities across the platform
                </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">MT5 Accounts</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {stats.totalAccounts}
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
                            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Balance</p>
                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                {formatCurrency(stats.totalBalance)}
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
                            <p className={`text-2xl font-bold ${stats.totalProfit >= 0
                                    ? 'text-green-600 dark:text-green-400'
                                    : 'text-red-600 dark:text-red-400'
                                }`}>
                                {formatCurrency(stats.totalProfit)}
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
                                {formatCurrency(stats.totalCommission)}
                            </p>
                        </div>
                        <div className="bg-yellow-100 dark:bg-yellow-900 p-3 rounded-full">
                            <DollarSign className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Masters Table */}
            <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-card">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">BOTX Activities</h2>
                </div>

                {masters.length === 0 ? (
                    <div className="text-center py-12">
                        <AlertCircle className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No BOTX activities</h3>
                        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                            No active BOTX trading accounts found.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-background">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Algorithm
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Master Account
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Total Profit
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Commission
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Started
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Accounts
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        Actions
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-card divide-y divide-gray-200 dark:divide-gray-700">
                                {masters.map((master) => (
                                    <>
                                        <tr key={master.login} className="hover:bg-gray-100 dark:hover:bg-gray-900/60">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                                                    {master.algorithmType}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {master.login}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`font-medium ${master.total_profit >= 0
                                                        ? 'text-green-600 dark:text-green-400'
                                                        : 'text-red-600 dark:text-red-400'
                                                    }`}>
                                                    {formatCurrency(master.total_profit)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {formatCurrency(master.total_commission)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-gray-100">
                                                {formatDate(master.created_at)}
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
                                                            Hide Details
                                                        </>
                                                    ) : (
                                                        <>
                                                            <ChevronDown size={14} />
                                                            View Details
                                                        </>
                                                    )}
                                                </button>
                                            </td>
                                        </tr>

                                        {/* Expanded Details */}
                                        {expandedMaster === master.login && (
                                            <tr className="bg-background">
                                                <td colSpan={7} className="px-6 py-4">
                                                    <div className="bg-card rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                                                        <div className="px-4 py-3 bg-background">
                                                            <h4 className="text-sm font-medium text-gray-900 dark:text-white">
                                                                Account Details
                                                            </h4>
                                                        </div>
                                                        <div className="overflow-x-auto">
                                                            <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                                                <thead className="bg-background/60">
                                                                    <tr>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                                                            User
                                                                        </th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                                                            Account
                                                                        </th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                                                            Balance
                                                                        </th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                                                            Equity
                                                                        </th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                                                            Profit
                                                                        </th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                                                            Commission
                                                                        </th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                                                            Status
                                                                        </th>
                                                                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">
                                                                            Joined
                                                                        </th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="bg-card divide-y divide-gray-200 dark:divide-gray-700">
                                                                    {master.copiers.map((copier) => (
                                                                        <tr
                                                                            key={copier.login}
                                                                            className="hover:bg-gray-100 dark:hover:bg-gray-900/60"
                                                                        >
                                                                            <td className="px-4 py-3 text-sm">
                                                                                {copier.user ? (
                                                                                    <div>
                                                                                        <p className="font-medium text-gray-900 dark:text-gray-100">
                                                                                            {copier.user.firstname} {copier.user.lastname}
                                                                                        </p>
                                                                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                                                                            {copier.user.email}
                                                                                        </p>
                                                                                    </div>
                                                                                ) : (
                                                                                    <span className="text-gray-500 dark:text-gray-400">N/A</span>
                                                                                )}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">
                                                                                {copier.login}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                                                {formatCurrency(copier.balance)}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                                                {formatCurrency(copier.equity)}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm">
                                                                                <span className={`font-medium ${copier.totalProfit >= 0
                                                                                        ? 'text-green-600 dark:text-green-400'
                                                                                        : 'text-red-600 dark:text-red-400'
                                                                                    }`}>
                                                                                    {formatCurrency(copier.totalProfit)}
                                                                                </span>
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                                                {formatCurrency(copier.totalMasterCommission)}
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm">
                                                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${copier.isActive
                                                                                        ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                                                                                        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400'
                                                                                    }`}>
                                                                                    {copier.isActive ? 'Active' : 'Inactive'}
                                                                                </span>
                                                                            </td>
                                                                            <td className="px-4 py-3 text-sm text-gray-900 dark:text-gray-100">
                                                                                {formatDate(copier.created_at)}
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
        </div>
    );
};

export default AdminBotxSummary;