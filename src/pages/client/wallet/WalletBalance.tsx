import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
    Wallet,
    TrendingUp,
    Bot,
    DollarSign,
    RefreshCw
} from "lucide-react";
import { Button } from "@/components/ui/button";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface WalletData {
    _id: string;
    userId: string;
    depositIncentiveBalance: number;
    tradeProfitIncentiveBalance: number;
    botxIncentiveBalance: number;
    totalBalance: number;
}

const WalletBalance = () => {
    const [wallet, setWallet] = useState<WalletData | null>(null);
    const [loading, setLoading] = useState(true);

    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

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

    useEffect(() => {
        fetchWalletBalance();
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-32 w-full" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[1, 2, 3].map((i) => (
                        <Skeleton key={i} className="h-40 w-full" />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold flex items-center gap-2">
                        <Wallet className="h-8 w-8" />
                        My Wallet
                    </h2>
                    <p className="text-muted-foreground">
                        Manage your incentive balances
                    </p>
                </div>
                <Button onClick={fetchWalletBalance} variant="outline" className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Refresh
                </Button>
            </div>

            {/* Total Balance Card */}
            <Card className="border-l-4 border-l-blue-500">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <DollarSign className="h-5 w-5" />
                        Total Wallet Balance
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-4xl font-bold text-blue-600">
                        ${wallet?.totalBalance.toFixed(2) || '0.00'}
                    </div>
                    <p className="text-sm text-muted-foreground mt-2">
                        Combined balance across all incentive wallets
                    </p>
                </CardContent>
            </Card>

            {/* Individual Wallet Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Deposit Incentive */}
                <Card className="border-l-4 border-l-green-500">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Wallet className="h-5 w-5 text-green-600" />
                            Deposit Incentive
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-green-600">
                            ${wallet?.depositIncentiveBalance.toFixed(2) || '0.00'}
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            5% incentive on referral deposits ≥ $1000
                        </p>
                    </CardContent>
                </Card>

                {/* Trade Profit Incentive */}
                <Card className="border-l-4 border-l-purple-500">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <TrendingUp className="h-5 w-5 text-purple-600" />
                            Trade Profit Incentive
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-purple-600">
                            ${wallet?.tradeProfitIncentiveBalance.toFixed(2) || '0.00'}
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            Incentive from referral trading profits
                        </p>
                    </CardContent>
                </Card>

                {/* BOTX Incentive */}
                <Card className="border-l-4 border-l-orange-500">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Bot className="h-5 w-5 text-orange-600" />
                            BOTX Incentive
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-orange-600">
                            ${wallet?.botxIncentiveBalance.toFixed(2) || '0.00'}
                        </div>
                        <p className="text-sm text-muted-foreground mt-2">
                            Incentive from BOTX subscriptions
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Info Card */}
            <Card>
                <CardHeader>
                    <CardTitle>About Wallet Incentives</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-3 text-sm">
                        <div>
                            <strong className="text-green-600">Deposit Incentive:</strong>
                            <p className="text-muted-foreground">
                                Earn 5% incentive when your referrals make deposits of $1000 or more.
                                Incentive is credited after admin approval of the deposit.
                            </p>
                        </div>
                        <div>
                            <strong className="text-purple-600">Trade Profit Incentive:</strong>
                            <p className="text-muted-foreground">
                                Coming soon - Earn incentives from your referrals' trading profits.
                            </p>
                        </div>
                        <div>
                            <strong className="text-orange-600">BOTX Incentive:</strong>
                            <p className="text-muted-foreground">
                                Coming soon - Earn incentives from BOTX subscriptions.
                            </p>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default WalletBalance;