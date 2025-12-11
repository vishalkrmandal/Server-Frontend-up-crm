// Frontend\src\pages\client\Partner\TierBusinessDashboard.tsx

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, Building2, ArrowDownToLine, BarChart3, DollarSign, Users } from "lucide-react";
import { toast } from 'react-toastify';
import axios from 'axios';

interface TierSummary {
    totalMT5Balance: number;
    totalDeposit: number;
    totalWithdraw: number;
    totalVolumeTraded: number;
    totalRebates: number;
    totalClients: number;
    tierSum: number;
    thresholds: Array<{
        threshold: number;
        accountTypes: string[];
        isEligible: boolean;
    }>;
    eligibilityByAccountType: Record<string, {
        threshold: number;
        isEligible: boolean;
    }>;
}

interface MT5Account {
    mt5Account: string;
    accountType: string;
    balance: number;
    equity: number;
    status: string;
}

interface ClientDetail {
    name: string;
    email: string;
    totalBalance: number;
    totalEquity: number;
    deposit: number;
    withdraw: number;
    volumeTraded: number;
    rebate: number;
    regDate: string;
    accounts: MT5Account[];
    accountCount: number;
}

interface TierInfo {
    tier: number;
    hasData: boolean;
    config: any;
}

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';



export default function TierBusinessDashboard() {
    const [selectedTier, setSelectedTier] = useState(1);
    const [summary, setSummary] = useState<TierSummary | null>(null);
    const [clients, setClients] = useState<ClientDetail[]>([]);
    const [availableTiers, setAvailableTiers] = useState<TierInfo[]>([]);
    const [loading, setLoading] = useState(false);

    const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

    const toggleRow = (index: number) => {
        const newExpanded = new Set(expandedRows);
        if (newExpanded.has(index)) {
            newExpanded.delete(index);
        } else {
            newExpanded.add(index);
        }
        setExpandedRows(newExpanded);
    };

    // Fetch available tiers on component mount
    useEffect(() => {
        triggerAccountBalanceUpdate();
        fetchAvailableTiers();
    }, []);

    // Helper function to trigger account balance update
    const triggerAccountBalanceUpdate = async () => {
        try {
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            console.log('Token:', token ? 'exists' : 'missing');

            if (!token) return;

            const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/ibclients/ib-configurations/user/partners-accounts`, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            console.log('Response:', response.data);

        } catch (error) {
            if (error instanceof Error) {
                console.log('Error:', error.message);
            } else {
                console.log('Error:', error);
            }
        }
    };

    // Fetch tier data when selected tier changes
    useEffect(() => {
        if (selectedTier) {
            fetchTierData(selectedTier);
        }
    }, [selectedTier]);

    const token = localStorage.getItem('clientToken');
    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

    const fetchAvailableTiers = async () => {
        try {
            const partnersResponse = await axios.get(
                `${API_BASE_URL}/api/ibclients/ib-configurations/available-tiers`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "x-session-id": sessionId || "",
                        "x-session-token": sessionToken || "",
                    }
                }
            );

            if (partnersResponse.data.success) {
                setAvailableTiers(partnersResponse.data.tiers);
            }
        } catch (error: any) {
            console.error("Error fetching available tiers:", error);
            toast.error(error.response?.data?.message || "Failed to load tiers");
        }
    };


    const fetchTierData = async (tier: number) => {
        setLoading(true);
        try {
            const partnersResponse = await axios.get(
                `${API_BASE_URL}/api/ibclients/ib-configurations/dashboard/tier/${tier}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "x-session-id": sessionId || "",
                        "x-session-token": sessionToken || "",
                    }
                }
            );

            if (partnersResponse.data.success) {
                setSummary(partnersResponse.data.summary);
                setClients(partnersResponse.data.clients);
            }
        } catch (error: any) {
            console.error("Error fetching tier data:", error);
            toast.error(error.response?.data?.message || "Failed to load tier data");
        } finally {
            setLoading(false);
        }
    };


    const formatCurrency = (value: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 2
        }).format(value);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6">
            {/* Header Section */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                    Total Business Generated for Tier {selectedTier}
                </h1>
                <p className="text-gray-600 dark:text-gray-400">
                    Tier-{selectedTier} Sum: {summary ? formatCurrency(summary.tierSum) : '$0.00'}
                    {summary && summary.thresholds && summary.thresholds.length > 0 ? (
                        summary.thresholds.map((threshold, idx) => (
                            <span key={idx}>
                                {' | Level ' + selectedTier + ' Threshold '}
                                ({threshold.accountTypes.join(', ')}): {formatCurrency(threshold.threshold)}
                                {' | Eligible: '}
                                <span className={threshold.isEligible ? 'text-green-600 dark:text-green-400 font-semibold' : 'text-red-600 dark:text-red-400 font-semibold'}>
                                    {threshold.isEligible ? 'Yes' : 'No'}
                                </span>
                            </span>
                        ))
                    ) : (
                        ' | Level ' + selectedTier + ' Threshold: $0.00 | Eligible: N/A'
                    )}
                </p>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
                <Card className="bg-white dark:bg-gray-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Total MT5 Balance</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">
                                    {summary ? formatCurrency(summary.totalMT5Balance) : '$0.00'}
                                </p>
                            </div>
                            <Wallet className="h-8 w-8 text-cyan-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white dark:bg-gray-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Total Deposit</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">
                                    {summary ? formatCurrency(summary.totalDeposit) : '$0.00'}
                                </p>
                            </div>
                            <Building2 className="h-8 w-8 text-orange-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white dark:bg-gray-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Total Withdraw</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">
                                    {summary ? formatCurrency(summary.totalWithdraw) : '$0.00'}
                                </p>
                            </div>
                            <ArrowDownToLine className="h-8 w-8 text-green-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white dark:bg-gray-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Total Volume Traded</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">
                                    {summary ? (summary.totalVolumeTraded || 0).toFixed(2) : '0.00'}
                                </p>
                            </div>
                            <BarChart3 className="h-8 w-8 text-red-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white dark:bg-gray-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Total Rebates</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">
                                    {summary ? formatCurrency(summary.totalRebates) : '$0.00'}
                                </p>
                            </div>
                            <DollarSign className="h-8 w-8 text-blue-500" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-white dark:bg-gray-800">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-600 dark:text-gray-400">Total Clients</p>
                                <p className="text-lg font-bold text-gray-900 dark:text-white">
                                    {summary ? summary.totalClients : 0}
                                </p>
                            </div>
                            <Users className="h-8 w-8 text-orange-500" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Tier Tabs */}
            <Card className="mb-6 bg-white dark:bg-gray-800">
                <CardHeader>
                    <CardTitle className="text-center text-gray-900 dark:text-white">Client List</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-wrap justify-center gap-2 mb-6">
                        {availableTiers.map((tierInfo) => (
                            //                             <button
                            //     key={tierInfo.tier}
                            //     onClick={() => setSelectedTier(tierInfo.tier)}
                            //     className={`px-6 py-2 rounded-md font-medium transition-colors ${selectedTier === tierInfo.tier
                            //         ? 'bg-orange-500 text-white'
                            //         : tierInfo.hasData
                            //             ? 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800'
                            //             : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                            //         }`}
                            //     disabled={!tierInfo.hasData && tierInfo.tier !== 1}
                            // >
                            //     Tier {tierInfo.tier}
                            // </button>
                            <button
                                key={tierInfo.tier}
                                onClick={() => setSelectedTier(tierInfo.tier)}
                                className={`px-6 py-2 rounded-md font-medium transition-colors ${selectedTier === tierInfo.tier
                                    ? 'bg-orange-500 text-white'
                                    : 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-300 hover:bg-orange-200 dark:hover:bg-orange-800'
                                    }`}
                            >
                                Tier {tierInfo.tier}
                            </button>
                        ))}
                    </div>

                    {/* Client Table */}
                    {loading ? (
                        <div className="text-center py-12">
                            <p className="text-gray-600 dark:text-gray-400">Loading tier data...</p>
                        </div>
                    ) : clients.length > 0 ? (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-100 dark:bg-gray-700">
                                    <tr>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Name / Email</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">MT5 Accounts</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Total Balance</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Deposit</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Withdraw</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Vol Trade</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Rebate</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Reg Date</th>
                                        <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 dark:text-gray-300">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {clients.map((client, index) => (
                                        <>
                                            {/* Main Row */}
                                            <tr key={index} className="hover:bg-gray-50 dark:hover:bg-gray-750">
                                                <td className="px-4 py-3 text-sm">
                                                    <div className="flex flex-col">
                                                        <span className="font-semibold text-gray-900 dark:text-white">{client.name}</span>
                                                        <span className="text-xs text-gray-600 dark:text-gray-400">{client.email}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">
                                                    {client.accountCount} Account{client.accountCount !== 1 ? 's' : ''}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{formatCurrency(client.totalBalance)}</td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{formatCurrency(client.deposit)}</td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{formatCurrency(client.withdraw)}</td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{(client.volumeTraded || 0).toFixed(2)}</td>
                                                <td className="px-4 py-3 text-sm text-gray-900 dark:text-white">{formatCurrency(client.rebate)}</td>
                                                <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400">{formatDate(client.regDate)}</td>
                                                <td className="px-4 py-3">
                                                    <button
                                                        onClick={() => toggleRow(index)}
                                                        className="px-3 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 rounded-md transition-colors"
                                                    >
                                                        {expandedRows.has(index) ? 'Hide Details' : 'View Details'}
                                                    </button>
                                                </td>
                                            </tr>

                                            {/* Expanded Row - MT5 Accounts Details */}
                                            {expandedRows.has(index) && (
                                                <tr key={`${index}-expanded`} className="bg-gray-50 dark:bg-gray-800">
                                                    <td colSpan={9} className="px-4 py-4">
                                                        <div className="ml-8">
                                                            <h4 className="font-semibold text-gray-900 dark:text-white mb-3">MT5 Accounts Details</h4>
                                                            <div className="overflow-x-auto">
                                                                <table className="w-full border border-gray-200 dark:border-gray-700 rounded-lg">
                                                                    <thead className="bg-gray-100 dark:bg-gray-700">
                                                                        <tr>
                                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">Trading Account</th>
                                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">Account Type</th>
                                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">Balance</th>
                                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">Equity</th>
                                                                            <th className="px-3 py-2 text-left text-xs font-semibold text-gray-700 dark:text-gray-300">Status</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                                                        {client.accounts.map((account, accIndex) => (
                                                                            <tr key={accIndex} className="hover:bg-gray-100 dark:hover:bg-gray-750">
                                                                                <td className="px-3 py-2 text-xs text-gray-900 dark:text-white font-mono">{account.mt5Account}</td>
                                                                                <td className="px-3 py-2 text-xs text-gray-900 dark:text-white">{account.accountType}</td>
                                                                                <td className="px-3 py-2 text-xs text-gray-900 dark:text-white">{formatCurrency(account.balance)}</td>
                                                                                <td className="px-3 py-2 text-xs text-gray-900 dark:text-white">{formatCurrency(account.equity)}</td>
                                                                                <td className="px-3 py-2 text-xs">
                                                                                    <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${account.status === 'Active'
                                                                                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300'
                                                                                        : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                                                                                        }`}>
                                                                                        {account.status}
                                                                                    </span>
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
                    ) : (
                        <div className="text-center py-12">
                            <p className="text-gray-600 dark:text-gray-400">No clients found for Tier {selectedTier}</p>
                        </div>
                    )}

                </CardContent>
            </Card>
        </div>
    );
}