import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
    Wallet,
    Building2,
    CreditCard,
    AlertCircle,
    DollarSign
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface WalletData {
    depositIncentiveBalance: number;
    tradeProfitIncentiveBalance: number;
    botxIncentiveBalance: number;
}

const WalletWithdraw = () => {
    const [wallet, setWallet] = useState<WalletData | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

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
        fetchWalletBalance();
    }, []);

    const fetchWalletBalance = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('clientToken');

            const response = await axios.get(`${API_BASE_URL}/api/wallet/balance`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (response.data.success) {
                setWallet(response.data.wallet);
            }
        } catch (error) {
            console.error('Error fetching wallet balance:', error);
            toast.error('Failed to load wallet balance');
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
                // Reset form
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
                fetchWalletBalance();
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
                return 'Deposit Incentive Wallet';
            case 'tradeProfitIncentive':
                return 'Trade Profit Incentive Wallet';
            case 'botxIncentive':
                return 'BOTX Incentive Wallet';
            default:
                return '';
        }
    };

    if (loading) {
        return <Skeleton className="h-96 w-full" />;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold flex items-center gap-2">
                    <DollarSign className="h-8 w-8" />
                    Withdraw Funds
                </h2>
                <p className="text-muted-foreground">
                    Withdraw your incentive earnings
                </p>
            </div>

            {/* Available Balances */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="border-l-4 border-l-green-500">
                    <CardContent className="pt-6">
                        <div className="text-sm text-muted-foreground">Deposit Incentive</div>
                        <div className="text-2xl font-bold text-green-600">
                            ${wallet?.depositIncentiveBalance.toFixed(2)}
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-purple-500">
                    <CardContent className="pt-6">
                        <div className="text-sm text-muted-foreground">Trade Profit Incentive</div>
                        <div className="text-2xl font-bold text-purple-600">
                            ${wallet?.tradeProfitIncentiveBalance.toFixed(2)}
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-orange-500">
                    <CardContent className="pt-6">
                        <div className="text-sm text-muted-foreground">BOTX Incentive</div>
                        <div className="text-2xl font-bold text-orange-600">
                            ${wallet?.botxIncentiveBalance.toFixed(2)}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Withdrawal Form */}
            <Card>
                <CardHeader>
                    <CardTitle>Withdrawal Request</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Select Wallet Type */}
                        <div className="space-y-2">
                            <Label>Select Wallet</Label>
                            <Select value={walletType} onValueChange={setWalletType}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose wallet to withdraw from" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="depositIncentive">
                                        Deposit Incentive (${wallet?.depositIncentiveBalance.toFixed(2)})
                                    </SelectItem>
                                    <SelectItem value="tradeProfitIncentive">
                                        Trade Profit Incentive (${wallet?.tradeProfitIncentiveBalance.toFixed(2)})
                                    </SelectItem>
                                    <SelectItem value="botxIncentive">
                                        BOTX Incentive (${wallet?.botxIncentiveBalance.toFixed(2)})
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {/* Amount */}
                        {walletType && (
                            <div className="space-y-2">
                                <Label htmlFor="amount">Withdrawal Amount ($)</Label>
                                <Input
                                    id="amount"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    max={getAvailableBalance()}
                                    value={amount}
                                    onChange={(e) => setAmount(e.target.value)}
                                    placeholder="Enter amount"
                                    required
                                />
                                <p className="text-sm text-muted-foreground">
                                    Available: ${getAvailableBalance().toFixed(2)}
                                </p>
                            </div>
                        )}

                        {/* Withdrawal Method */}
                        {amount && parseFloat(amount) > 0 && (
                            <div className="space-y-3">
                                <Label>Withdrawal Method</Label>
                                <RadioGroup value={withdrawalMethod} onValueChange={setWithdrawalMethod}>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="bank" id="bank" />
                                        <Label htmlFor="bank" className="flex items-center gap-2 cursor-pointer">
                                            <Building2 className="h-4 w-4" />
                                            Bank Transfer
                                        </Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="wallet" id="wallet" />
                                        <Label htmlFor="wallet" className="flex items-center gap-2 cursor-pointer">
                                            <Wallet className="h-4 w-4" />
                                            Cryptocurrency Wallet
                                        </Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        )}

                        {/* Bank Details */}
                        {withdrawalMethod === 'bank' && (
                            <div className="space-y-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                <h4 className="font-medium flex items-center gap-2">
                                    <CreditCard className="h-4 w-4" />
                                    Bank Details
                                </h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <Label htmlFor="bankName">Bank Name</Label>
                                        <Input
                                            id="bankName"
                                            value={bankDetails.bankName}
                                            onChange={(e) => setBankDetails({ ...bankDetails, bankName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="accountHolderName">Account Holder Name</Label>
                                        <Input
                                            id="accountHolderName"
                                            value={bankDetails.accountHolderName}
                                            onChange={(e) => setBankDetails({ ...bankDetails, accountHolderName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="accountNumber">Account Number</Label>
                                        <Input
                                            id="accountNumber"
                                            value={bankDetails.accountNumber}
                                            onChange={(e) => setBankDetails({ ...bankDetails, accountNumber: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="ifscSwiftCode">IFSC/SWIFT Code</Label>
                                        <Input
                                            id="ifscSwiftCode"
                                            value={bankDetails.ifscSwiftCode}
                                            onChange={(e) => setBankDetails({ ...bankDetails, ifscSwiftCode: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Wallet Details */}
                        {withdrawalMethod === 'wallet' && (
                            <div className="space-y-4 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                <h4 className="font-medium flex items-center gap-2">
                                    <Wallet className="h-4 w-4" />
                                    Wallet Details
                                </h4>
                                <div className="space-y-4">
                                    <div>
                                        <Label htmlFor="walletTypeSelect">Wallet Type</Label>
                                        <Select
                                            value={walletDetails.walletType}
                                            onValueChange={(value) => setWalletDetails({ ...walletDetails, walletType: value })}
                                        >
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select wallet type" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="tether">Tether (USDT)</SelectItem>
                                                <SelectItem value="eth">Ethereum (ETH)</SelectItem>
                                                <SelectItem value="trx">Tron (TRX)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label htmlFor="walletAddress">Wallet Address</Label>
                                        <Input
                                            id="walletAddress"
                                            value={walletDetails.walletAddress}
                                            onChange={(e) => setWalletDetails({ ...walletDetails, walletAddress: e.target.value })}
                                            placeholder="Enter wallet address"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Info */}
                        {walletType && (
                            <Card className="border-l-4 border-l-yellow-500">
                                <CardContent className="pt-6">
                                    <div className="flex items-center gap-2 text-yellow-700 dark:text-yellow-500">
                                        <AlertCircle className="h-5 w-5" />
                                        <p className="font-medium text-sm">
                                            Withdrawal requests are subject to admin approval. You can only have one pending withdrawal per wallet at a time.
                                        </p>
                                    </div>
                                </CardContent>
                            </Card>
                        )}

                        <Button
                            type="submit"
                            disabled={
                                submitting ||
                                !walletType ||
                                !amount ||
                                !withdrawalMethod ||
                                parseFloat(amount) <= 0 ||
                                parseFloat(amount) > getAvailableBalance()
                            }
                            className="w-full"
                        >
                            {submitting ? 'Submitting...' : 'Submit Withdrawal Request'}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
};

export default WalletWithdraw;