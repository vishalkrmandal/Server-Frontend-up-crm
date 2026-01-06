// Frontend\src\pages\admin\features\WithdrawalsPage.tsx

"use client"

import { useState, useEffect } from "react"

import {
    Search, Filter,
    Download,
    ChevronDown, X, MoreHorizontal, FileText, Eye, ThumbsUp, ThumbsDown
} from "lucide-react"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    // DialogFooter,
    DialogHeader,
    DialogTitle,
    // DialogTrigger,
} from "@/components/ui/dialog"
// import {
//     AlertDialog,
//     AlertDialogAction,
//     AlertDialogCancel,
//     AlertDialogContent,
//     AlertDialogDescription,
//     AlertDialogFooter,
//     AlertDialogHeader,
//     AlertDialogTitle,
//     // AlertDialogTrigger,
// } from "@/components/ui/alert-dialog"
// import { Textarea } from "@/components/ui/textarea"
import withdrawalService from "@/pages/admin/features/WithdrawalService"
import { ArrowUp, ArrowDown } from "lucide-react"
import { toast } from "sonner"

interface BankDetails {
    bankName: string;
    accountHolderName: string;
    accountNumber: string;
    ifscCode: string;
}

interface EWalletDetails {
    walletId: string;
    type: string;
}

interface Withdrawal {
    _id: string;
    user: {
        _id: string;
        firstname: string;
        lastname: string;
        email: string;
        avatar?: string;
    };
    account: {
        _id: string;
        mt5Account: string;
        // balance: number;
        accountType: string;
    };
    amount: number;
    amountToReceive?: number;
    processingFee?: number;
    paymentMethod: string;
    bankDetails?: BankDetails;
    eWalletDetails?: EWalletDetails;
    requestedDate: string;
    status: string;
    remarks?: string;
    approvedDate?: string;
    rejectedDate?: string;
    paymentProof?: {
        utrNumber?: string;
        paymentDate?: string;
        proofDocument?: {
            filename: string;
            fileType: string;
            fileUrl: string;
            uploadedAt: string;
        };
    };
}

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

