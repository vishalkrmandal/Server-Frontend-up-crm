import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, RotateCcw, Search, Eye, RefreshCw, User, Mail } from 'lucide-react';
import axios from 'axios';
import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface KYCRequest {
    id: string;
    userId: string;
    firstname: string;
    lastname: string;
    email: string;
    phone: string;
    country: {
        name: string;
        state: string;
    };
    dateofbirth: string;
    kycStatus: string;
    kycRequestedAt: string;
    educationLevel: string;
    isEmployed: boolean;
    idDocument: string;
    address1Document: string;
    address2Document: string;
    bankDetails: {
        bankName: string;
        accountHolderName: string;
        accountNumber: string;
        ifscSwiftCode: string;
    };
    walletDetails: {
        tetherWalletAddress: string;
        ethWalletAddress: string;
        accountNumber: string;
        trxWalletAddress: string;
    };
    pendingUpdates: Array<{
        updateType: string;
        updatedAt: string;
        status: string;
    }>;
}

const KYCVerificationPage = () => {
    const [kycRequests, setKycRequests] = useState<KYCRequest[]>([]);
    const [filteredRequests, setFilteredRequests] = useState<KYCRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'unverified' | 'verified' | 'rejected'>('unverified');

    // Dialog states
    const [verifyDialog, setVerifyDialog] = useState(false);
    const [rejectDialog, setRejectDialog] = useState(false);
    const [unverifyDialog, setUnverifyDialog] = useState(false);
    const [detailsDialog, setDetailsDialog] = useState(false);

    const [selectedRequest, setSelectedRequest] = useState<KYCRequest | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [actionLoading, setActionLoading] = useState(false);

    useEffect(() => {
        fetchKYCRequests();
    }, []);

    useEffect(() => {
        filterRequests();
    }, [searchTerm, statusFilter, kycRequests]);

    const fetchKYCRequests = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('adminToken') || localStorage.getItem('superAdminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.get(`${API_BASE_URL}/api/admin/kyc`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (response.data.success) {
                setKycRequests(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching KYC requests:', error);
            toast.error('Failed to fetch KYC requests');
        } finally {
            setLoading(false);
        }
    };

    const filterRequests = () => {
        let filtered = kycRequests;

        // Filter by status
        if (statusFilter !== 'all') {
            filtered = filtered.filter(request => request.kycStatus === statusFilter);
        }

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(request =>
                request.firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                request.lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                request.email.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredRequests(filtered);
    };

    const handleVerify = async () => {
        if (!selectedRequest) return;

        try {
            setActionLoading(true);
            const token = localStorage.getItem('adminToken') || localStorage.getItem('superAdminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.put(
                `${API_BASE_URL}/api/admin/kyc/${selectedRequest.id}/verify`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'x-session-id': sessionId || '',
                        'x-session-token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                toast.success('KYC verified successfully');
                setVerifyDialog(false);
                fetchKYCRequests();
            }
        } catch (error) {
            console.error('Error verifying KYC:', error);
            toast.error('Failed to verify KYC');
        } finally {
            setActionLoading(false);
        }
    };

    const handleReject = async () => {
        if (!selectedRequest || !rejectionReason.trim()) {
            toast.error('Please provide a rejection reason');
            return;
        }

        try {
            setActionLoading(true);
            const token = localStorage.getItem('adminToken') || localStorage.getItem('superAdminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.put(
                `${API_BASE_URL}/api/admin/kyc/${selectedRequest.id}/reject`,
                { rejectionReason },
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'x-session-id': sessionId || '',
                        'x-session-token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                toast.success('KYC rejected successfully');
                setRejectDialog(false);
                setRejectionReason('');
                fetchKYCRequests();
            }
        } catch (error) {
            console.error('Error rejecting KYC:', error);
            toast.error('Failed to reject KYC');
        } finally {
            setActionLoading(false);
        }
    };

    const handleUnverify = async () => {
        if (!selectedRequest) return;

        try {
            setActionLoading(true);
            const token = localStorage.getItem('adminToken') || localStorage.getItem('superAdminToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.put(
                `${API_BASE_URL}/api/admin/kyc/${selectedRequest.id}/unverify`,
                {},
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'x-session-id': sessionId || '',
                        'x-session-token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                toast.success('KYC marked as unverified');
                setUnverifyDialog(false);
                fetchKYCRequests();
            }
        } catch (error) {
            console.error('Error marking as unverified:', error);
            toast.error('Failed to mark as unverified');
        } finally {
            setActionLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'verified':
                return <Badge className="bg-green-500 hover:bg-green-600 text-white">Verified</Badge>;
            case 'rejected':
                return <Badge className="bg-red-500 hover:bg-red-600 text-white">Rejected</Badge>;
            case 'unverified':
                return <Badge className="bg-yellow-500 hover:bg-yellow-600 text-white">Unverified</Badge>;
            default:
                return <Badge variant="secondary">Unknown</Badge>;
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const openDocument = (documentPath: string) => {
        if (!documentPath) return;
        const url = documentPath.startsWith('http')
            ? documentPath
            : `${API_BASE_URL.replace('/api', '')}/${documentPath.replace(/\\/g, '/')}`;
        window.open(url, '_blank');
    };

    const getStatusCount = (status: string) => {
        if (status === 'all') return kycRequests.length;
        return kycRequests.filter(req => req.kycStatus === status).length;
    };

    return (
        <div className="container mx-auto space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">KYC Verification</h1>
                    <p className="text-muted-foreground mt-1">Review and manage customer verification requests</p>
                </div>
                <Button onClick={fetchKYCRequests} variant="outline" size="sm">
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Refresh
                </Button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold">{getStatusCount('all')}</div>
                        <p className="text-xs text-muted-foreground">Total Requests</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-yellow-600">{getStatusCount('unverified')}</div>
                        <p className="text-xs text-muted-foreground">Pending Review</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-green-600">{getStatusCount('verified')}</div>
                        <p className="text-xs text-muted-foreground">Verified</p>
                    </CardContent>
                </Card>
                <Card>
                    <CardContent className="pt-6">
                        <div className="text-2xl font-bold text-red-600">{getStatusCount('rejected')}</div>
                        <p className="text-xs text-muted-foreground">Rejected</p>
                    </CardContent>
                </Card>
            </div>

            {/* Main Card */}
            <Card>
                <CardHeader>
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <CardTitle>Verification Requests</CardTitle>

                        {/* Filters */}
                        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                            {/* Status Filter */}
                            <Tabs value={statusFilter} onValueChange={(value) => setStatusFilter(value as any)}>
                                <TabsList>
                                    <TabsTrigger value="unverified">Unverified</TabsTrigger>
                                    <TabsTrigger value="verified">Verified</TabsTrigger>
                                    <TabsTrigger value="rejected">Rejected</TabsTrigger>
                                    <TabsTrigger value="all">All</TabsTrigger>
                                </TabsList>
                            </Tabs>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    {/* Search Bar */}
                    <div className="mb-4 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                        <Input
                            placeholder="Search by name or email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </div>

                    {/* Table */}
                    {loading ? (
                        <div className="flex justify-center py-12">
                            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
                        </div>
                    ) : (
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow className="bg-muted/50">
                                        <TableHead className="font-semibold">User</TableHead>
                                        {/* <TableHead className="font-semibold">Phone</TableHead> */}
                                        <TableHead className="font-semibold">Country</TableHead>
                                        <TableHead className="font-semibold">Status</TableHead>
                                        <TableHead className="font-semibold">Requested At</TableHead>
                                        <TableHead className="font-semibold text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredRequests.length === 0 ? (
                                        <TableRow>
                                            <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                                                No KYC requests found
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        filteredRequests.map((request) => (
                                            <TableRow key={request.id} className="hover:bg-muted/50">
                                                <TableCell>
                                                    <div className="flex items-start gap-3">
                                                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                                                            <User className="h-5 w-5 text-primary" />
                                                        </div>
                                                        <div className="flex flex-col">
                                                            <span className="font-medium">
                                                                {request.firstname} {request.lastname}
                                                            </span>
                                                            <span className="text-sm text-muted-foreground flex items-center gap-1">
                                                                <Mail className="h-3 w-3" />
                                                                {request.email}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                {/* <TableCell className="text-sm">{request.phone}</TableCell> */}
                                                <TableCell className="text-sm">{request.country.name}</TableCell>
                                                <TableCell>{getStatusBadge(request.kycStatus)}</TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {formatDate(request.kycRequestedAt)}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex justify-end gap-1">
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            onClick={() => {
                                                                setSelectedRequest(request);
                                                                setDetailsDialog(true);
                                                            }}
                                                            title="View Details"
                                                        >
                                                            <Eye size={16} />
                                                        </Button>

                                                        {request.kycStatus === 'unverified' && (
                                                            <>
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    className="text-green-600 hover:text-green-700 hover:bg-green-50"
                                                                    onClick={() => {
                                                                        setSelectedRequest(request);
                                                                        setVerifyDialog(true);
                                                                    }}
                                                                    title="Verify"
                                                                >
                                                                    <CheckCircle size={16} />
                                                                </Button>
                                                                <Button
                                                                    size="sm"
                                                                    variant="ghost"
                                                                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                                    onClick={() => {
                                                                        setSelectedRequest(request);
                                                                        setRejectDialog(true);
                                                                    }}
                                                                    title="Reject"
                                                                >
                                                                    <XCircle size={16} />
                                                                </Button>
                                                            </>
                                                        )}

                                                        {(request.kycStatus === 'verified' || request.kycStatus === 'rejected') && (
                                                            <Button
                                                                size="sm"
                                                                variant="ghost"
                                                                className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                                onClick={() => {
                                                                    setSelectedRequest(request);
                                                                    setUnverifyDialog(true);
                                                                }}
                                                                title="Mark as Unverified"
                                                            >
                                                                <RotateCcw size={16} />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Verify Dialog */}
            <Dialog open={verifyDialog} onOpenChange={setVerifyDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Verify KYC</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to verify this KYC request for{' '}
                            <strong>
                                {selectedRequest?.firstname} {selectedRequest?.lastname}
                            </strong>
                            ?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setVerifyDialog(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleVerify}
                            disabled={actionLoading}
                            className="bg-green-600 hover:bg-green-700"
                        >
                            {actionLoading ? 'Verifying...' : 'Verify'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reject Dialog */}
            <Dialog open={rejectDialog} onOpenChange={setRejectDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject KYC</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for rejecting the KYC request for{' '}
                            <strong>
                                {selectedRequest?.firstname} {selectedRequest?.lastname}
                            </strong>
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-4">
                        <Label htmlFor="rejectionReason">Rejection Reason</Label>
                        <Textarea
                            id="rejectionReason"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Enter reason for rejection..."
                            className="mt-2"
                            rows={4}
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => {
                            setRejectDialog(false);
                            setRejectionReason('');
                        }}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleReject}
                            disabled={actionLoading || !rejectionReason.trim()}
                            className="bg-red-600 hover:bg-red-700"
                        >
                            {actionLoading ? 'Rejecting...' : 'Reject'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Unverify Dialog */}
            <Dialog open={unverifyDialog} onOpenChange={setUnverifyDialog}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Mark as Unverified</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to mark this KYC as unverified for{' '}
                            <strong>
                                {selectedRequest?.firstname} {selectedRequest?.lastname}
                            </strong>
                            ?
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setUnverifyDialog(false)}>
                            Cancel
                        </Button>
                        <Button
                            onClick={handleUnverify}
                            disabled={actionLoading}
                        >
                            {actionLoading ? 'Processing...' : 'Mark as Unverified'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Details Dialog */}
            <Dialog open={detailsDialog} onOpenChange={setDetailsDialog}>
                <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-xl">KYC Details</DialogTitle>
                    </DialogHeader>
                    {selectedRequest && (
                        <div className="space-y-6">
                            {/* Personal Information */}
                            <div className="border rounded-lg p-4 bg-muted/30">
                                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                    <User className="h-5 w-5" />
                                    Personal Information
                                </h3>
                                <div className="grid grid-cols-2 gap-3 text-sm">
                                    <div className="flex flex-col">
                                        <span className="text-muted-foreground text-xs">Full Name</span>
                                        <span className="font-medium">{selectedRequest.firstname} {selectedRequest.lastname}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-muted-foreground text-xs">Email</span>
                                        <span className="font-medium">{selectedRequest.email}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-muted-foreground text-xs">Phone</span>
                                        <span className="font-medium">{selectedRequest.phone}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-muted-foreground text-xs">Date of Birth</span>
                                        <span className="font-medium">{new Date(selectedRequest.dateofbirth).toLocaleDateString()}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-muted-foreground text-xs">Country</span>
                                        <span className="font-medium">{selectedRequest.country.name}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-muted-foreground text-xs">Education</span>
                                        <span className="font-medium">{selectedRequest.educationLevel || 'N/A'}</span>
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-muted-foreground text-xs">Employment Status</span>
                                        <span className="font-medium">{selectedRequest.isEmployed ? 'Employed' : 'Unemployed'}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Documents */}
                            <div className="border rounded-lg p-4 bg-muted/30">
                                <h3 className="font-semibold text-lg mb-3">Uploaded Documents</h3>

                                {!selectedRequest.idDocument && !selectedRequest.address1Document && !selectedRequest.address2Document ? (
                                    <p className="text-sm text-muted-foreground">No documents uploaded</p>
                                ) : (
                                    <div className="space-y-4">
                                        {/* ID Document */}
                                        {selectedRequest.idDocument && (
                                            <div className="space-y-2">
                                                <Label className="text-sm font-medium">ID Document</Label>
                                                {selectedRequest.idDocument.toLowerCase().endsWith('.pdf') ? (
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => openDocument(selectedRequest.idDocument)}
                                                        >
                                                            View PDF Document
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <div
                                                        className="border rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                                                        onClick={() => openDocument(selectedRequest.idDocument)}
                                                    >
                                                        <img
                                                            src={selectedRequest.idDocument.startsWith('http')
                                                                ? selectedRequest.idDocument
                                                                : `${API_BASE_URL.replace('/api', '')}/${selectedRequest.idDocument.replace(/\\/g, '/')}`}
                                                            alt="ID Document"
                                                            className="w-full h-auto max-h-96 object-contain bg-gray-50 dark:bg-gray-900"
                                                            onError={(e) => {
                                                                // Fallback if image fails to load
                                                                e.currentTarget.style.display = 'none';
                                                                const parent = e.currentTarget.parentElement;
                                                                if (parent) {
                                                                    const button = document.createElement('button');
                                                                    button.textContent = 'View Document';
                                                                    button.className = 'px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700';
                                                                    button.onclick = () => openDocument(selectedRequest.idDocument);
                                                                    parent.appendChild(button);
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Address Document 1 */}
                                        {selectedRequest.address1Document && (
                                            <div className="space-y-2">
                                                <Label className="text-sm font-medium">Address Document 1</Label>
                                                {selectedRequest.address1Document.toLowerCase().endsWith('.pdf') ? (
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => openDocument(selectedRequest.address1Document)}
                                                        >
                                                            View PDF Document
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <div
                                                        className="border rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                                                        onClick={() => openDocument(selectedRequest.address1Document)}
                                                    >
                                                        <img
                                                            src={selectedRequest.address1Document.startsWith('http')
                                                                ? selectedRequest.address1Document
                                                                : `${API_BASE_URL.replace('/api', '')}/${selectedRequest.address1Document.replace(/\\/g, '/')}`}
                                                            alt="Address Document 1"
                                                            className="w-full h-auto max-h-96 object-contain bg-gray-50 dark:bg-gray-900"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = 'none';
                                                                const parent = e.currentTarget.parentElement;
                                                                if (parent) {
                                                                    const button = document.createElement('button');
                                                                    button.textContent = 'View Document';
                                                                    button.className = 'px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700';
                                                                    button.onclick = () => openDocument(selectedRequest.address1Document);
                                                                    parent.appendChild(button);
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* Address Document 2 */}
                                        {selectedRequest.address2Document && (
                                            <div className="space-y-2">
                                                <Label className="text-sm font-medium">Address Document 2</Label>
                                                {selectedRequest.address2Document.toLowerCase().endsWith('.pdf') ? (
                                                    <div className="flex gap-2">
                                                        <Button
                                                            variant="outline"
                                                            size="sm"
                                                            onClick={() => openDocument(selectedRequest.address2Document)}
                                                        >
                                                            View PDF Document
                                                        </Button>
                                                    </div>
                                                ) : (
                                                    <div
                                                        className="border rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                                                        onClick={() => openDocument(selectedRequest.address2Document)}
                                                    >
                                                        <img
                                                            src={selectedRequest.address2Document.startsWith('http')
                                                                ? selectedRequest.address2Document
                                                                : `${API_BASE_URL.replace('/api', '')}/${selectedRequest.address2Document.replace(/\\/g, '/')}`}
                                                            alt="Address Document 2"
                                                            className="w-full h-auto max-h-96 object-contain bg-gray-50 dark:bg-gray-900"
                                                            onError={(e) => {
                                                                e.currentTarget.style.display = 'none';
                                                                const parent = e.currentTarget.parentElement;
                                                                if (parent) {
                                                                    const button = document.createElement('button');
                                                                    button.textContent = 'View Document';
                                                                    button.className = 'px-4 py-2 text-sm bg-gray-100 dark:bg-gray-800 rounded hover:bg-gray-200 dark:hover:bg-gray-700';
                                                                    button.onclick = () => openDocument(selectedRequest.address2Document);
                                                                    parent.appendChild(button);
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Bank Details */}
                            {/* {selectedRequest.bankDetails && selectedRequest.bankDetails.bankName && (
                                <div className="border rounded-lg p-4 bg-muted/30">
                                    <h3 className="font-semibold text-lg mb-3">Bank Details</h3>
                                    <div className="grid grid-cols-2 gap-3 text-sm">
                                        <div className="flex flex-col">
                                            <span className="text-muted-foreground text-xs">Bank Name</span>
                                            <span className="font-medium">{selectedRequest.bankDetails.bankName}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-muted-foreground text-xs">Account Holder</span>
                                            <span className="font-medium">{selectedRequest.bankDetails.accountHolderName}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-muted-foreground text-xs">Account Number</span>
                                            <span className="font-medium">{selectedRequest.bankDetails.accountNumber}</span>
                                        </div>
                                        <div className="flex flex-col">
                                            <span className="text-muted-foreground text-xs">IFSC/SWIFT Code</span>
                                            <span className="font-medium">{selectedRequest.bankDetails.ifscSwiftCode}</span>
                                        </div>
                                    </div>
                                </div>
                            )} */}

                            {/* Wallet Details */}
                            {/* {selectedRequest.walletDetails && (selectedRequest.walletDetails.tetherWalletAddress || selectedRequest.walletDetails.ethWalletAddress || selectedRequest.walletDetails.trxWalletAddress) && (
                                <div className="border rounded-lg p-4 bg-muted/30">
                                    <h3 className="font-semibold text-lg mb-3">Wallet Details</h3>
                                    <div className="grid grid-cols-1 gap-3 text-sm">
                                        {selectedRequest.walletDetails.tetherWalletAddress && (
                                            <div className="flex flex-col">
                                                <span className="text-muted-foreground text-xs">Tether (USDT)</span>
                                                <span className="font-mono text-xs break-all">{selectedRequest.walletDetails.tetherWalletAddress}</span>
                                            </div>
                                        )}
                                        {selectedRequest.walletDetails.ethWalletAddress && (
                                            <div className="flex flex-col">
                                                <span className="text-muted-foreground text-xs">Ethereum (ETH)</span>
                                                <span className="font-mono text-xs break-all">{selectedRequest.walletDetails.ethWalletAddress}</span>
                                            </div>
                                        )}
                                        {selectedRequest.walletDetails.trxWalletAddress && (
                                            <div className="flex flex-col">
                                                <span className="text-muted-foreground text-xs">TRON (TRX)</span>
                                                <span className="font-mono text-xs break-all">{selectedRequest.walletDetails.trxWalletAddress}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )} */}

                            {/* Pending Updates */}
                            {selectedRequest.pendingUpdates && selectedRequest.pendingUpdates.length > 0 && (
                                <div className="border rounded-lg p-4 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800">
                                    <h3 className="font-semibold text-lg mb-3 text-yellow-800 dark:text-yellow-200">Pending Updates</h3>
                                    <div className="space-y-2">
                                        {selectedRequest.pendingUpdates.map((update, index) => (
                                            <div key={index} className="text-sm border-l-4 border-yellow-500 pl-3 py-1">
                                                <div className="flex justify-between">
                                                    <span className="font-medium capitalize">{update.updateType.replace(/([A-Z])/g, ' $1').trim()}</span>
                                                    <span className="text-xs text-muted-foreground">{formatDate(update.updatedAt)}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </DialogContent>
            </Dialog>
        </div>
    );
};

export default KYCVerificationPage;