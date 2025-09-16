// FRONTEND\src\pages\admin\copy\AdminMaster.tsx

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ChevronDown,
    Trash2,
    Plus, Users, TrendingUp, DollarSign, Loader,
    Edit
} from 'lucide-react';
import axios from 'axios';
import { useAuth } from '@/hooks/useAuth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface MasterData {
    _id: string;
    nickname: string;
    commission: number;
    totalCopiers: number;
    totalProfit: number;
    totalCommissionEarned: number;
    accountDetails: {
        mt5Account: string;
        balance: number;
    };
    copiers: Array<{
        copierUserId: {
            firstname: string;
            lastname: string;
        };
        copierAccountId: {
            accountNumber: string;
            balance: number;
        };
        currentProfit: number;
        totalCommissionPaid: number;
        status: string;
    }>;
    freeTrialEnabled: boolean;
    isActive: boolean;
}

const AdminMaster = () => {
    const [masters, setMasters] = useState<MasterData[]>([]);
    const [loading, setLoading] = useState({ masters: true });
    const [expandedMaster, setExpandedMaster] = useState<string | null>(null);
    // Add this after the existing useState declarations (around line 44)
    const [deleteDialog, setDeleteDialog] = useState<{ isOpen: boolean; masterAccount: string | null; masterNickname: string }>({ isOpen: false, masterAccount: null, masterNickname: '' });
    const { getToken } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        fetchMasters();
    }, []);

    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

    const fetchMasters = async () => {
        try {
            setLoading(prev => ({ ...prev, masters: true }));
            const token = getToken('admin');
            const response = await axios.get(`${API_URL}/api/copy-trade/masters`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-ID': sessionId || '',
                    'X-Session-Token': sessionToken || ''
                }
            });
            console.log('Fetched masters:', response.data);
            if (response.data.success) {
                setMasters(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching masters:', error);
        } finally {
            setLoading(prev => ({ ...prev, masters: false }));
        }
    };

    const handleUpdateMaster = (masterId: string) => {
        navigate(`/admin/copy/master/update/${masterId}`);
    };

    const handleCreateMaster = () => {
        navigate('/admin/copy/admin-master-form');
    };

    const toggleCopierDetails = (masterId: string) => {
        setExpandedMaster(expandedMaster === masterId ? null : masterId);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    };


    // Add this function after the toggleCopierDetails function (around line 85)
    const handleDeleteMaster = (mt5Account: string, nickname: string) => {
        setDeleteDialog({
            isOpen: true,
            masterAccount: mt5Account,
            masterNickname: nickname
        });
    };

    const confirmDeleteMaster = async () => {
        try {
            const token = getToken('admin');
            const response = await axios.delete(`${API_URL}/api/copy-trade/masters/${deleteDialog.masterAccount}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'X-Session-ID': sessionId || '',
                    'X-Session-Token': sessionToken || ''
                }
            });

            if (response.data.success) {
                // Remove the deleted master from state
                setMasters(masters.filter(master => master.accountDetails.mt5Account !== deleteDialog.masterAccount));
                setDeleteDialog({ isOpen: false, masterAccount: null, masterNickname: '' });
                // You can add a success toast/notification here
            }
        } catch (error) {
            console.error('Error deleting master:', error);
            // You can add an error toast/notification here
        }
    };

    const cancelDelete = () => {
        setDeleteDialog({ isOpen: false, masterAccount: null, masterNickname: '' });
    };

    // if (loading) {
    //     return (
    //         <div className="flex items-center justify-center min-h-screen bg-background">
    //             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
    //         </div>
    //     );
    // }

    return (
        <div className="min-h-screen  rounded-lg bg-background transition-colors duration-200">
            <div className="p-6 max-w-7xl mx-auto">
                {/* Header */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Master Accounts</h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">Manage your master trading accounts and view copier performance</p>
                    </div>
                    <button
                        onClick={handleCreateMaster}
                        className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors shadow-sm hover:shadow-md"
                    >
                        <Plus size={20} />
                        Create Master Account
                    </button>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mb-8">
                    <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Masters</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{masters.length}</p>
                            </div>
                            <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-full">
                                <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Copiers</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {masters.reduce((sum, master) => sum + master.totalCopiers, 0)}
                                </p>
                            </div>
                            <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-full">
                                <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Profit</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(masters.reduce((sum, master) => sum + master.totalProfit, 0))}
                                </p>
                            </div>
                            <div className="bg-emerald-100 dark:bg-emerald-900/30 p-3 rounded-full">
                                <TrendingUp className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                            </div>
                        </div>
                    </div>

                    <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 hover:shadow-md transition-shadow">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Commission Earned</p>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {formatCurrency(masters.reduce((sum, master) => sum + master.totalCommissionEarned, 0))}
                                </p>
                            </div>
                            <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-full">
                                <DollarSign className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Masters Table */}
                <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
                    {loading.masters ? (
                        <div className="flex justify-center items-center py-12">
                            <Loader className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <>
                            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700 bg-card">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Your Master Accounts</h2>
                            </div>

                            {masters.length === 0 ? (
                                <div className="text-center py-12">
                                    <Users className="mx-auto h-12 w-12 text-gray-400 dark:text-gray-500" />
                                    <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">No master accounts</h3>
                                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">Get started by creating your first master account.</p>
                                    <div className="mt-6">
                                        <button
                                            onClick={handleCreateMaster}
                                            className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
                                        >
                                            Create Master Account
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                        <thead className="bg-card">
                                            <tr>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                    Nickname
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                    Account Number
                                                </th>
                                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                    Commission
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
                                            {masters.map((master) => (
                                                <React.Fragment key={master._id}>
                                                    <tr className="hover:bg-gray-100 dark:hover:bg-background transition-colors">
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <div className="flex items-center">
                                                                <div>
                                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                                        {master.nickname}
                                                                    </div>
                                                                    {master.freeTrialEnabled && (
                                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 mt-1">
                                                                            Free Trial
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                            {master.accountDetails?.mt5Account}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400">
                                                                {master.commission}%
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                                                            <div className="flex items-center">
                                                                <span className="text-lg font-semibold">{master.totalCopiers}</span>
                                                                <Users size={16} className="ml-2 text-gray-400 dark:text-gray-500" />
                                                            </div>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                                            <div className="flex items-center space-x-2">
                                                                <div className="relative">
                                                                    <button
                                                                        onClick={() => toggleCopierDetails(master._id)}
                                                                        className="bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors"
                                                                    >
                                                                        View Copiers
                                                                        <ChevronDown
                                                                            size={14}
                                                                            className={`transform transition-transform ${expandedMaster === master._id ? 'rotate-180' : ''
                                                                                }`}
                                                                        />
                                                                    </button>
                                                                </div>
                                                                <button
                                                                    onClick={() => handleUpdateMaster(master.accountDetails?.mt5Account)}
                                                                    className="bg-blue-100 hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-400 px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors"
                                                                >
                                                                    <Edit size={14} />
                                                                    Update
                                                                </button>
                                                                <button
                                                                    onClick={() => handleDeleteMaster(master.accountDetails?.mt5Account, master.nickname)}
                                                                    className="bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-900/50 text-red-700 dark:text-red-400 px-3 py-1.5 rounded-md flex items-center gap-1 transition-colors"
                                                                >
                                                                    <Trash2 size={14} />
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>

                                                    {/* Expanded Copier Details */}
                                                    {expandedMaster === master._id && (
                                                        <tr>
                                                            <td colSpan={5} className="px-6 py-4 bg-card border-t border-gray-200 dark:border-gray-600">
                                                                <div className="space-y-4">
                                                                    <h4 className="font-medium text-gray-900 dark:text-white flex items-center gap-2">
                                                                        <Users size={16} className="text-blue-600 dark:text-blue-400" />
                                                                        Copier Details
                                                                    </h4>
                                                                    {master.copiers.length === 0 ? (
                                                                        <div className="text-center py-8">
                                                                            <Users className="mx-auto h-8 w-8 text-gray-400 dark:text-gray-500 mb-3" />
                                                                            <p className="text-sm text-gray-500 dark:text-gray-400">No copiers yet</p>
                                                                        </div>
                                                                    ) : (
                                                                        <div className="grid gap-4">
                                                                            {master.copiers
                                                                                .filter(copier => copier.status === 'active')
                                                                                .map((copier, index) => (
                                                                                    <div key={index} className="bg-card p-4 rounded-lg border border-gray-200 dark:border-gray-600 hover:shadow-md transition-all">
                                                                                        <div className="grid grid-cols-4 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                                                                                            <div>
                                                                                                <p className="font-medium text-gray-900 dark:text-white">
                                                                                                    {copier.copierUserId.firstname} {copier.copierUserId.lastname}
                                                                                                </p>
                                                                                                <p className="text-gray-500 dark:text-gray-400">
                                                                                                    Account: {copier.copierAccountId.accountNumber}
                                                                                                </p>
                                                                                            </div>
                                                                                            <div>
                                                                                                <p className="text-gray-600 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Balance</p>
                                                                                                <p className="font-semibold text-gray-900 dark:text-white">
                                                                                                    {formatCurrency(copier.copierAccountId.balance)}
                                                                                                </p>
                                                                                            </div>
                                                                                            <div>
                                                                                                <p className="text-gray-600 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Profit</p>
                                                                                                <p className={`font-semibold ${copier.currentProfit >= 0
                                                                                                    ? 'text-green-600 dark:text-green-400'
                                                                                                    : 'text-red-600 dark:text-red-400'
                                                                                                    }`}>
                                                                                                    {formatCurrency(copier.currentProfit)}
                                                                                                </p>
                                                                                            </div>
                                                                                            <div>
                                                                                                <p className="text-gray-600 dark:text-gray-400 text-xs uppercase tracking-wide mb-1">Commission Paid</p>
                                                                                                <p className="font-semibold text-yellow-600 dark:text-yellow-400">
                                                                                                    {formatCurrency(copier.totalCommissionPaid)}
                                                                                                </p>
                                                                                            </div>
                                                                                        </div>
                                                                                    </div>
                                                                                ))}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </td>
                                                        </tr>
                                                    )}
                                                </React.Fragment>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
            {/* Delete Confirmation Dialog */}
            {deleteDialog.isOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-md w-full mx-4">
                        <div className="flex items-center mb-4">
                            <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-full mr-4">
                                <Trash2 className="h-6 w-6 text-red-600 dark:text-red-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Delete Master Account
                            </h3>
                        </div>

                        <div className="mb-6">
                            <p className="text-gray-700 dark:text-gray-300 mb-4">
                                Are you sure you want to delete the master account "{deleteDialog.masterNickname}"? This action will:
                            </p>
                            <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1 mb-4">
                                <li>Remove the copy trading relationship</li>
                                <li>You may lose your Master trading history</li>
                                <li>You will no longer copy trades from this master</li>
                            </ul>
                            <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-3">
                                <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">
                                    ⚠️ Warning: Make sure all trades are closed before proceeding.
                                </p>
                            </div>
                        </div>

                        <div className="flex justify-end space-x-3">
                            <button
                                onClick={cancelDelete}
                                className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDeleteMaster}
                                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
                            >
                                Sure, Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminMaster;