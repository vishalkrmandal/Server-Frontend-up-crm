// FRONTEND\src\pages\client\copy\MasterForm.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import axios from 'axios';
import { useAuth } from '@/hooks/useAuth';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface Account {
    _id: string;
    mt5Account: string;
    balance: number;
    accountType: string;
}

interface MasterFormData {
    nickname: string;
    accountId: string;
    commission: number;
    minimumInvestment: number;
    publicChatLink: string;
    strategyDescription: string;
}

const MasterForm = () => {
    const { masterId } = useParams();
    const navigate = useNavigate();
    const { getToken } = useAuth();
    const isEdit = Boolean(masterId);

    const [formData, setFormData] = useState<MasterFormData>({
        nickname: '',
        accountId: '',
        commission: 0,
        minimumInvestment: 0,
        publicChatLink: '',
        strategyDescription: ''
    });

    const [accounts, setAccounts] = useState<Account[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetchingData, setFetchingData] = useState(isEdit);

    useEffect(() => {
        fetchAccounts();
        if (isEdit) {
            fetchMasterData();
        }
    }, [masterId]);

    const fetchAccounts = async () => {
        try {
            const token = getToken('client');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            // const response = await axios.get(`${API_URL}/api/copy-trade/masters-accounts`, {
            const response = await axios.get(`${API_URL}/api/accounts`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            console.log('Fetched accounts:', response.data);

            if (response.data.success) {
                setAccounts(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching accounts:', error);
        }
    };

    const fetchMasterData = async () => {
        try {
            setFetchingData(true);
            const token = getToken('client');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');
            const response = await axios.get(`${API_URL}/api/copy-trade/masters/${masterId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (response.data.success) {
                const master = response.data.data;
                setFormData({
                    nickname: master.name,
                    accountId: master.login.toString(), // Convert to string to match the select option values
                    commission: master.commission,
                    minimumInvestment: master.min_invest,
                    publicChatLink: master.chat_link,
                    strategyDescription: master.description
                });
            }
        } catch (error) {
            console.error('Error fetching master data:', error);
        } finally {
            setFetchingData(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;

        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({
                ...prev,
                [name]: checked
            }));
        } else if (name === 'commission' || name === 'minimumInvestment') { // Update this line
            setFormData(prev => ({
                ...prev,
                [name]: Number(value)
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleCommissionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = Number(e.target.value);
        setFormData(prev => ({
            ...prev,
            commission: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.nickname || !formData.accountId) {
            alert('Please fill in all required fields');
            return;
        }

        if (formData.commission < 0 || formData.commission > 50) {
            alert('Commission must be between 0% and 50%');
            return;
        }

        if (formData.minimumInvestment <= 0) {
            alert('Minimum investment equal or greater than $0');
            return;
        }

        try {
            setLoading(true);
            const token = getToken('client');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const url = isEdit
                ? `${API_URL}/api/copy-trade/masters/${formData.accountId}`
                : `${API_URL}/api/copy-trade/masters`;

            const method = isEdit ? 'put' : 'post';

            const response = await axios[method](url, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (response.data.success) {
                alert(isEdit ? 'Master updated successfully!' : 'Master created successfully!');
                navigate('/client/copy-trading/master');
            }
        } catch (error: any) {
            console.error('Error saving master:', error);
            alert(error.response?.data?.message || 'Error saving master');
        } finally {
            setLoading(false);
        }
    };

    if (fetchingData) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-background">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 dark:border-blue-400"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background transition-colors duration-200">
            <div className="p-6 max-w-4xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <button
                        onClick={() => navigate('/client/copy-trading/master')}
                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                            {isEdit ? 'Update Master Account' : 'Create Master Account'}
                        </h1>
                        <p className="text-gray-600 dark:text-gray-400 mt-2">
                            {isEdit ? 'Update your master trading account settings' : 'Set up your master trading account to attract copiers'}
                        </p>
                    </div>
                </div>

                {/* Form */}
                <div className="bg-card rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-8">
                    <form onSubmit={handleSubmit} className="space-y-8">
                        {/* Nickname */}
                        <div>
                            <label htmlFor="nickname" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Your Nickname *
                            </label>
                            <input
                                type="text"
                                id="nickname"
                                name="nickname"
                                value={formData.nickname}
                                onChange={handleInputChange}
                                required
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-background text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                placeholder="Enter a unique nickname for your master account"
                                maxLength={50}
                            />
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">This will be displayed to potential copiers</p>
                        </div>

                        {/* Selected Account */}
                        <div>
                            <label htmlFor="accountId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Selected Account *
                            </label>
                            <select
                                id="accountId"
                                name="accountId"
                                value={formData.accountId}
                                onChange={handleInputChange}
                                required
                                disabled={isEdit}
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 dark:disabled:bg-gray-700 bg-background text-gray-900 dark:text-white"
                            >
                                {isEdit ? (
                                    <option value={formData.accountId}>
                                        {formData.accountId}
                                    </option>
                                ) : (
                                    <>
                                        <option value="">Select an account</option>
                                        {accounts.map((account) => (
                                            <option key={account._id} value={account.mt5Account}>
                                                {account.mt5Account} - {account.accountType} (Balance: ${account.balance.toLocaleString()})
                                            </option>
                                        ))}
                                    </>
                                )}
                            </select>
                            {isEdit && (
                                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Account cannot be changed after creation</p>
                            )}
                        </div>

                        {/* Commission */}
                        <div>
                            <label htmlFor="commission" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Set Commission
                            </label>
                            <div className="space-y-4">
                                <div className="bg-gray-50 dark:bg-gray-900/10 p-6 rounded-lg border border-gray-200 dark:border-gray-600">
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                            Set the percentage of your Copiers' profit they will pay you weekly for copying you.
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">0%</span>
                                        <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{formData.commission}%</span>
                                        <span className="text-sm font-medium text-gray-600 dark:text-gray-400">50%</span>
                                    </div>

                                    {/* Custom Range Slider */}
                                    <div className="relative w-full h-3 bg-background rounded-full overflow-hidden">
                                        {/* Filled portion */}
                                        <div
                                            className="absolute top-0 left-0 h-full bg-gradient-to-r from-blue-500 to-blue-600 dark:from-blue-400 dark:to-blue-500 transition-all duration-200 ease-out"
                                            style={{ width: `${(formData.commission / 50) * 100}%` }}
                                        />

                                        {/* Input range */}
                                        <input
                                            type="range"
                                            id="commission"
                                            name="commission"
                                            min="0"
                                            max="50"
                                            value={formData.commission}
                                            onChange={handleCommissionChange}
                                            className="absolute top-0 left-0 w-full h-full appearance-none bg-transparent cursor-pointer slider-thumb"
                                        />
                                    </div>

                                    {/* <div className="flex items-center mt-4 space-x-2">
                                        <input
                                            type="checkbox"
                                            id="freeTrialEnabled"
                                            name="freeTrialEnabled"
                                            checked={formData.freeTrialEnabled}
                                            onChange={handleInputChange}
                                            className="h-4 w-4 text-blue-600 dark:text-blue-400 focus:ring-blue-500 border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700"
                                        />
                                        <label htmlFor="freeTrialEnabled" className="text-sm text-gray-700 dark:text-gray-300 flex items-center gap-2">
                                            <Gift size={16} className="text-green-500 dark:text-green-400" />
                                            Enable a free 7-day trial for new Copiers
                                        </label>
                                    </div> */}
                                </div>
                            </div>
                        </div>

                        {/* Minimum Investment */}
                        <div>
                            <label htmlFor="minimumInvestment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Minimum Investment Amount
                            </label>
                            <div className="relative">
                                <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400">$</span>
                                <input
                                    type="number"
                                    id="minimumInvestment"
                                    name="minimumInvestment"
                                    value={formData.minimumInvestment}
                                    onChange={handleInputChange}
                                    min="0"
                                    step="1"
                                    className="w-full pl-8 pr-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-background text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"

                                />
                            </div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Set the minimum amount copiers need to invest to follow your strategy
                            </p>
                        </div>

                        {/* Public Chat Link */}
                        <div>
                            <label htmlFor="publicChatLink" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Link to Your Public Chat
                            </label>
                            <input
                                type="url"
                                id="publicChatLink"
                                name="publicChatLink"
                                value={formData.publicChatLink}
                                onChange={handleInputChange}
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-background text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                placeholder="https://t.me/your-channel or https://discord.gg/your-server"
                            />
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Optional: Share a link where copiers can communicate with you</p>
                        </div>

                        {/* Strategy Description */}
                        <div>
                            <label htmlFor="strategyDescription" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                Strategy Description
                            </label>
                            <textarea
                                id="strategyDescription"
                                name="strategyDescription"
                                value={formData.strategyDescription}
                                onChange={handleInputChange}
                                rows={6}
                                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-background text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                                placeholder="Describe your trading strategy, risk management approach, and what copiers can expect..."
                                maxLength={1000}
                            />
                            <div className="flex justify-between items-center mt-1">
                                <p className="text-sm text-gray-500 dark:text-gray-400">Describe your trading approach to attract copiers</p>
                                <span className="text-sm text-gray-400 dark:text-gray-500">
                                    {formData.strategyDescription.length}/1000
                                </span>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex justify-end space-x-4 pt-6">
                            <button
                                type="button"
                                onClick={() => navigate('/client/copy-trading/master')}
                                className="px-6 py-3 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600 disabled:bg-blue-400 dark:disabled:bg-blue-400 text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
                            >
                                {loading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        {isEdit ? 'Updating...' : 'Creating...'}
                                    </>
                                ) : (
                                    <>
                                        <Save size={20} />
                                        {isEdit ? 'Update Master' : 'Create Master'}
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Custom slider styles */}
                <style>{`
                    .slider-thumb::-webkit-slider-thumb {
                        appearance: none;
                        height: 20px;
                        width: 20px;
                        border-radius: 50%;
                        background: #ffffff;
                        cursor: pointer;
                        border: 3px solid #2563eb;
                        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
                        transition: all 0.2s ease;
                    }

                    .slider-thumb::-webkit-slider-thumb:hover {
                        transform: scale(1.1);
                        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
                    }

                    .slider-thumb::-webkit-slider-thumb:active {
                        transform: scale(1.05);
                    }

                    .slider-thumb::-moz-range-thumb {
                        height: 20px;
                        width: 20px;
                        border-radius: 50%;
                        background: #ffffff;
                        cursor: pointer;
                        border: 3px solid #2563eb;
                        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
                        transition: all 0.2s ease;
                    }

                    .slider-thumb::-moz-range-thumb:hover {
                        transform: scale(1.1);
                        box-shadow: 0 3px 8px rgba(0, 0, 0, 0.2);
                    }

                    /* Dark mode slider thumb */
                    @media (prefers-color-scheme: dark) {
                        .slider-thumb::-webkit-slider-thumb {
                            border-color: #3b82f6;
                        }
                        
                        .slider-thumb::-moz-range-thumb {
                            border-color: #3b82f6;
                        }
                    }

                    /* Hide default track styling */
                    .slider-thumb::-webkit-slider-track {
                        background: transparent;
                    }
                    
                    .slider-thumb::-moz-range-track {
                        background: transparent;
                    }
                `}</style>
            </div>
        </div>
    );
};

export default MasterForm;