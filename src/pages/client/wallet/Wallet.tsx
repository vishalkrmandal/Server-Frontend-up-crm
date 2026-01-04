// Frontend\src\pages\client\wallet\Wallet.tsx

import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
    Wallet as WalletIcon,
    TrendingUp,
    Bot,
    DollarSign,
    RefreshCw,
    Building2,
    AlertCircle,
    CheckCircle,
    Clock,
    XCircle,
    User,
    History,
    Send,
    Info,
    Gift
} from "lucide-react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface WalletData {
    _id: string;
    userId: string;
    depositIncentiveBalance: number;
    tradeProfitIncentiveBalance: number;
    botxIncentiveBalance: number;
    totalBalance: number;
}

interface ProfileDetails {
    user: {
        firstname: string;
        lastname: string;
        email: string;
    };
    bankDetails: {
        bankName?: string;
        accountHolderName?: string;
        accountNumber?: string;
        ifscSwiftCode?: string;
    };
    walletDetails: {
        tetherWalletAddress?: string;
        ethWalletAddress?: string;
        trxWalletAddress?: string;
    };
    profileIncomplete?: boolean;
}

interface WithdrawalRecord {
    _id: string;
    walletType: string;
    amount: number;
    withdrawalMethod: string;
    status: string;
    createdAt: string;
    processedAt?: string;
    rejectedReason?: string;
    transactionId?: string;
}

interface DepositIncentiveRecord {
    _id: string;
    depositorUserId: {
        firstname: string;
        lastname: string;
        email: string;
    };
    depositAmount: number;
    incentiveAmount: number;
    incentivePercentage: number;
    status: string;
    createdAt: string;
    processedAt?: string;
}

interface BotxIncentiveRecord {
    _id: string;
    copierUserId: {
        firstname: string;
        lastname: string;
        email: string;
    };
    copierAccountId: {
        mt5Account: string;
    };
    botxRequestId: {
        algorithmName: string;
    };
    incentiveAmount: number;
    status: string;
    createdAt: string;
    processedAt?: string;
}

interface TradeProfitIncentiveRecord {
    _id: string;
    traderUserId: {
        firstname: string;
        lastname: string;
        email: string;
    };
    traderMT5Account: string;
    level: number;
    profitAmount: number;
    incentivePercentage: number;
    incentiveAmount: number;
    symbol: string;
    status: string;
    createdAt: string;
}


