import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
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
import { toast } from "sonner";
import {
    TrendingUp,
    CheckCircle,
    XCircle,
    RefreshCw,
    User
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface DepositIncentive {
    _id: string;
    beneficiaryUserId: {
        firstname: string;
        lastname: string;
        email: string;
    };
    depositorUserId: {
        firstname: string;
        lastname: string;
        email: string;
    };
    depositId: {
        amount: number;
    };
    depositAmount: number;
    incentiveAmount: number;
    incentivePercentage: number;
    status: string;
    createdAt: string;
    processedAt?: string;
}

const DepositIncentives = () => {
    const [incentives, setIncentives] = useState<DepositIncentive[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [processing, setProcessing] = useState<string | null>(null);

    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

    useEffect(() => {
        fetchIncentives();
    }, [statusFilter]);

    const fetchIncentives = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('adminToken');

            const params = new URLSearchParams();
            if (statusFilter !== 'all') params.append('status', statusFilter);

            const response = await axios.get(
                `${API_BASE_URL}/api/admin/wallet-withdrawals/deposit-incentives?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-ID': sessionId || '',
                        'X-Session-Token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                setIncentives(response.data.incentives);
            }
        } catch (error) {
            console.error('Error fetching incentives:', error);
            toast.error('Failed to load deposit incentives');
        } finally {
            setLoading(false);
        }
    };

    const handleApprove = async (incentiveId: string) => {
        try {
            setProcessing(incentiveId);
            const token = localStorage.getItem('adminToken');

            const response = await axios.put(
                `${API_BASE_URL}/api/admin/wallet-withdrawals/deposit-incentives/${incentiveId}/approve`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-ID': sessionId || '',
                        'X-Session-Token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                toast.success('Deposit incentive approved successfully');
                fetchIncentives();
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to approve incentive');
        } finally {
            setProcessing(null);
        }
    };

    const handleReject = async (incentiveId: string) => {
        try {
            setProcessing(incentiveId);
            const token = localStorage.getItem('adminToken');

            const response = await axios.put(
                `${API_BASE_URL}/api/admin/wallet-withdrawals/deposit-incentives/${incentiveId}/reject`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-ID': sessionId || '',
                        'X-Session-Token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                toast.success('Deposit incentive rejected successfully');
                fetchIncentives();
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to reject incentive');
        } finally {
            setProcessing(null);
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
                return '';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold flex items-center gap-2">
                        <TrendingUp className="h-8 w-8" />
                        Deposit Incentives
                    </h2>
                    <p className="text-muted-foreground">
                        Manage deposit incentive approvals
                    </p>
                </div>
                <Button onClick={fetchIncentives} variant="outline" className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Refresh
                </Button>
            </div>

            {/* Filter */}
            <Card>
                <CardContent className="pt-6">
                    <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger className="w-40">
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Status</SelectItem>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="approved">Approved</SelectItem>
                            <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Date</TableHead>
                                <TableHead>Beneficiary</TableHead>
                                <TableHead>Depositor</TableHead>
                                <TableHead>Deposit Amount</TableHead>
                                <TableHead>Incentive</TableHead>
                                <TableHead>Percentage</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Actions</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {incentives.map((incentive) => (
                                <TableRow key={incentive._id}>
                                    <TableCell className="text-sm">
                                        {new Date(incentive.createdAt).toLocaleString()}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            <User className="h-4 w-4" />
                                            <div>
                                                <div className="font-medium text-sm">
                                                    {incentive.beneficiaryUserId.firstname} {incentive.beneficiaryUserId.lastname}
                                                </div>
                                                <div className="text-xs text-muted-foreground">
                                                    {incentive.beneficiaryUserId.email}
                                                </div>
                                            </div>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="text-sm">
                                            {incentive.depositorUserId.firstname} {incentive.depositorUserId.lastname}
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
                                        <Badge variant="outline" className={getStatusColor(incentive.status)}>
                                            {incentive.status}
                                        </Badge>
                                    </TableCell>
                                    <TableCell>
                                        {incentive.status === 'pending' && (
                                            <div className="flex gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleApprove(incentive._id)}
                                                    disabled={processing === incentive._id}
                                                    className="text-green-600"
                                                >
                                                    <CheckCircle className="h-3 w-3 mr-1" />
                                                    Approve
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => handleReject(incentive._id)}
                                                    disabled={processing === incentive._id}
                                                    className="text-red-600"
                                                >
                                                    <XCircle className="h-3 w-3 mr-1" />
                                                    Reject
                                                </Button>
                                            </div>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default DepositIncentives;