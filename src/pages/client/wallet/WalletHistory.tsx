import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
    History,
    CheckCircle,
    Clock,
    XCircle,
    DollarSign,
    User,
    TrendingUp
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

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

const WalletHistory = () => {
    const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>([]);
    const [depositIncentives, setDepositIncentives] = useState<DepositIncentiveRecord[]>([]);
    const [loading, setLoading] = useState(true);

    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('clientToken');
            const headers = {
                Authorization: `Bearer ${token}`,
                'x-session-id': sessionId || '',
                'x-session-token': sessionToken || ''
            };

            // Fetch withdrawals
            const withdrawalsResponse = await axios.get(
                `${API_BASE_URL}/api/wallet/withdrawals`,
                { headers }
            );

            // Fetch deposit incentives
            const incentivesResponse = await axios.get(
                `${API_BASE_URL}/api/wallet/deposit-incentives`,
                { headers }
            );

            if (withdrawalsResponse.data.success) {
                setWithdrawals(withdrawalsResponse.data.withdrawals);
            }

            if (incentivesResponse.data.success) {
                setDepositIncentives(incentivesResponse.data.incentives);
            }

        } catch (error) {
            console.error('Error fetching wallet history:', error);
            toast.error('Failed to load transaction history');
        } finally {
            setLoading(false);
        }
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
                return <Clock className="h-4 w-4" />;
            case 'approved':
                return <CheckCircle className="h-4 w-4" />;
            case 'rejected':
                return <XCircle className="h-4 w-4" />;
            default:
                return null;
        }
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-50 text-yellow-700 border-yellow-200';
            case 'approved':
                return 'bg-green-50 text-green-700 border-green-200';
            case 'rejected':
                return 'bg-red-50 text-red-700 border-red-200';
            default:
                return 'bg-gray-50 text-gray-700 border-gray-200';
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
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

    if (loading) {
        return <Skeleton className="h-96 w-full" />;
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h2 className="text-3xl font-bold flex items-center gap-2">
                    <History className="h-8 w-8" />
                    Transaction History
                </h2>
                <p className="text-muted-foreground">
                    View your wallet transactions and incentive earnings
                </p>
            </div>

            {/* Tabs */}
            <Tabs defaultValue="withdrawals">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="withdrawals">Withdrawals</TabsTrigger>
                    <TabsTrigger value="deposit-incentives">Deposit Incentives</TabsTrigger>
                    <TabsTrigger value="trade-incentives" disabled>Trade Incentives</TabsTrigger>
                </TabsList>

                {/* Withdrawals Tab */}
                <TabsContent value="withdrawals">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <DollarSign className="h-5 w-5" />
                                Withdrawal History
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Wallet Type</TableHead>
                                            <TableHead>Amount</TableHead>
                                            <TableHead>Method</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Transaction ID</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {withdrawals.length > 0 ? (
                                            withdrawals.map((withdrawal) => (
                                                <TableRow key={withdrawal._id}>
                                                    <TableCell className="text-sm">
                                                        {formatDate(withdrawal.createdAt)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">
                                                            {getWalletTypeLabel(withdrawal.walletType)}
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="font-mono font-medium">
                                                        ${withdrawal.amount.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="capitalize">
                                                        {withdrawal.withdrawalMethod}
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant="outline"
                                                            className={`capitalize ${getStatusColor(withdrawal.status)}`}
                                                        >
                                                            {getStatusIcon(withdrawal.status)}
                                                            <span className="ml-1">{withdrawal.status}</span>
                                                        </Badge>
                                                    </TableCell>
                                                    <TableCell className="font-mono text-sm">
                                                        {withdrawal.transactionId || '-'}
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        ) : (
                                            <TableRow>
                                                <TableCell colSpan={6} className="text-center py-8">
                                                    <div className="text-muted-foreground">
                                                        <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                        <div className="text-lg font-medium">No withdrawals yet</div>
                                                        <div className="text-sm">Your withdrawal history will appear here</div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Deposit Incentives Tab */}
                <TabsContent value="deposit-incentives">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <TrendingUp className="h-5 w-5" />
                                Deposit Incentive History
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Referral</TableHead>
                                            <TableHead>Deposit Amount</TableHead>
                                            <TableHead>Incentive</TableHead>
                                            <TableHead>Percentage</TableHead>
                                            <TableHead>Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {depositIncentives.length > 0 ? (
                                            depositIncentives.map((incentive) => (
                                                <TableRow key={incentive._id}>
                                                    <TableCell className="text-sm">
                                                        {formatDate(incentive.createdAt)}
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <User className="h-4 w-4" />
                                                            <div>
                                                                <div className="font-medium text-sm">
                                                                    {incentive.depositorUserId.firstname} {incentive.depositorUserId.lastname}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground">
                                                                    {incentive.depositorUserId.email}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell className="font-mono">
                                                        ${incentive.depositAmount.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell className="font-mono font-bold text-green-600">
                                                        ${incentive.incentiveAmount.toFixed(2)}
                                                    </TableCell>
                                                    <TableCell>
                                                        {incentive.incentivePercentage}%
                                                    </TableCell>
                                                    <TableCell>
                                                        <Badge
                                                            variant="outline"
                                                            className={`capitalize ${getStatusColor(incentive.status)}`}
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
                                                    <div className="text-muted-foreground">
                                                        <TrendingUp className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                        <div className="text-lg font-medium">No deposit incentives yet</div>
                                                        <div className="text-sm">Earn 5% when your referrals deposit $1000+</div>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        )}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Trade Incentives Tab (Coming Soon) */}
                <TabsContent value="trade-incentives">
                    <Card>
                        <CardContent className="text-center py-12">
                            <TrendingUp className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                            <h3 className="text-lg font-medium mb-2">Coming Soon</h3>
                            <p className="text-muted-foreground">
                                Trade profit incentive tracking will be available soon
                            </p>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default WalletHistory;