const Wallet = () => {
    const [wallet, setWallet] = useState<WalletData | null>(null);
    const [profile, setProfile] = useState<ProfileDetails | null>(null);
    const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>([]);
    const [depositIncentives, setDepositIncentives] = useState<DepositIncentiveRecord[]>([]);
    const [botxIncentives, setBotxIncentives] = useState<BotxIncentiveRecord[]>([]);
    const [tradeProfitIncentives, setTradeProfitIncentives] = useState<TradeProfitIncentiveRecord[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [profileWarning, setProfileWarning] = useState<string | null>(null);

    // Form state
    const [walletType, setWalletType] = useState('');
    const [amount, setAmount] = useState('');
    const [withdrawalMethod, setWithdrawalMethod] = useState('');
    const [bankDetails, setBankDetails] = useState({
        bankName: '',
        accountHolderName: '',
        accountNumber: '',
        ifscSwiftCode: ''
    });
    const [walletDetails, setWalletDetails] = useState({
        walletType: '',
        walletAddress: ''
    });



    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

    useEffect(() => {
        fetchAllData();
    }, []);

    // Auto-fill bank details when profile is loaded and bank method is selected
    useEffect(() => {
        if (profile && withdrawalMethod === 'bank') {
            setBankDetails({
                bankName: profile.bankDetails.bankName || '',
                accountHolderName: profile.bankDetails.accountHolderName || '',
                accountNumber: profile.bankDetails.accountNumber || '',
                ifscSwiftCode: profile.bankDetails.ifscSwiftCode || ''
            });
        }
    }, [profile, withdrawalMethod]);

    const fetchAllData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('clientToken');
            const headers = {
                Authorization: `Bearer ${token}`,
                'x-session-id': sessionId || '',
                'x-session-token': sessionToken || ''
            };

            const [walletRes, profileRes, withdrawalsRes, depositIncentivesRes, botxIncentivesRes, tradeProfitIncentivesRes] = await Promise.all([
                axios.get(`${API_BASE_URL}/api/wallet/balance`, { headers }),
                axios.get(`${API_BASE_URL}/api/wallet/profile-details`, { headers }),
                axios.get(`${API_BASE_URL}/api/wallet/withdrawals`, { headers }),
                axios.get(`${API_BASE_URL}/api/wallet/deposit-incentives`, { headers }),
                axios.get(`${API_BASE_URL}/api/wallet/botx-incentives`, { headers }),
                axios.get(`${API_BASE_URL}/api/wallet/trade-profit-incentives`, { headers })
            ]);

            if (walletRes.data.success) {
                setWallet(walletRes.data.wallet);
            }

            if (profileRes.data.success) {
                setProfile(profileRes.data.profile);
                if (profileRes.data.warning) {
                    setProfileWarning(profileRes.data.warning);
                }
            }

            if (withdrawalsRes.data.success) {
                setWithdrawals(withdrawalsRes.data.withdrawals);
            }

            if (depositIncentivesRes.data.success) {
                setDepositIncentives(depositIncentivesRes.data.incentives);
            }

            // Add this
            if (botxIncentivesRes.data.success) {
                setBotxIncentives(botxIncentivesRes.data.incentives);
            }

            // Add this after other success checks
            if (tradeProfitIncentivesRes.data.success) {
                setTradeProfitIncentives(tradeProfitIncentivesRes.data.incentives);
            }

        } catch (error) {
            console.error('Error fetching wallet data:', error);
            toast.error('Failed to load wallet data');
        } finally {
            setLoading(false);
        }
    };

    const getAvailableBalance = () => {
        if (!wallet || !walletType) return 0;

        switch (walletType) {
            case 'depositIncentive':
                return wallet.depositIncentiveBalance;
            case 'tradeProfitIncentive':
                return wallet.tradeProfitIncentiveBalance;
            case 'botxIncentive':
                return wallet.botxIncentiveBalance;
            default:
                return 0;
        }
    };

    const handleWalletTypeChange = (walletType: string) => {
        setWalletDetails({
            walletType,
            walletAddress: getWalletAddress(walletType)
        });
    };

    const getWalletAddress = (walletType: string) => {
        if (!profile) return '';

        switch (walletType) {
            case 'tether':
                return profile.walletDetails.tetherWalletAddress || '';
            case 'eth':
                return profile.walletDetails.ethWalletAddress || '';
            case 'trx':
                return profile.walletDetails.trxWalletAddress || '';
            default:
                return '';
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!walletType || !amount || !withdrawalMethod) {
            toast.error('Please fill all required fields');
            return;
        }

        const numAmount = parseFloat(amount);
        if (numAmount <= 0 || numAmount > getAvailableBalance()) {
            toast.error('Invalid amount');
            return;
        }

        try {
            setSubmitting(true);
            const token = localStorage.getItem('clientToken');

            const requestData = {
                walletType,
                amount: numAmount,
                withdrawalMethod,
                ...(withdrawalMethod === 'bank' ? { bankDetails } : { walletDetails })
            };

            const response = await axios.post(
                `${API_BASE_URL}/api/wallet/withdraw`,
                requestData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'x-session-id': sessionId || '',
                        'x-session-token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                toast.success('Withdrawal request submitted successfully');
                setWalletType('');
                setAmount('');
                setWithdrawalMethod('');
                setBankDetails({
                    bankName: '',
                    accountHolderName: '',
                    accountNumber: '',
                    ifscSwiftCode: ''
                });
                setWalletDetails({
                    walletType: '',
                    walletAddress: ''
                });
                fetchAllData();
            }
        } catch (error: any) {
            console.error('Error submitting withdrawal:', error);
            toast.error(error.response?.data?.message || 'Failed to submit withdrawal request');
        } finally {
            setSubmitting(false);
        }
    };

    const getWalletTypeLabel = (type: string) => {
        switch (type) {
            case 'depositIncentive':
                return 'Deposit Incentive';
            case 'tradeProfitIncentive':
                return 'Trade Profit';
            case 'botxIncentive':
                return 'BOTX';
            default:
                return type;
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
                return <Clock className="h-3 w-3" />;
            case 'approved':
                return <CheckCircle className="h-3 w-3" />;
            case 'rejected':
                return <XCircle className="h-3 w-3" />;
            default:
                return null;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending':
                return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/20 dark:text-amber-400 dark:border-amber-800';
            case 'approved':
                return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-400 dark:border-emerald-800';
            case 'rejected':
                return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/20 dark:text-rose-400 dark:border-rose-800';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="flex justify-between items-center">
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-9 w-24" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-24 w-full" />
                    ))}
                </div>
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    return (
        <div className="space-y-6 pb-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-2">
                        <WalletIcon className="h-6 w-6" />
                        Wallet
                    </h1>
                    <p className="text-xs text-muted-foreground mt-1">
                        Manage your incentive balances and withdrawals
                    </p>
                </div>
                <Button
                    onClick={fetchAllData}
                    variant="outline"
                    size="sm"
                    className="gap-2"
                >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline text-xs">Refresh</span>
                </Button>
            </div>

            {/* Wallet Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Total Balance Card */}
                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-2 bg-muted rounded-lg">
                                <DollarSign className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger>
                                        <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                    </TooltipTrigger>
                                    <TooltipContent>
                                        <p className="text-xs">Combined balance</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">Total Balance</p>
                        <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                            ${wallet?.totalBalance.toFixed(2)}
                        </p>
                    </CardContent>
                </Card>

                {/* Deposit Incentive Card */}
                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-2 bg-muted rounded-lg">
                                <Gift className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger>
                                        <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                    </TooltipTrigger>
                                    <TooltipContent className="max-w-xs">
                                        <p className="text-xs">5% incentive when referrals deposit $1000+</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">Deposit Incentive</p>
                        <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                            ${wallet?.depositIncentiveBalance.toFixed(2)}
                        </p>
                    </CardContent>
                </Card>

                {/* Trade Profit Card */}
                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-2 bg-muted rounded-lg">
                                <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger>
                                        <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                    </TooltipTrigger>
                                    <TooltipContent className="max-w-xs">
                                        <p className="text-xs">Coming soon - Earn from referral profits</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">Trade Profit</p>
                        <p className="text-xl font-bold text-purple-600 dark:text-purple-400">
                            ${wallet?.tradeProfitIncentiveBalance.toFixed(2)}
                        </p>
                    </CardContent>
                </Card>

                {/* BOTX Card */}
                <Card className="hover:shadow-md transition-shadow">
                    <CardContent className="p-4">
                        <div className="flex items-center justify-between mb-3">
                            <div className="p-2 bg-muted rounded-lg">
                                <Bot className="h-4 w-4 text-muted-foreground" />
                            </div>
                            <TooltipProvider>
                                <Tooltip>
                                    <TooltipTrigger>
                                        <Info className="h-3.5 w-3.5 text-muted-foreground" />
                                    </TooltipTrigger>
                                    <TooltipContent className="max-w-xs">
                                        <p className="text-xs">Coming soon - Earn from BOTX subscriptions</p>
                                    </TooltipContent>
                                </Tooltip>
                            </TooltipProvider>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">BOTX Incentive</p>
                        <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                            ${wallet?.botxIncentiveBalance.toFixed(2)}
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Profile Warning */}
            {profileWarning && (
                <Card className="border-l-4 border-l-orange-500">
                    <CardContent className="pt-4 pb-4">
                        <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
                            <AlertCircle className="h-4 w-4 flex-shrink-0" />
                            <p className="text-xs font-medium">{profileWarning}</p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Withdrawal Section */}
            <Card>
                <div className="px-6 py-4 border-b">
                    <div className="flex items-center gap-2">
                        <Send className="h-4 w-4" />
                        <div>
                            <h2 className="text-base font-semibold">Withdraw Funds</h2>
                            <p className="text-xs text-muted-foreground">Request withdrawal from your incentive wallets</p>
                        </div>
                    </div>
                </div>

                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                            {/* Select Wallet */}
                            <div className="space-y-2">
                                <Label className="text-xs font-medium">Select Wallet</Label>
                                <Select value={walletType} onValueChange={setWalletType}>
                                    <SelectTrigger className="h-9 text-xs">
                                        <SelectValue placeholder="Choose wallet to withdraw from" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="depositIncentive" className="text-xs">
                                            <div className="flex items-center gap-2">
                                                <Gift className="h-3.5 w-3.5 text-emerald-600" />
                                                Deposit Incentive (${wallet?.depositIncentiveBalance.toFixed(2)})
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="tradeProfitIncentive" className="text-xs">
                                            <div className="flex items-center gap-2">
                                                <TrendingUp className="h-3.5 w-3.5 text-purple-600" />
                                                Trade Profit (${wallet?.tradeProfitIncentiveBalance.toFixed(2)})
                                            </div>
                                        </SelectItem>
                                        <SelectItem value="botxIncentive" className="text-xs">
                                            <div className="flex items-center gap-2">
                                                <Bot className="h-3.5 w-3.5 text-orange-600" />
                                                BOTX (${wallet?.botxIncentiveBalance.toFixed(2)})
                                            </div>
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {/* Amount */}
                            {walletType && (
                                <div className="space-y-2">
                                    <Label htmlFor="amount" className="text-xs font-medium">
                                        Withdrawal Amount
                                    </Label>
                                    <div className="relative">
                                        <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                                        <Input
                                            id="amount"
                                            type="number"
                                            step="0.01"
                                            min="0"
                                            max={getAvailableBalance()}
                                            value={amount}
                                            onChange={(e) => setAmount(e.target.value)}
                                            placeholder="0.00"
                                            className="h-9 text-xs pl-9"
                                            required
                                        />
                                    </div>
                                    <p className="text-xs text-muted-foreground">
                                        Available: <span className="font-semibold text-emerald-600">${getAvailableBalance().toFixed(2)}</span>
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Withdrawal Method */}
                        {amount && parseFloat(amount) > 0 && (
                            <div className="space-y-3">
                                <Label className="text-xs font-medium">Withdrawal Method</Label>
                                <RadioGroup value={withdrawalMethod} onValueChange={setWithdrawalMethod} className="grid grid-cols-2 gap-3">
                                    <div>
                                        <RadioGroupItem value="bank" id="bank" className="peer sr-only" />
                                        <Label
                                            htmlFor="bank"
                                            className="flex items-center gap-3 rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer transition-all text-xs"
                                        >
                                            <Building2 className="h-4 w-4" />
                                            <div>
                                                <p className="text-xs font-medium">Bank Transfer</p>
                                                <p className="text-xs text-muted-foreground">Direct to bank</p>
                                            </div>
                                        </Label>
                                    </div>
                                    <div>
                                        <RadioGroupItem value="wallet" id="wallet" className="peer sr-only" />
                                        <Label
                                            htmlFor="wallet"
                                            className="flex items-center gap-3 rounded-lg border-2 border-muted bg-popover p-3 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary cursor-pointer transition-all text-xs"
                                        >
                                            <WalletIcon className="h-4 w-4" />
                                            <div>
                                                <p className="text-xs font-medium">Crypto Wallet</p>
                                                <p className="text-xs text-muted-foreground">USDT, ETH, TRX</p>
                                            </div>
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        )}

                        {/* Bank Details */}
                        {withdrawalMethod === 'bank' && (
                            <div className="space-y-4 p-4 bg-muted/30 rounded-lg border">
                                <div className="flex items-center gap-2">
                                    <Building2 className="h-4 w-4" />
                                    <h4 className="text-xs font-semibold">Bank Account Details</h4>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="bankName" className="text-xs">Bank Name</Label>
                                        <Input
                                            id="bankName"
                                            value={bankDetails.bankName}
                                            onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                                            className="h-9 text-xs"
                                            placeholder="Enter bank name"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="accountHolderName" className="text-xs">Account Holder</Label>
                                        <Input
                                            id="accountHolderName"
                                            value={bankDetails.accountHolderName}
                                            onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                                            className="h-9 text-xs"
                                            placeholder="Enter name"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="accountNumber" className="text-xs">Account Number</Label>
                                        <Input
                                            id="accountNumber"
                                            value={bankDetails.accountNumber}
                                            onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                                            className="h-9 text-xs font-mono"
                                            placeholder="Enter number"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="ifscSwiftCode" className="text-xs">IFSC/SWIFT Code</Label>
                                        <Input
                                            id="ifscSwiftCode"
                                            value={bankDetails.ifscSwiftCode}
                                            onChange={(e) => setBankDetails({ ...bankDetails, ifscSwiftCode: e.target.value })}
                                            className="h-9 text-xs font-mono"
                                            placeholder="Enter code"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Wallet Details */}
                        {withdrawalMethod === 'wallet' && (
                            <div className="space-y-4 p-4 bg-muted/30 rounded-lg border">
                                <div className="flex items-center gap-2">
                                    <WalletIcon className="h-4 w-4" />
                                    <h4 className="text-xs font-semibold">Cryptocurrency Wallet</h4>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="walletTypeSelect" className="text-xs">Wallet Type</Label>
                                        <Select
                                            value={walletDetails.walletType}
                                            onValueChange={handleWalletTypeChange}
                                        >
                                            <SelectTrigger className="h-9 text-xs">
                                                <SelectValue placeholder="Select crypto" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="tether" className="text-xs">Tether (USDT)</SelectItem>
                                                <SelectItem value="eth" className="text-xs">Ethereum (ETH)</SelectItem>
                                                <SelectItem value="trx" className="text-xs">Tron (TRX)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="walletAddress" className="text-xs">Wallet Address</Label>
                                        <Input
                                            id="walletAddress"
                                            value={walletDetails.walletAddress}
                                            onChange={(e) => setWalletDetails({ ...walletDetails, walletAddress: e.target.value })}
                                            placeholder="Enter address"
                                            className="h-9 text-xs font-mono"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Info Alert */}
                        {walletType && (
                            <div className="flex items-start gap-3 p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg border border-amber-200 dark:border-amber-900">
                                <AlertCircle className="h-4 w-4 text-amber-600 dark:text-amber-500 flex-shrink-0 mt-0.5" />
                                <p className="text-xs text-amber-700 dark:text-amber-300">
                                    Withdrawal requests require admin approval. Only one pending withdrawal per wallet is allowed.
                                </p>
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={
                                submitting ||
                                !walletType ||
                                !amount ||
                                !withdrawalMethod ||
                                parseFloat(amount) <= 0 ||
                                parseFloat(amount) > getAvailableBalance() ||
                                profile?.profileIncomplete
                            }
                            className="w-full h-9 text-xs"
                        >
                            {submitting ? (
                                <>
                                    <RefreshCw className="h-3.5 w-3.5 mr-2 animate-spin" />
                                    Processing...
                                </>
                            ) : profile?.profileIncomplete ? (
                                'Please complete your profile first'
                            ) : (
                                <>
                                    <Send className="h-3.5 w-3.5 mr-2" />
                                    Submit Withdrawal Request
                                </>
                            )}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Transaction History Section */}
            <Card>
                <div className="px-6 py-4 border-b">
                    <div className="flex items-center gap-2">
                        <History className="h-4 w-4" />
                        <div>
                            <h2 className="text-base font-semibold">Transaction History</h2>
                            <p className="text-xs text-muted-foreground">View all your wallet transactions</p>
                        </div>
                    </div>
                </div>

                <CardContent className="p-6">
                    <Tabs defaultValue="withdrawals" className="w-full">
                        <TabsList className="grid w-full grid-cols-4 h-9 p-1">
                            <TabsTrigger value="withdrawals" className="text-xs">
                                Withdrawals
                            </TabsTrigger>
                            <TabsTrigger value="deposit-incentives" className="text-xs">
                                Deposit Incentives
                            </TabsTrigger>
                            <TabsTrigger value="botx-incentives" className="text-xs">
                                BOTX Incentives
                            </TabsTrigger>
                            <TabsTrigger value="trade-incentives" className="text-xs">
                                Trade Incentives
                            </TabsTrigger>
                        </TabsList>

                        {/* Withdrawals Tab */}
                        <TabsContent value="withdrawals" className="mt-4">
                            <div className="rounded-lg border overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                                            <TableHead className="text-xs h-9">Date</TableHead>
                                            <TableHead className="text-xs h-9">Wallet</TableHead>
                                            <TableHead className="text-xs h-9">Amount</TableHead>
                                            <TableHead className="text-xs h-9">Method</TableHead>
                                            <TableHead className="text-xs h-9">Status</TableHead>
                                            <TableHead className="text-xs h-9">TX ID</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {withdrawals.length > 0 ? (
                                            withdrawals.map((withdrawal) => (
                                                <TableRow key={withdrawal._id}>
                                                    <TableCell className="text-xs py-2.5">
                                                        {formatDate(withdrawal.createdAt)}
                                                    </TableCell>
                                                    <TableCell className="py-2.5">
                                                        <Badge variant="outline" className="text-xs">
                                                            {getWalletTypeLabel(withdrawal.walletType)}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="font-mono font-semibold text-xs py-2.5">
                                                        ${withdrawal.amount.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="capitalize text-xs py-2.5">
                                                        {withdrawal.withdrawalMethod}
                                                    </TableCell>
                                                    <TableCell className="py-2.5">
                                                        <Badge
                                                            variant="outline"
                                                            className={`capitalize text-xs ${getStatusColor(withdrawal.status)}`}
                                                        >
                                                            {getStatusIcon(withdrawal.status)}
                                                            <span className="ml-1">{withdrawal.status}</span>
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="font-mono text-xs py-2.5 text-muted-foreground">
                                                        {withdrawal.transactionId || '-'}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-8">
                                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                        <History className="h-8 w-8 opacity-50" />
                                                        <div className="text-xs font-medium">No withdrawals yet</div>
                                                        <div className="text-xs">Your history will appear here</div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </TabsContent>

                        {/* Deposit Incentives Tab */}
                        <TabsContent value="deposit-incentives" className="mt-4">
                            <div className="rounded-lg border overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                                            <TableHead className="text-xs h-9">Date</TableHead>
                                            <TableHead className="text-xs h-9">Referral</TableHead>
                                            <TableHead className="text-xs h-9">Deposit</TableHead>
                                            <TableHead className="text-xs h-9">Incentive</TableHead>
                                            <TableHead className="text-xs h-9">Rate</TableHead>
                                            <TableHead className="text-xs h-9">Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {depositIncentives.length > 0 ? (
                                            depositIncentives.map((incentive) => (
                                                <TableRow key={incentive._id}>
                                                    <TableCell className="text-xs py-2.5">
                                                        {formatDate(incentive.createdAt)}
                                                    </TableCell>
                                                    <TableCell className="py-2.5">
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                                                            <div>
                                                                <div className="text-xs font-medium">
                                                                    {incentive.depositorUserId.firstname} {incentive.depositorUserId.lastname}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    {incentive.depositorUserId.email}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-mono text-xs py-2.5">
                                                        ${incentive.depositAmount.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="font-mono font-bold text-emerald-600 dark:text-emerald-400 text-xs py-2.5">
                                                        +${incentive.incentiveAmount.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5">
                                                        <Badge variant="outline" className="text-xs">
                                                            {incentive.incentivePercentage}%
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="py-2.5">
                                                        <Badge
                                                            variant="outline"
                                                            className={`capitalize text-xs ${getStatusColor(incentive.status)}`}
                                                        >
                                                            {getStatusIcon(incentive.status)}
                                                            <span className="ml-1">{incentive.status}</span>
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-8">
                                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                        <Gift className="h-8 w-8 text-emerald-600 opacity-50" />
                                                        <div className="text-xs font-medium">No incentives yet</div>
                                                        <div className="text-xs">Earn 5% when referrals deposit $1000+</div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </TabsContent>

                        {/* BOTX Incentives Tab */}
                        <TabsContent value="botx-incentives" className="mt-4">
                            <div className="rounded-lg border overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                                            <TableHead className="text-xs h-9">Date</TableHead>
                                            <TableHead className="text-xs h-9">Copier</TableHead>
                                            <TableHead className="text-xs h-9">MT5 Account</TableHead>
                                            <TableHead className="text-xs h-9">Algorithm</TableHead>
                                            <TableHead className="text-xs h-9">Incentive</TableHead>
                                            <TableHead className="text-xs h-9">Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {botxIncentives.length > 0 ? (
                                            botxIncentives.map((incentive) => (
                                                <TableRow key={incentive._id}>
                                                    <TableCell className="text-xs py-2.5">
                                                        {formatDate(incentive.createdAt)}
                                                    </TableCell>
                                                    <TableCell className="py-2.5">
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                                                            <div>
                                                                <div className="text-xs font-medium">
                                                                    {incentive.copierUserId.firstname} {incentive.copierUserId.lastname}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    {incentive.copierUserId.email}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-mono text-xs py-2.5">
                                                        {incentive.copierAccountId.mt5Account}
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5">
                                                        <Badge variant="outline" className="text-xs">
                                                            {incentive.botxRequestId.algorithmName}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="font-mono font-bold text-orange-600 dark:text-orange-400 text-xs py-2.5">
                                                        +${incentive.incentiveAmount.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="py-2.5">
                                                        <Badge
                                                            variant="outline"
                                                            className={`capitalize text-xs ${getStatusColor(incentive.status)}`}
                                                        >
                                                            {getStatusIcon(incentive.status)}
                                                            <span className="ml-1">{incentive.status}</span>
                                                        </Badge>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-8">
                                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                        <Bot className="h-8 w-8 text-orange-600 opacity-50" />
                                                        <div className="text-xs font-medium">No BOTX incentives yet</div>
                                                        <div className="text-xs">Earn $30 when copiers activate BOTX</div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </TabsContent>

                        {/* Trade Incentives Tab */}
                        <TabsContent value="trade-incentives" className="mt-4">
                            <div className="rounded-lg border overflow-hidden">
                                <Table>
                                    <TableHeader>
                                        <TableRow className="bg-muted/50 hover:bg-muted/50">
                                            <TableHead className="text-xs h-9">Date</TableHead>
                                            <TableHead className="text-xs h-9">Trader</TableHead>
                                            <TableHead className="text-xs h-9">MT5 Account</TableHead>
                                            <TableHead className="text-xs h-9">Symbol</TableHead>
                                            <TableHead className="text-xs h-9">Profit</TableHead>
                                            <TableHead className="text-xs h-9">Level</TableHead>
                                            <TableHead className="text-xs h-9">Rate</TableHead>
                                            <TableHead className="text-xs h-9">Incentive</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {tradeProfitIncentives.length > 0 ? (
                                            tradeProfitIncentives.map((incentive) => (
                                                <TableRow key={incentive._id}>
                                                    <TableCell className="text-xs py-2.5">
                                                        {formatDate(incentive.createdAt)}
                                                    </TableCell>
                                                    <TableCell className="py-2.5">
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-3.5 w-3.5 text-muted-foreground" />
                                                            <div>
                                                                <div className="text-xs font-medium">
                                                                    {incentive.traderUserId.firstname} {incentive.traderUserId.lastname}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    {incentive.traderUserId.email}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-mono text-xs py-2.5">
                                                        {incentive.traderMT5Account}
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5">
                                                        <Badge variant="outline" className="text-xs">
                                                            {incentive.symbol}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="font-mono text-emerald-600 dark:text-emerald-400 text-xs py-2.5">
                                                        ${incentive.profitAmount.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5">
                                                        <Badge variant="outline" className="text-xs">
                                                            L{incentive.level}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="text-xs py-2.5">
                                                        {incentive.incentivePercentage}%
                                                    </TableCell>
                                                    <TableCell className="font-mono font-bold text-purple-600 dark:text-purple-400 text-xs py-2.5">
                                                        +${incentive.incentiveAmount.toFixed(2)}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={8} className="text-center py-8">
                                                    <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                        <TrendingUp className="h-8 w-8 text-purple-600 opacity-50" />
                                                        <div className="text-xs font-medium">No trade profit incentives yet</div>
                                                        <div className="text-xs">Earn when downline traders make profitable trades</div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </TabsContent>
                    </Tabs>
                </CardContent>
            </Card>
        </div>
    );
};

export default Wallet;