const WithdrawalsPage = () => {
    const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState("")
    const [selectedStatus, setSelectedStatus] = useState<string | null>(null)
    const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null)
    const [selectedPlanType, setSelectedPlanType] = useState<string | null>(null)
    const [startDate, setStartDate] = useState<string | null>(null)
    const [endDate, setEndDate] = useState<string | null>(null)
    const [sortField, setSortField] = useState<string | null>(null)
    const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc')
    const [selectedWithdrawal, setSelectedWithdrawal] = useState<Withdrawal | null>(null)
    const [paymentDetailsOpen, setPaymentDetailsOpen] = useState(false)
    const [detailsOpen, setDetailsOpen] = useState(false)
    const [rejectDialogOpen, setRejectDialogOpen] = useState(false)
    const [rejectRemarks, setRejectRemarks] = useState("")
    const [approvalRemarks] = useState("Congratulations")

    const [statusOptions, setStatusOptions] = useState<string[]>([])
    const [paymentMethodOptions, setPaymentMethodOptions] = useState<string[]>([])
    const [planTypeOptions, setPlanTypeOptions] = useState<string[]>([])


    const [isApproving, setIsApproving] = useState(false)
    const [isRejecting, setIsRejecting] = useState(false)
    const [isViewingDetails, setIsViewingDetails] = useState(false)

    const [currentPage, setCurrentPage] = useState(1)
    const [itemsPerPage, setItemsPerPage] = useState(10)
    // Add this after your existing useState declarations (around line 71)
    const [processingWithdrawals, setProcessingWithdrawals] = useState<Set<string>>(new Set())

    const [approvalDialogOpen, setApprovalDialogOpen] = useState(false)
    const [utrNumber, setUtrNumber] = useState("")
    const [paymentDate, setPaymentDate] = useState("")
    const [proofDocument, setProofDocument] = useState<File | null>(null)
    const [filePreview, setFilePreview] = useState<string | null>(null)


    useEffect(() => {
        fetchWithdrawals()
    }, [])

    const fetchWithdrawals = async () => {
        try {
            setLoading(true)
            const data = await withdrawalService.getAllWithdrawals()

            // Add null checks and fallbacks
            const safeData = (data || []).map((withdrawal: any) => ({
                ...withdrawal,
                user: withdrawal.user || { firstname: '', lastname: '', email: '', _id: '' },
                account: withdrawal.account || { mt5Account: '', accountType: '', _id: '' }
            }))

            setWithdrawals(safeData)

            const uniqueStatuses = [...new Set(safeData.map((item: Withdrawal) => item.status as string))]
            const uniquePaymentMethods = [...new Set(safeData.map((item: Withdrawal) => item.paymentMethod))]
            const uniquePlanTypes = [...new Set(safeData.map((item: Withdrawal) => item.account?.accountType).filter(Boolean))]

            setStatusOptions(uniqueStatuses as string[])
            setPaymentMethodOptions(uniquePaymentMethods as string[])
            setPlanTypeOptions(uniquePlanTypes as string[])
        } catch (error) {
            console.error('Error fetching withdrawals:', error)
            toast.error('Failed to fetch withdrawals')
            // Set empty array on error
            setWithdrawals([])
        } finally {
            setLoading(false)
        }
    }


    const handleSort = (field: string) => {
        if (sortField === field) {
            // Toggle sort direction
            setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
        } else {
            // New field selected — default to ascending
            setSortField(field);
            setSortDirection('asc');
        }
    };

    {
        sortField === 'columnName' ?
            (sortDirection === 'asc' ? <ArrowUp className="h-4 w-4 ml-1" /> : <ArrowDown className="h-4 w-4 ml-1" />) :
            <ArrowUp className="h-4 w-4 ml-1" />
    }
    const filterWithdrawals = () => {
        // Add null check here
        let filtered = [...(withdrawals || [])]

        // Search filter with null checks
        if (searchTerm) {
            filtered = filtered.filter((withdrawal) => {
                const fullName = `${withdrawal.user?.firstname || ''} ${withdrawal.user?.lastname || ''}`.toLowerCase()
                return (
                    fullName.includes(searchTerm.toLowerCase()) ||
                    (withdrawal.user?.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (withdrawal.account?.mt5Account || '').toLowerCase().includes(searchTerm.toLowerCase())
                )
            })
        }

        // Status filter
        if (selectedStatus) {
            filtered = filtered.filter(withdrawal => withdrawal.status === selectedStatus)
        }

        // Payment Method filter
        if (selectedPaymentMethod) {
            filtered = filtered.filter(withdrawal => withdrawal.paymentMethod === selectedPaymentMethod)
        }

        // Plan Type filter
        if (selectedPlanType) {
            filtered = filtered.filter(withdrawal => withdrawal.account?.accountType === selectedPlanType)
        }

        // Date filter
        if (startDate && endDate) {
            filtered = filtered.filter(withdrawal => {
                const requestedDate = new Date(withdrawal.requestedDate)
                return requestedDate >= new Date(startDate) && requestedDate <= new Date(endDate)
            })
        }

        // Sort with null checks
        if (sortField) {
            filtered.sort((a, b) => {
                let aValue, bValue

                switch (sortField) {
                    case 'amount':
                        aValue = a.amount || 0
                        bValue = b.amount || 0
                        break
                    case 'status':
                        aValue = a.status || ''
                        bValue = b.status || ''
                        break
                    case 'date':
                        aValue = new Date(a.requestedDate).getTime()
                        bValue = new Date(b.requestedDate).getTime()
                        break
                    case 'paymentMethod':
                        aValue = a.paymentMethod || ''
                        bValue = b.paymentMethod || ''
                        break
                    case 'planType':
                        aValue = a.account?.accountType || ''
                        bValue = b.account?.accountType || ''
                        break
                    default:
                        return 0
                }

                if (sortDirection === 'asc') {
                    return aValue > bValue ? 1 : -1
                } else {
                    return aValue < bValue ? 1 : -1
                }
            })
        }

        return filtered
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "Approved":
                return <Badge variant="outline" className="bg-green-100 text-green-800">Approved</Badge>
            case "Pending":
                return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Pending</Badge>
            case "Rejected":
                return <Badge variant="outline" className="bg-red-100 text-red-800">Rejected</Badge>
            default:
                return <Badge variant="outline">{status}</Badge>
        }
    }


    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            // Validate file type
            const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'application/pdf']
            if (!validTypes.includes(file.type)) {
                toast.error('Only images (JPEG, PNG, GIF) and PDF files are allowed')
                return
            }

            // Validate file size (5MB)
            if (file.size > 5 * 1024 * 1024) {
                toast.error('File size must be less than 5MB')
                return
            }

            setProofDocument(file)

            // Create preview for images
            if (file.type.startsWith('image/')) {
                const reader = new FileReader()
                reader.onloadend = () => {
                    setFilePreview(reader.result as string)
                }
                reader.readAsDataURL(file)
            } else {
                setFilePreview(null)
            }
        }
    }

    const handleRemoveFile = () => {
        setProofDocument(null)
        setFilePreview(null)
    }

    const resetApprovalForm = () => {
        setUtrNumber("")
        setPaymentDate("")
        setProofDocument(null)
        setFilePreview(null)
        setSelectedWithdrawal(null)
    }

    // Update the handleApprove function
    const handleApprove = async (withdrawalId: string) => {
        if (!utrNumber.trim()) {
            toast.error('UTR number is required')
            return
        }
        if (!paymentDate) {
            toast.error('Payment date is required')
            return
        }
        // if (!proofDocument) {
        //     toast.error('Payment proof document is required')
        //     return
        // }

        try {
            setProcessingWithdrawals(prev => new Set(prev).add(withdrawalId))
            setIsApproving(true)

            await withdrawalService.approveWithdrawal(withdrawalId, {
                remarks: approvalRemarks,
                utrNumber,
                paymentDate,
                // proofDocument
            })

            setWithdrawals(prev =>
                prev.map(w =>
                    w._id === withdrawalId
                        ? { ...w, status: 'Approved', approvedDate: new Date().toISOString(), remarks: approvalRemarks }
                        : w
                )
            )

            setApprovalDialogOpen(false)
            resetApprovalForm()
            toast.success('Withdrawal approved successfully')
        } catch (error) {
            const err = error as any;
            console.error('Error approving withdrawal:', error)
            toast.error('Failed to approve withdrawal: ' + (err.response?.data?.message || ''))
        } finally {
            setIsApproving(false)
            setProcessingWithdrawals(prev => {
                const newSet = new Set(prev)
                newSet.delete(withdrawalId)
                return newSet
            })
        }
    }

    const handleReject = async (withdrawalId: string) => {
        if (!rejectRemarks.trim()) {
            alert('Remarks are required for rejection')
            return
        }

        try {
            setProcessingWithdrawals(prev => new Set(prev).add(withdrawalId))
            setIsRejecting(true)
            await withdrawalService.rejectWithdrawal(withdrawalId, {
                remarks: rejectRemarks
            })

            // Update only the specific withdrawal in the state
            setWithdrawals(prev =>
                prev.map(w =>
                    w._id === withdrawalId
                        ? { ...w, status: 'Rejected', rejectedDate: new Date().toISOString(), remarks: rejectRemarks }
                        : w
                )
            )

            setRejectDialogOpen(false)
            setRejectRemarks("")

            // Show success message
            toast.error('Withdrawal rejected')
        } catch (error) {
            console.error('Error rejecting withdrawal:', error)
            toast.error('Failed to reject withdrawal')
        } finally {
            setIsRejecting(false)
            setProcessingWithdrawals(prev => {
                const newSet = new Set(prev)
                newSet.delete(withdrawalId)
                return newSet
            })
        }
    }

    const handleViewDetails = (withdrawal: Withdrawal) => {
        setIsViewingDetails(true)
        // Use setTimeout to prevent UI blocking
        setTimeout(() => {
            setSelectedWithdrawal(withdrawal)
            setDetailsOpen(true)
            setIsViewingDetails(false)
        }, 0)
    }

    const handleExport = (format: string) => {
        try {
            const filteredData = filterWithdrawals().map(w => ({
                ...w,
                account: {
                    ...w.account,
                    // Provide a default balance if missing (e.g., 0)
                    balance: (w.account as any).balance ?? 0,
                }
            }))
            withdrawalService.exportWithdrawals(filteredData, format)
            toast.success(`Withdrawals exported as ${format.toUpperCase()} successfully`)
        } catch (error) {
            console.error(`Error exporting as ${format}:`, error)
            toast.error(`Failed to export as ${format}`)
        }
    }

    const paginateWithdrawals = (items: Withdrawal[]) => {
        const indexOfLastItem = currentPage * itemsPerPage
        const indexOfFirstItem = indexOfLastItem - itemsPerPage
        return items.slice(indexOfFirstItem, indexOfLastItem)
    }

    const PaymentDetailsDialog = ({ withdrawal }: { withdrawal: Withdrawal | null }) => {
        if (!withdrawal) return null

        const bankDetails = withdrawal.bankDetails
        const eWalletDetails = withdrawal.eWalletDetails

        return (
            <Dialog open={paymentDetailsOpen} onOpenChange={setPaymentDetailsOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Payment Details</DialogTitle>
                        <DialogDescription>
                            {withdrawal.paymentMethod} details for withdrawal #{withdrawal._id}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        {withdrawal.paymentMethod === 'bank' && bankDetails ? (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium">Bank Name</p>
                                        <p className="text-sm text-gray-600">{bankDetails.bankName}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Account Holder Name</p>
                                        <p className="text-sm text-gray-600">{bankDetails.accountHolderName}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Account Number</p>
                                        <p className="text-sm text-gray-600">{bankDetails.accountNumber}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">IFSC Code</p>
                                        <p className="text-sm text-gray-600">{bankDetails.ifscCode}</p>
                                    </div>
                                </div>
                            </>
                        ) : eWalletDetails ? (
                            <>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-sm font-medium">Wallet Type</p>
                                        <p className="text-sm text-gray-600">{eWalletDetails.type.toUpperCase()}</p>
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium">Wallet ID</p>
                                        <p className="text-sm text-gray-600 break-all">{eWalletDetails.walletId}</p>
                                    </div>

                                </div>
                            </>
                        ) : (
                            <p className="text-sm text-gray-600">No payment details available</p>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        )
    }

    const DetailsDialog = ({ withdrawal }: { withdrawal: Withdrawal | null }) => {
        if (!withdrawal) return null

        return (
            <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
                <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle className="text-lg">Withdrawal Details</DialogTitle>
                        <DialogDescription className="text-sm">
                            Complete information for withdrawal #{withdrawal._id}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-3">
                        {/* User & Account Details */}
                        <div className="grid grid-cols-2 gap-3 text-xs">
                            <div>
                                <p className="font-medium text-gray-700">User Name</p>
                                <p className="text-gray-600">{`${withdrawal.user.firstname} ${withdrawal.user.lastname}`}</p>
                            </div>
                            <div>
                                <p className="font-medium text-gray-700">Email</p>
                                <p className="text-gray-600 truncate">{withdrawal.user.email}</p>
                            </div>
                            <div>
                                <p className="font-medium text-gray-700">Mt5Account</p>
                                <p className="text-gray-600">{withdrawal.account.mt5Account}</p>
                            </div>
                            <div>
                                <p className="font-medium text-gray-700">Withdrawal Amount</p>
                                <p className="text-gray-600 font-semibold">${withdrawal.amount.toLocaleString()}</p>
                            </div>
                            {withdrawal.processingFee && (
                                <div>
                                    <p className="font-medium text-gray-700">Processing Fee</p>
                                    <p className="text-red-600">-${withdrawal.processingFee.toLocaleString()}</p>
                                </div>
                            )}
                            {withdrawal.amountToReceive && (
                                <div>
                                    <p className="font-medium text-gray-700">Amount to Receive</p>
                                    <p className="text-green-600 font-semibold">${withdrawal.amountToReceive.toLocaleString()}</p>
                                </div>
                            )}
                            <div>
                                <p className="font-medium text-gray-700">Plan Type</p>
                                <p className="text-gray-600">{withdrawal.account.accountType}</p>
                            </div>
                            <div>
                                <p className="font-medium text-gray-700">Payment Method</p>
                                <p className="text-gray-600">{withdrawal.paymentMethod.toUpperCase()}</p>
                            </div>
                            <div>
                                <p className="font-medium text-gray-700">Status</p>
                                {getStatusBadge(withdrawal.status)}
                            </div>
                            <div>
                                <p className="font-medium text-gray-700">Requested Date</p>
                                <p className="text-gray-600">{formatDate(withdrawal.requestedDate)}</p>
                            </div>
                            {withdrawal.approvedDate && (
                                <div>
                                    <p className="font-medium text-gray-700">Approved Date</p>
                                    <p className="text-gray-600">{formatDate(withdrawal.approvedDate)}</p>
                                </div>
                            )}
                            {withdrawal.rejectedDate && (
                                <div>
                                    <p className="font-medium text-gray-700">Rejected Date</p>
                                    <p className="text-gray-600">{formatDate(withdrawal.rejectedDate)}</p>
                                </div>
                            )}
                            {withdrawal.remarks && (
                                <div className="col-span-2">
                                    <p className="font-medium text-gray-700">Remarks</p>
                                    <p className="text-gray-600">{withdrawal.remarks}</p>
                                </div>
                            )}
                        </div>

                        {/* Payment Proof Section - NEW */}
                        {withdrawal.paymentProof && withdrawal.status === 'Approved' && (
                            <div className="border-t pt-3">
                                <h4 className="font-semibold text-sm mb-2">Payment Proof</h4>
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                    {withdrawal.paymentProof.utrNumber && (
                                        <div>
                                            <p className="font-medium text-gray-700">UTR Number</p>
                                            <p className="text-gray-600">{withdrawal.paymentProof.utrNumber}</p>
                                        </div>
                                    )}
                                    {withdrawal.paymentProof.paymentDate && (
                                        <div>
                                            <p className="font-medium text-gray-700">Payment Date</p>
                                            <p className="text-gray-600">{formatDate(withdrawal.paymentProof.paymentDate)}</p>
                                        </div>
                                    )}
                                    {withdrawal.paymentProof.proofDocument && (
                                        <div className="col-span-2">
                                            <p className="font-medium text-gray-700 mb-1">Proof Document</p>
                                            <div className="flex items-center gap-2 p-2 bg-gray-50 rounded border">
                                                <FileText className="h-4 w-4 text-gray-500" />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-gray-600 truncate text-xs">
                                                        {withdrawal.paymentProof.proofDocument.filename}
                                                    </p>
                                                    <p className="text-gray-500 text-[10px]">
                                                        {withdrawal.paymentProof.proofDocument.fileType}
                                                    </p>
                                                </div>
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    className="h-7 text-xs"
                                                    onClick={() => window.open(`${API_URL}${withdrawal.paymentProof?.proofDocument?.fileUrl}`, '_blank')}
                                                >
                                                    View
                                                </Button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Payment Details Section */}
                        <div className="border-t pt-3">
                            <h4 className="font-semibold text-sm mb-2">Payment Details</h4>
                            {withdrawal.paymentMethod === 'bank' && withdrawal.bankDetails ? (
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                    <div>
                                        <p className="font-medium text-gray-700">Bank Name</p>
                                        <p className="text-gray-600">{withdrawal.bankDetails.bankName}</p>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-700">Account Holder Name</p>
                                        <p className="text-gray-600">{withdrawal.bankDetails.accountHolderName}</p>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-700">Account Number</p>
                                        <p className="text-gray-600">{withdrawal.bankDetails.accountNumber}</p>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-700">IFSC Code</p>
                                        <p className="text-gray-600">{withdrawal.bankDetails.ifscCode}</p>
                                    </div>
                                </div>
                            ) : withdrawal.eWalletDetails ? (
                                <div className="grid grid-cols-2 gap-3 text-xs">
                                    <div>
                                        <p className="font-medium text-gray-700">Wallet Type</p>
                                        <p className="text-gray-600">{withdrawal.eWalletDetails.type.toUpperCase()}</p>
                                    </div>
                                    <div>
                                        <p className="font-medium text-gray-700">Wallet ID</p>
                                        <p className="text-gray-600">{withdrawal.eWalletDetails.walletId}</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-gray-600 text-xs">No payment details available</p>
                            )}
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        )
    }

    return (
        <div className="space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Withdrawal List</CardTitle>
                    <CardDescription>Manage and view all withdrawal requests</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col space-y-4">
                        {/* Search and filters */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <div className="relative flex-1">
                                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                                <Input
                                    type="search"
                                    placeholder="Search by name, email, or account..."
                                    className="pl-8"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" className="flex gap-1">
                                            <Filter className="h-4 w-4" />
                                            Filters
                                            <ChevronDown className="h-4 w-4" />
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-[320px]">
                                        <DropdownMenuLabel>Filter by</DropdownMenuLabel>
                                        <DropdownMenuSeparator />

                                        <div className="p-2">
                                            <p className="text-xs font-medium mb-1">Status</p>
                                            <Select value={selectedStatus || "all"} onValueChange={(value) => {
                                                setSelectedStatus(value === "all" ? null : value);
                                            }}>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="All Status" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Status</SelectItem>
                                                    {statusOptions.map(status => (
                                                        <SelectItem key={status} value={status}>{status}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="p-2">
                                            <p className="text-xs font-medium mb-1">Payment Method</p>
                                            <Select value={selectedPaymentMethod || ""} onValueChange={setSelectedPaymentMethod}>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="All Methods" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Methods</SelectItem>
                                                    {paymentMethodOptions.map(method => (
                                                        <SelectItem key={method} value={method}>{method}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="p-2">
                                            <p className="text-xs font-medium mb-1">Plan Type</p>
                                            <Select value={selectedPlanType || ""} onValueChange={setSelectedPlanType}>
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="All Plans" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="all">All Plans</SelectItem>
                                                    {planTypeOptions.map(plan => (
                                                        <SelectItem key={plan} value={plan}>{plan}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                        </div>

                                        <div className="p-2">
                                            <p className="text-xs font-medium mb-1">Date Range</p>
                                            <div className="grid grid-cols-2 gap-2">
                                                <Input
                                                    type="date"
                                                    value={startDate || ""}
                                                    onChange={(e) => setStartDate(e.target.value)}
                                                    placeholder="Start Date"

                                                />
                                                <Input
                                                    type="date"
                                                    value={endDate || ""}
                                                    onChange={(e) => setEndDate(e.target.value)}
                                                    placeholder="End Date"
                                                />
                                            </div>
                                        </div>

                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem onClick={() => {
                                            setSelectedStatus(null)
                                            setSelectedPaymentMethod(null)
                                            setSelectedPlanType(null)
                                            setStartDate(null)
                                            setEndDate(null)
                                        }}>
                                            <X className="mr-2 h-4 w-4" />
                                            Reset Filters
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline">
                                            <Download className="mr-2 h-4 w-4" />
                                            Export
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent>
                                        <DropdownMenuItem onClick={() => handleExport('pdf')}>
                                            Export as PDF
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleExport('excel')}>
                                            Export as Excel
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleExport('csv')}>
                                            Export as CSV
                                        </DropdownMenuItem>
                                        <DropdownMenuItem onClick={() => handleExport('docx')}>
                                            Export as DOCX
                                        </DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>

                        {/* Applied filters */}
                        {(selectedStatus || selectedPaymentMethod || selectedPlanType || startDate || endDate) && (
                            <div className="flex flex-wrap gap-2">
                                {selectedStatus && (
                                    <Badge variant="secondary" className="flex items-center gap-1">
                                        Status: {selectedStatus}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-4 w-4 ml-1 p-0"
                                            onClick={() => setSelectedStatus(null)}
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </Badge>
                                )}
                                {selectedPaymentMethod && (
                                    <Badge variant="secondary" className="flex items-center gap-1">
                                        Payment: {selectedPaymentMethod}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-4 w-4 ml-1 p-0"
                                            onClick={() => setSelectedPaymentMethod(null)}
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </Badge>
                                )}
                                {selectedPlanType && (
                                    <Badge variant="secondary" className="flex items-center gap-1">
                                        Plan: {selectedPlanType}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-4 w-4 ml-1 p-0"
                                            onClick={() => setSelectedPlanType(null)}
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </Badge>
                                )}
                                {startDate && endDate && (
                                    <Badge variant="secondary" className="flex items-center gap-1">
                                        Date: {startDate} to {endDate}
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-4 w-4 ml-1 p-0"
                                            onClick={() => {
                                                setStartDate(null)
                                                setEndDate(null)
                                            }}
                                        >
                                            <X className="h-3 w-3" />
                                        </Button>
                                    </Badge>
                                )}
                                <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => {
                                    setSelectedStatus(null)
                                    setSelectedPaymentMethod(null)
                                    setSelectedPlanType(null)
                                    setStartDate(null)
                                    setEndDate(null)
                                }}>
                                    Clear All
                                </Button>
                            </div>
                        )}

                        {/* Table */}
                        {loading ? (
                            <div className="flex justify-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
                            </div>
                        ) : filterWithdrawals().length === 0 ? (
                            <div className="text-center py-8 text-muted-foreground">
                                No withdrawals found
                            </div>
                        ) : (
                            <div className="w-full">
                                {/* Desktop Table */}
                                <div className="hidden md:block rounded-md border overflow-x-auto">
                                    <Table className="w-full">
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>User</TableHead>
                                                <TableHead>Account</TableHead>
                                                <TableHead>
                                                    <Button
                                                        variant="ghost"
                                                        onClick={() => handleSort('amount')}
                                                        className="flex items-center p-0 h-auto font-medium"
                                                    >
                                                        Requested
                                                        {sortField === 'amount' ?
                                                            (sortDirection === 'asc' ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />) :
                                                            <ArrowUp className="h-3 w-3 ml-1 opacity-30" />
                                                        }
                                                    </Button>
                                                </TableHead>
                                                <TableHead className="text-center">Fee</TableHead>
                                                <TableHead className="text-center">Net Amount</TableHead>
                                                <TableHead>
                                                    <Button
                                                        variant="ghost"
                                                        onClick={() => handleSort('planType')}
                                                        className="flex items-center p-0 h-auto font-medium"
                                                    >
                                                        Plan
                                                        {sortField === 'planType' ?
                                                            (sortDirection === 'asc' ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />) :
                                                            <ArrowUp className="h-3 w-3 ml-1 opacity-30" />
                                                        }
                                                    </Button>
                                                </TableHead>
                                                <TableHead>
                                                    <Button
                                                        variant="ghost"
                                                        onClick={() => handleSort('paymentMethod')}
                                                        className="flex items-center p-0 h-auto font-medium"
                                                    >
                                                        Payment
                                                        {sortField === 'paymentMethod' ?
                                                            (sortDirection === 'asc' ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />) :
                                                            <ArrowUp className="h-3 w-3 ml-1 opacity-30" />
                                                        }
                                                    </Button>
                                                </TableHead>
                                                <TableHead>Details</TableHead>
                                                <TableHead>
                                                    <Button
                                                        variant="ghost"
                                                        onClick={() => handleSort('date')}
                                                        className="flex items-center p-0 h-auto font-medium"
                                                    >
                                                        Date
                                                        {sortField === 'date' ?
                                                            (sortDirection === 'asc' ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />) :
                                                            <ArrowUp className="h-3 w-3 ml-1 opacity-30" />
                                                        }
                                                    </Button>
                                                </TableHead>
                                                <TableHead>
                                                    <Button
                                                        variant="ghost"
                                                        onClick={() => handleSort('status')}
                                                        className="flex items-center p-0 h-auto font-medium"
                                                    >
                                                        Status
                                                        {sortField === 'status' ?
                                                            (sortDirection === 'asc' ? <ArrowUp className="h-3 w-3 ml-1" /> : <ArrowDown className="h-3 w-3 ml-1" />) :
                                                            <ArrowUp className="h-3 w-3 ml-1 opacity-30" />
                                                        }
                                                    </Button>
                                                </TableHead>
                                                <TableHead>Action</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {paginateWithdrawals(filterWithdrawals()).map((withdrawal) => (
                                                <TableRow key={withdrawal._id}>
                                                    <TableCell>
                                                        <div className="flex items-center gap-2">
                                                            <Avatar className="h-8 w-8 flex-shrink-0">
                                                                <AvatarImage src={withdrawal.user?.avatar} alt={`${withdrawal.user?.firstname || ''} ${withdrawal.user?.lastname || ''}`} />
                                                                <AvatarFallback className="text-xs">
                                                                    {withdrawal.user?.firstname?.charAt(0).toUpperCase() || '?'}
                                                                </AvatarFallback>
                                                            </Avatar>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="font-medium text-sm truncate">
                                                                    {`${withdrawal.user.firstname.charAt(0).toUpperCase() + withdrawal.user.firstname.slice(1).toLowerCase()} ${withdrawal.user.lastname.charAt(0).toUpperCase() + withdrawal.user.lastname.slice(1).toLowerCase()}`}
                                                                </div>
                                                                <div className="text-xs text-muted-foreground truncate">{withdrawal.user.email}</div>
                                                            </div>
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm font-mono">{withdrawal.account.mt5Account}</div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm font-medium text-center">
                                                            ${withdrawal.amount.toLocaleString()}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm text-center text-red-600">
                                                            -${(withdrawal.processingFee || 0).toLocaleString()}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm font-semibold text-center text-green-600">
                                                            ${(withdrawal.amountToReceive || withdrawal.amount).toLocaleString()}
                                                        </div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm text-center">{withdrawal.account.accountType}</div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm text-center">{withdrawal.paymentMethod.toUpperCase()}</div>
                                                    </TableCell>
                                                    <TableCell>
                                                        <Button
                                                            variant="ghost"
                                                            size="icon"
                                                            className="h-7 w-7"
                                                            onClick={() => {
                                                                setSelectedWithdrawal(withdrawal)
                                                                setPaymentDetailsOpen(true)
                                                            }}
                                                        >
                                                            <FileText className="h-3 w-3" />
                                                        </Button>
                                                    </TableCell>
                                                    <TableCell>
                                                        <div className="text-sm">{formatDate(withdrawal.requestedDate)}</div>
                                                    </TableCell>
                                                    <TableCell>{getStatusBadge(withdrawal.status)}</TableCell>
                                                    <TableCell>
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-7 w-7">
                                                                    <MoreHorizontal className="h-3 w-3" />
                                                                    <span className="sr-only">Open menu</span>
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem onClick={() => {
                                                                    handleViewDetails(withdrawal)
                                                                }} disabled={isViewingDetails}>
                                                                    {isViewingDetails ? (
                                                                        <>Loading...</>
                                                                    ) : (
                                                                        <>
                                                                            <Eye className="mr-2 h-4 w-4" />
                                                                            View Details
                                                                        </>
                                                                    )}
                                                                </DropdownMenuItem>
                                                                {withdrawal.status === "Pending" && (
                                                                    <>
                                                                        <DropdownMenuSeparator />
                                                                        <DropdownMenuItem
                                                                            className="text-green-600"
                                                                            onClick={() => {
                                                                                setSelectedWithdrawal(withdrawal)
                                                                                setApprovalDialogOpen(true)
                                                                            }}
                                                                            disabled={processingWithdrawals.has(withdrawal._id)}
                                                                        >
                                                                            {isApproving ? (
                                                                                <>Loading...</>
                                                                            ) : (
                                                                                <>
                                                                                    <ThumbsUp className="mr-2 h-4 w-4" />
                                                                                    Approve
                                                                                </>
                                                                            )}
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem
                                                                            className="text-red-600"
                                                                            onClick={() => {
                                                                                setSelectedWithdrawal(withdrawal)
                                                                                setRejectDialogOpen(true)
                                                                            }}
                                                                            disabled={isRejecting}
                                                                        >
                                                                            <ThumbsDown className="mr-2 h-4 w-4" />
                                                                            Reject
                                                                        </DropdownMenuItem>
                                                                    </>
                                                                )}
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </TableCell>
                                                </TableRow>
                                            ))}
                                        </TableBody>
                                    </Table>
                                </div>

                                {/* Mobile Card View */}
                                <div className="md:hidden space-y-4">
                                    {paginateWithdrawals(filterWithdrawals()).map((withdrawal) => (
                                        <Card key={withdrawal._id} className="p-4">
                                            <div className="space-y-3">
                                                {/* User Info */}
                                                <div className="flex items-center gap-3">
                                                    <Avatar className="h-10 w-10">
                                                        <AvatarImage src={withdrawal.user.avatar} alt={`${withdrawal.user.firstname} ${withdrawal.user.lastname}`} />
                                                        <AvatarFallback>
                                                            {withdrawal.user && withdrawal.user.firstname
                                                                ? withdrawal.user.firstname.charAt(0)
                                                                : '?'}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex-1 min-w-0">
                                                        <div className="font-medium truncate">{`${withdrawal.user.firstname} ${withdrawal.user.lastname}`}</div>
                                                        <div className="text-sm text-muted-foreground truncate">{withdrawal.user.email}</div>
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        {getStatusBadge(withdrawal.status)}
                                                        <DropdownMenu>
                                                            <DropdownMenuTrigger asChild>
                                                                <Button variant="ghost" size="icon" className="h-8 w-8">
                                                                    <MoreHorizontal className="h-4 w-4" />
                                                                </Button>
                                                            </DropdownMenuTrigger>
                                                            <DropdownMenuContent align="end">
                                                                <DropdownMenuItem onClick={() => handleViewDetails(withdrawal)} disabled={isViewingDetails}>
                                                                    {isViewingDetails ? (
                                                                        <>Loading...</>
                                                                    ) : (
                                                                        <>
                                                                            <Eye className="mr-2 h-4 w-4" />
                                                                            View Details
                                                                        </>
                                                                    )}
                                                                </DropdownMenuItem>
                                                                {withdrawal.status === "Pending" && (
                                                                    <>
                                                                        <DropdownMenuSeparator />
                                                                        <DropdownMenuItem
                                                                            className="text-green-600"
                                                                            onClick={() => {
                                                                                setSelectedWithdrawal(withdrawal)
                                                                                setApprovalDialogOpen(true)
                                                                            }}
                                                                            disabled={processingWithdrawals.has(withdrawal._id)}
                                                                        >
                                                                            {processingWithdrawals.has(withdrawal._id) ? (
                                                                                <>Processing...</>
                                                                            ) : (
                                                                                <>
                                                                                    <ThumbsUp className="mr-2 h-4 w-4" />
                                                                                    Approve
                                                                                </>
                                                                            )}
                                                                        </DropdownMenuItem>
                                                                        <DropdownMenuItem
                                                                            className="text-red-600"
                                                                            onClick={() => {
                                                                                setSelectedWithdrawal(withdrawal)
                                                                                setRejectDialogOpen(true)
                                                                            }}
                                                                            disabled={processingWithdrawals.has(withdrawal._id)}
                                                                        >
                                                                            <ThumbsDown className="mr-2 h-4 w-4" />
                                                                            Reject
                                                                        </DropdownMenuItem>
                                                                    </>
                                                                )}
                                                            </DropdownMenuContent>
                                                        </DropdownMenu>
                                                    </div>
                                                </div>

                                                {/* Details Grid */}
                                                <div className="grid grid-cols-2 gap-3 text-sm">
                                                    <div>
                                                        <div className="text-muted-foreground">Account</div>
                                                        <div className="font-medium font-mono">{withdrawal.account.mt5Account}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted-foreground">Requested Amount</div>
                                                        <div className="font-medium text-lg">${withdrawal.amount.toLocaleString()}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted-foreground">Processing Fee</div>
                                                        <div className="font-medium text-red-600">-${(withdrawal.processingFee || 0).toLocaleString()}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted-foreground">Net Amount</div>
                                                        <div className="font-semibold text-green-600">${(withdrawal.amountToReceive || withdrawal.amount).toLocaleString()}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted-foreground">Plan Type</div>
                                                        <div className="font-medium">{withdrawal.account.accountType}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted-foreground">Payment Method</div>
                                                        <div className="font-medium">{withdrawal.paymentMethod}</div>
                                                    </div>
                                                    <div>
                                                        <div className="text-muted-foreground">Requested</div>
                                                        <div className="font-medium">{formatDate(withdrawal.requestedDate)}</div>
                                                    </div>
                                                </div>

                                                {/* Action Buttons */}
                                                <div className="flex justify-between items-center pt-2 border-t">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => {
                                                            setSelectedWithdrawal(withdrawal)
                                                            setPaymentDetailsOpen(true)
                                                        }}
                                                    >
                                                        <FileText className="h-4 w-4 mr-2" />
                                                        Payment Details
                                                    </Button>
                                                </div>
                                            </div>
                                        </Card>
                                    ))}
                                </div>
                            </div>
                        )}
                        {/* Pagination */}
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 p-4 border-t bg-muted/20">
                            {/* Results Info */}
                            <div className="text-sm text-muted-foreground order-2 sm:order-1">
                                Showing {filterWithdrawals().length === 0 ? 0 : ((currentPage - 1) * itemsPerPage) + 1} to{' '}
                                {Math.min(currentPage * itemsPerPage, filterWithdrawals().length)} of{' '}
                                {filterWithdrawals().length} results
                            </div>

                            {/* Pagination Controls */}
                            <div className="flex items-center gap-2 order-1 sm:order-2">
                                {/* Items Per Page */}
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground hidden sm:inline">Show</span>
                                    <Select
                                        value={itemsPerPage.toString()}
                                        onValueChange={(value) => {
                                            setItemsPerPage(Number(value))
                                            setCurrentPage(1)
                                        }}
                                    >
                                        <SelectTrigger className="w-[70px] h-8">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="5">5</SelectItem>
                                            <SelectItem value="10">10</SelectItem>
                                            <SelectItem value="20">20</SelectItem>
                                            <SelectItem value="50">50</SelectItem>
                                            <SelectItem value="100">100</SelectItem>
                                        </SelectContent>
                                    </Select>
                                    <span className="text-sm text-muted-foreground hidden sm:inline">per page</span>
                                </div>

                                {/* Page Navigation */}
                                <div className="flex items-center gap-1 ml-4">
                                    {/* First Page */}
                                    {/* <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(1)}
                                        disabled={currentPage === 1}
                                        className="h-8 w-8 p-0 hidden sm:inline-flex"
                                    >
                                        ⏮
                                    </Button> */}

                                    {/* Previous Page */}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                                        disabled={currentPage === 1}
                                        className="h-8 w-10 p-0"
                                    >
                                        Prev
                                    </Button>

                                    {/* Page Numbers */}
                                    <div className="flex items-center gap-1">
                                        {(() => {
                                            const totalPages = Math.ceil(filterWithdrawals().length / itemsPerPage) || 1;
                                            const pages = [];

                                            if (totalPages <= 7) {
                                                // Show all pages if 7 or fewer
                                                for (let i = 1; i <= totalPages; i++) {
                                                    pages.push(i);
                                                }
                                            } else {
                                                // Smart pagination for more than 7 pages
                                                if (currentPage <= 4) {
                                                    // Near the beginning
                                                    pages.push(1, 2, 3, 4, 5, '...', totalPages);
                                                } else if (currentPage >= totalPages - 3) {
                                                    // Near the end
                                                    pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages);
                                                } else {
                                                    // In the middle
                                                    pages.push(1, '...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages);
                                                }
                                            }

                                            return pages.map((page, index) => (
                                                page === '...' ? (
                                                    <span key={`ellipsis-${index}`} className="px-2 py-1 text-sm text-muted-foreground hidden sm:inline">
                                                        ...
                                                    </span>
                                                ) : (
                                                    <Button
                                                        key={page}
                                                        variant={currentPage === page ? "default" : "outline"}
                                                        size="sm"
                                                        onClick={() => setCurrentPage(page as number)}
                                                        className={`h-8 w-8 p-0 ${currentPage === page ? 'bg-primary text-primary-foreground' : ''} ${
                                                            // Hide some page numbers on mobile
                                                            (page !== 1 && page !== totalPages && page !== currentPage) ? 'hidden sm:inline-flex' : ''
                                                            }`}
                                                    >
                                                        {page}
                                                    </Button>
                                                )
                                            ));
                                        })()}
                                    </div>

                                    {/* Next Page */}
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage((prev) => Math.min(prev + 1, Math.ceil(filterWithdrawals().length / itemsPerPage)))}
                                        disabled={currentPage >= Math.ceil(filterWithdrawals().length / itemsPerPage)}
                                        className="h-8 w-10 p-0"
                                    >
                                        Next
                                    </Button>

                                    {/* Last Page */}
                                    {/* <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(Math.ceil(filterWithdrawals().length / itemsPerPage))}
                                        disabled={currentPage >= Math.ceil(filterWithdrawals().length / itemsPerPage)}
                                        className="h-8 w-8 p-0 hidden sm:inline-flex"
                                    >
                                        ⏭
                                    </Button> */}
                                </div>
                            </div>

                            {/* Mobile Page Info */}
                            <div className="text-sm text-muted-foreground sm:hidden order-3">
                                Page {currentPage} of {Math.ceil(filterWithdrawals().length / itemsPerPage) || 1}
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            {/* Payment Details Dialog */}
            <PaymentDetailsDialog withdrawal={selectedWithdrawal} />

            {/* Full Details Dialog */}
            <DetailsDialog withdrawal={selectedWithdrawal} />


            {/* Approve Dialog */}
            {approvalDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-black/50 backdrop-blur-sm"
                        onClick={() => {
                            setApprovalDialogOpen(false)
                            resetApprovalForm()
                        }}
                    />
                    {/* Dialog */}
                    <div className="fixed left-[50%] top-[50%] z-50 translate-x-[-50%] translate-y-[-50%] w-full max-w-md animate-in fade-in zoom-in-95 px-4">
                        <div className="bg-card rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                            {/* Header */}
                            <div className="p-6 pb-4 border-b border-gray-200 dark:border-gray-700">
                                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                                    Approve Withdrawal
                                </h2>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                    Enter payment proof details to approve this withdrawal
                                </p>
                            </div>
                            {/* Content */}
                            <div className="p-6 space-y-4">
                                {/* UTR Number */}
                                <div>
                                    <label className="text-sm font-medium text-gray-900 dark:text-gray-100 block mb-1">
                                        UTR/Transaction Number *
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter UTR or transaction number"
                                        value={utrNumber}
                                        onChange={(e) => setUtrNumber(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
                                    />
                                </div>
                                {/* Payment Date */}
                                <div>
                                    <label className="text-sm font-medium text-gray-900 dark:text-gray-100 block mb-1">
                                        Payment Date & Time *
                                    </label>
                                    <input
                                        type="datetime-local"
                                        value={paymentDate}
                                        onChange={(e) => setPaymentDate(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 focus:border-transparent"
                                    />
                                </div>
                                {/* File Upload */}
                                <div>
                                    <label className="text-sm font-medium text-gray-900 dark:text-gray-100 block mb-1">
                                        Payment Proof (Image/PDF) (optional)
                                    </label>
                                    {!proofDocument ? (
                                        <div>
                                            <input
                                                type="file"
                                                accept="image/*,.pdf"
                                                onChange={handleFileChange}
                                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-background text-gray-900 dark:text-gray-100 file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-sm file:font-medium file:bg-blue-50 dark:file:bg-blue-900/30 file:text-blue-700 dark:file:text-blue-400 hover:file:bg-blue-100 dark:hover:file:bg-blue-900/50 file:cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400"
                                            />
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                Max size: 5MB. Formats: JPEG, PNG, GIF, PDF
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700/50">
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                                    {filePreview ? (
                                                        <img
                                                            src={filePreview}
                                                            alt="Preview"
                                                            className="h-10 w-10 object-cover rounded border border-gray-200 dark:border-gray-600"
                                                        />
                                                    ) : (
                                                        <FileText className="h-10 w-10 text-gray-400 dark:text-gray-500" />
                                                    )}
                                                    <div className="flex-1 min-w-0">
                                                        <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                                            {proofDocument.name}
                                                        </p>
                                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                                            {(proofDocument.size / 1024).toFixed(2)} KB
                                                        </p>
                                                    </div>
                                                </div>
                                                <button
                                                    onClick={handleRemoveFile}
                                                    className="h-8 w-8 flex items-center justify-center rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-600 dark:text-gray-400 flex-shrink-0 transition-colors"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                            {/* Footer */}
                            <div className="p-6 pt-4 border-t border-gray-200 dark:border-gray-700 flex justify-end gap-2">
                                <button
                                    onClick={() => {
                                        setApprovalDialogOpen(false)
                                        resetApprovalForm()
                                    }}
                                    disabled={isApproving}
                                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-background border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => selectedWithdrawal && handleApprove(selectedWithdrawal._id)}
                                    disabled={!utrNumber.trim() || !paymentDate || isApproving}
                                    className="px-4 py-2 text-sm font-medium text-white bg-blue-600 dark:bg-blue-500 rounded-md hover:bg-blue-700 dark:hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-400 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {isApproving ? 'Processing...' : 'Submit & Approve'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Reject Dialog */}
            {rejectDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center">
                    {/* Backdrop */}
                    <div
                        className="fixed inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm"
                        onClick={() => {
                            setRejectDialogOpen(false)
                            setRejectRemarks("")
                        }}
                    />
                    {/* Dialog Content */}
                    <div className="relative bg-card rounded-lg shadow-lg w-full max-w-md mx-4 p-6 z-50">
                        {/* Close Button */}
                        <button
                            onClick={() => {
                                setRejectDialogOpen(false)
                                setRejectRemarks("")
                            }}
                            className="absolute right-4 top-4 rounded-sm opacity-70 hover:opacity-100 transition-opacity text-gray-500 dark:text-gray-400"
                        >
                            <X className="h-4 w-4" />
                        </button>
                        {/* Header */}
                        <div className="mb-4">
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                                Reject Withdrawal
                            </h2>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                Please provide a reason for rejecting this withdrawal. This will be recorded in the system.
                            </p>
                        </div>
                        {/* Textarea */}
                        <div className="my-4">
                            <textarea
                                placeholder="Enter rejection reason (required)"
                                value={rejectRemarks}
                                onChange={(e) => setRejectRemarks(e.target.value)}
                                className="w-full min-h-[100px] px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none bg-background text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-gray-500"
                            />
                        </div>
                        {/* Footer Buttons */}
                        <div className="flex justify-end gap-3 mt-6">
                            <button
                                onClick={() => {
                                    setRejectDialogOpen(false)
                                    setRejectRemarks("")
                                }}
                                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors text-gray-700 dark:text-gray-300"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => selectedWithdrawal && handleReject(selectedWithdrawal._id)}
                                disabled={!rejectRemarks.trim() || isRejecting}
                                className="px-4 py-2 bg-red-600 dark:bg-red-700 text-white rounded-md hover:bg-red-700 dark:hover:bg-red-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                {isRejecting ? 'Processing...' : 'Reject Withdrawal'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    )
}

export default WithdrawalsPage