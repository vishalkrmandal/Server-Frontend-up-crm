import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "@/components/ui/dialog";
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
    Wallet,
    Eye,
    CheckCircle,
    XCircle,
    Search,
    RefreshCw,
    Building2,
    User,
    Mail
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface WalletWithdrawal {
    _id: string;
    userId: {
        firstname: string;
        lastname: string;
        email: string;
    };
    walletType: string;
    amount: number;
    withdrawalMethod: string;
    bankDetails?: {
        bankName: string;
        accountHolderName: string;
        accountNumber: string;
        ifscSwiftCode: string;
    };
    walletDetails?: {
        walletType: string;
        walletAddress: string;
    };
    status: string;
    createdAt: string;
    transactionId?: string;
    adminNotes?: string;
    rejectedReason?: string;
}

const WalletWithdrawals = () => {
    const [withdrawals, setWithdrawals] = useState<WalletWithdrawal[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('all');
    const [walletTypeFilter, setWalletTypeFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedWithdrawal, setSelectedWithdrawal] = useState<WalletWithdrawal | null>(null);
    const [detailsDialogOpen, setDetailsDialogOpen] = useState(false);
    const [approveDialogOpen, setApproveDialogOpen] = useState(false);
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [transactionId, setTransactionId] = useState('');
    const [adminNotes, setAdminNotes] = useState('');
    const [rejectedReason, setRejectedReason] = useState('');

    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

    useEffect(() => {
        fetchWithdrawals();
    }, [statusFilter, walletTypeFilter]);

    const fetchWithdrawals = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('adminToken');

            const params = new URLSearchParams();
            if (statusFilter !== 'all') params.append('status', statusFilter);
            if (walletTypeFilter !== 'all') params.append('walletType', walletTypeFilter);

            const response = await axios.get(
                `${API_BASE_URL}/api/admin/wallet-withdrawals?${params.toString()}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-ID': sessionId || '',
                        'X-Session-Token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                setWithdrawals(response.data.withdrawals);
            }
        } catch (error) {
            console.error('Error fetching withdrawals:', error);
            toast.error('Failed to load withdrawals');
        } finally {
            setLoading(false);
        }
    };

    const openDetailsDialog = async (withdrawal: WalletWithdrawal) => {
        try {
            const token = localStorage.getItem('adminToken');
            const response = await axios.get(
                `${API_BASE_URL}/api/admin/wallet-withdrawals/${withdrawal._id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-ID': sessionId || '',
                        'X-Session-Token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                setSelectedWithdrawal(response.data.withdrawal);
                setDetailsDialogOpen(true);
            }
        } catch (error) {
            console.error('Error fetching withdrawal details:', error);
            toast.error('Failed to load withdrawal details');
        }
    };

    const handleApprove = async () => {
        if (!selectedWithdrawal) return;

        try {
            setProcessing(true);
            const token = localStorage.getItem('adminToken');

            const response = await axios.put(
                `${API_BASE_URL}/api/admin/wallet-withdrawals/${selectedWithdrawal._id}/approve`,
                { transactionId, adminNotes },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-ID': sessionId || '',
                        'X-Session-Token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                toast.success('Withdrawal approved successfully');
                setApproveDialogOpen(false);
                setDetailsDialogOpen(false);
                setTransactionId('');
                setAdminNotes('');
                fetchWithdrawals();
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to approve withdrawal');
        } finally {
            setProcessing(false);
        }
    };

    const handleReject = async () => {
        if (!selectedWithdrawal || !rejectedReason.trim()) {
            toast.error('Please provide a rejection reason');
            return;
        }

        try {
            setProcessing(true);
            const token = localStorage.getItem('adminToken');

            const response = await axios.put(
                `${API_BASE_URL}/api/admin/wallet-withdrawals/${selectedWithdrawal._id}/reject`,
                { rejectedReason, adminNotes },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'X-Session-ID': sessionId || '',
                        'X-Session-Token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                toast.success('Withdrawal rejected successfully');
                setRejectDialogOpen(false);
                setDetailsDialogOpen(false);
                setRejectedReason('');
                setAdminNotes('');
                fetchWithdrawals();
            }
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to reject withdrawal');
        } finally {
            setProcessing(false);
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

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-900/20 dark:text-yellow-400';
            case 'approved':
                return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-400';
            case 'rejected':
                return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-400';
            default:
                return '';
        }
    };

    const filteredWithdrawals = withdrawals.filter(w =>
        w.userId.firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.userId.lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
        w.userId.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h2 className="text-3xl font-bold flex items-center gap-2">
                        <Wallet className="h-8 w-8" />
                        Wallet Withdrawals
                    </h2>
                    <p className="text-muted-foreground">
                        Manage incentive wallet withdrawal requests
                    </p>
                </div>
                <Button onClick={fetchWithdrawals} variant="outline" className="gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Refresh
                </Button>
            </div>

            {/* Filters */}
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="flex-1">
                            <div className="relative">
                                <Search className="h-4 w-4 absolute left-3 top-3 text-muted-foreground" />
                                <Input
                                    placeholder="Search by name or email..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="pl-10"
                                />
                            </div>
                        </div>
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
                        <Select value={walletTypeFilter} onValueChange={setWalletTypeFilter}>
                            <SelectTrigger className="w-52">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Wallet Types</SelectItem>
                                <SelectItem value="depositIncentive">Deposit Incentive</SelectItem>
                                <SelectItem value="tradeProfitIncentive">Trade Profit</SelectItem>
                                <SelectItem value="botxIncentive">BOTX</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </CardContent>
            </Card>

            {/* Table */}
            <Card>
                <CardContent className="pt-6">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>User</TableHead>
                                    <TableHead>Wallet Type</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Method</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filteredWithdrawals.length > 0 ? (
                                    filteredWithdrawals.map((withdrawal) => (
                                        <TableRow key={withdrawal._id}>
                                            <TableCell>
                                                <div>
                                                    <div className="font-medium">
                                                        {withdrawal.userId.firstname} {withdrawal.userId.lastname}
                                                    </div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {withdrawal.userId.email}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline">
                                                    {getWalletTypeLabel(withdrawal.walletType)}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="font-mono font-bold">
                                                ${withdrawal.amount.toFixed(2)}
                                            </TableCell>
                                            <TableCell className="capitalize">
                                                {withdrawal.withdrawalMethod}
                                            </TableCell>
                                            <TableCell className="text-sm">
                                                {new Date(withdrawal.createdAt).toLocaleString()}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={getStatusColor(withdrawal.status)}>
                                                    {withdrawal.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => openDetailsDialog(withdrawal)}
                                                    >
                                                        <Eye className="h-3 w-3" />
                                                    </Button>
                                                    {withdrawal.status === 'pending' && (
                                                        <>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedWithdrawal(withdrawal);
                                                                    setApproveDialogOpen(true);
                                                                }}
                                                                className="text-green-600"
                                                            >
                                                                <CheckCircle className="h-3 w-3" />
                                                            </Button>
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                onClick={() => {
                                                                    setSelectedWithdrawal(withdrawal);
                                                                    setRejectDialogOpen(true);
                                                                }}
                                                                className="text-red-600"
                                                            >
                                                                <XCircle className="h-3 w-3" />
                                                            </Button>
                                                        </>
                                                    )}
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={7} className="text-center py-8">
                                            <div className="text-muted-foreground">
                                                <Wallet className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                <div className="text-lg font-medium">No withdrawal requests found</div>
                                                <div className="text-sm">Withdrawal requests will appear here</div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>

            {/* Details Dialog */}
            <Dialog open={detailsDialogOpen} onOpenChange={setDetailsDialogOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Withdrawal Request Details</DialogTitle>
                    </DialogHeader>

                    {selectedWithdrawal && (
                        <div className="space-y-6">
                            {/* User Info */}
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <Label className="text-sm font-medium">User Information</Label>
                                    <div className="mt-2 space-y-1">
                                        <div className="flex items-center gap-2">
                                            <User className="h-4 w-4" />
                                            {selectedWithdrawal.userId.firstname} {selectedWithdrawal.userId.lastname}
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Mail className="h-3 w-3" />
                                            {selectedWithdrawal.userId.email}
                                        </div>
                                    </div>
                                </div>

                                <div>
                                    <Label className="text-sm font-medium">Wallet Information</Label>
                                    <div className="mt-2 space-y-1">
                                        <div className="text-sm">
                                            Type: {getWalletTypeLabel(selectedWithdrawal.walletType)}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Withdrawal Details */}
                            <div>
                                <Label className="text-sm font-medium">Withdrawal Details</Label>
                                <div className="mt-2 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <div className="text-sm text-muted-foreground">Amount</div>
                                            <div className="font-bold text-lg">${selectedWithdrawal.amount.toFixed(2)}</div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-muted-foreground">Method</div>
                                            <div className="capitalize font-medium">{selectedWithdrawal.withdrawalMethod}</div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-muted-foreground">Request Date</div>
                                            <div className="text-sm">{new Date(selectedWithdrawal.createdAt).toLocaleString()}</div>
                                        </div>
                                        <div>
                                            <div className="text-sm text-muted-foreground">Status</div>
                                            <Badge className={getStatusColor(selectedWithdrawal.status)}>
                                                {selectedWithdrawal.status}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Bank/Wallet Details */}
                            {selectedWithdrawal.withdrawalMethod === 'bank' && selectedWithdrawal.bankDetails && (
                                <div>
                                    <Label className="text-sm font-medium flex items-center gap-2">
                                        <Building2 className="h-4 w-4" />
                                        Bank Details
                                    </Label>
                                    <div className="mt-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <div className="text-muted-foreground">Bank Name</div>
                                                <div className="font-medium">{selectedWithdrawal.bankDetails.bankName}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">Account Holder</div>
                                                <div className="font-medium">{selectedWithdrawal.bankDetails.accountHolderName}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">Account Number</div>
                                                <div className="font-mono">{selectedWithdrawal.bankDetails.accountNumber}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">IFSC/SWIFT</div>
                                                <div className="font-mono">{selectedWithdrawal.bankDetails.ifscSwiftCode}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {selectedWithdrawal.withdrawalMethod === 'wallet' && selectedWithdrawal.walletDetails && (
                                <div>
                                    <Label className="text-sm font-medium flex items-center gap-2">
                                        <Wallet className="h-4 w-4" />
                                        Wallet Details
                                    </Label>
                                    <div className="mt-2 p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <div className="text-muted-foreground">Wallet Type</div>
                                                <div className="font-medium capitalize">{selectedWithdrawal.walletDetails.walletType}</div>
                                            </div>
                                            <div>
                                                <div className="text-muted-foreground">Wallet Address</div>
                                                <div className="font-mono text-xs break-all">{selectedWithdrawal.walletDetails.walletAddress}</div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Transaction ID */}
                            {selectedWithdrawal.transactionId && (
                                <div>
                                    <Label className="text-sm font-medium">Transaction ID</Label>
                                    <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm font-mono">
                                        {selectedWithdrawal.transactionId}
                                    </div>
                                </div>
                            )}

                            {/* Admin Notes */}
                            {selectedWithdrawal.adminNotes && (
                                <div>
                                    <Label className="text-sm font-medium">Admin Notes</Label>
                                    <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-900 rounded text-sm">
                                        {selectedWithdrawal.adminNotes}
                                    </div>
                                </div>
                            )}

                            {/* Rejection Reason */}
                            {selectedWithdrawal.rejectedReason && (
                                <div>
                                    <Label className="text-sm font-medium text-red-600">Rejection Reason</Label>
                                    <div className="mt-2 p-3 bg-red-50 dark:bg-red-900/20 rounded text-sm text-red-700 dark:text-red-400">
                                        {selectedWithdrawal.rejectedReason}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>

            {/* Approve Dialog */}
            <Dialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Approve Withdrawal</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                            <div className="text-sm">
                                <strong>Amount:</strong> ${selectedWithdrawal?.amount.toFixed(2)}
                            </div>
                        </div>
                        <div>
                            <Label>Transaction ID (Optional)</Label>
                            <Input
                                value={transactionId}
                                onChange={(e) => setTransactionId(e.target.value)}
                                placeholder="Enter transaction ID"
                            />
                        </div>
                        <div>
                            <Label>Admin Notes (Optional)</Label>
                            <Textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                placeholder="Add notes..."
                                rows={3}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setApproveDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button onClick={handleApprove} disabled={processing}>
                            {processing ? 'Processing...' : 'Approve'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reject Dialog */}
            <Dialog open={rejectDialogOpen} onOpenChange={setRejectDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Withdrawal</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                            <div className="text-sm">
                                <strong>Amount:</strong> ${selectedWithdrawal?.amount.toFixed(2)}
                            </div>
                            <div className="text-sm text-red-600 dark:text-red-400">
                                <strong>Warning:</strong> This will reject the withdrawal request
                            </div>
                        </div>
                        <div>
                            <Label>Rejection Reason *</Label>
                            <Textarea
                                value={rejectedReason}
                                onChange={(e) => setRejectedReason(e.target.value)}
                                placeholder="Provide reason..."
                                rows={3}
                                required
                            />
                        </div>
                        <div>
                            <Label>Admin Notes (Optional)</Label>
                            <Textarea
                                value={adminNotes}
                                onChange={(e) => setAdminNotes(e.target.value)}
                                placeholder="Add notes..."
                                rows={2}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRejectDialogOpen(false)}>
                            Cancel
                        </Button>
                        <Button
                            variant="destructive"
                            onClick={handleReject}
                            disabled={processing || !rejectedReason.trim()}
                        >
                            {processing ? 'Processing...' : 'Reject'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default WalletWithdrawals;