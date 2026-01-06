// Frontend/src/pages/client/Partner/IBWithdrawal.tsx
import { useState, useEffect } from 'react';
import axios from 'axios';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
    DollarSign,
    CreditCard,
    Wallet,
    History,
    AlertCircle,
    CheckCircle,
    Clock,
    X,
    Banknote,
    Building2,
    Loader
} from "lucide-react";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';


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
    availableBalance: number;
    hasPendingWithdrawal: boolean;
    profileIncomplete?: boolean;
}

interface WithdrawalRequest {
    _id: string;
    amount: number;
    amountToReceive?: number;
    processingFee?: number;
    withdrawalMethod: string;
    status: string;
    bankDetails?: any;
    walletDetails?: any;
    rejectedReason?: string;
    createdAt: string;
    processedAt?: string;
}

const IBWithdrawal = () => {
    const [profile, setProfile] = useState<ProfileDetails | null>(null);
    const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Form state
    const [amount, setAmount] = useState('');
    const [withdrawalMethod, setWithdrawalMethod] = useState('');
    const [selectedBankDetails, setSelectedBankDetails] = useState({
        bankName: '',
        accountHolderName: '',
        accountNumber: '',
        ifscSwiftCode: ''
    });
    const [selectedWalletDetails, setSelectedWalletDetails] = useState({
        walletType: '',
        walletAddress: ''
    });
    const [profileWarning, setProfileWarning] = useState<string | null>(null);
    const WITHDRAWAL_FEE = 2;


    // OTP state
    const [otpStep, setOtpStep] = useState(false);
    const [otpValue, setOtpValue] = useState("");
    const [otpKey, setOtpKey] = useState("");
    const [isOtpSending, setIsOtpSending] = useState(false);
    const [isOtpVerifying, setIsOtpVerifying] = useState(false);
    const [otpVerified, setOtpVerified] = useState(false);
    const [canResendOtp, setCanResendOtp] = useState(false);
    const [resendTimer, setResendTimer] = useState(60);
    const [verifiedWithdrawalData, setVerifiedWithdrawalData] = useState(null);

    useEffect(() => {
        fetchData();
    }, []);

    useEffect(() => {
        // Auto-fill form when profile is loaded and method is selected
        if (profile && withdrawalMethod === 'bank') {
            setSelectedBankDetails({
                bankName: profile.bankDetails.bankName || '',
                accountHolderName: profile.bankDetails.accountHolderName || '',
                accountNumber: profile.bankDetails.accountNumber || '',
                ifscSwiftCode: profile.bankDetails.ifscSwiftCode || ''
            });
        }
    }, [profile, withdrawalMethod]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            if (!token) {
                toast.error('Authentication token not found');
                return;
            }

            // Fetch profile details
            const profileResponse = await axios.get(`${API_BASE_URL}/api/ibclients/withdrawals/profile-details`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (profileResponse.data.success) {
                setProfile(profileResponse.data.profile);
                if (profileResponse.data.warning) {
                    setProfileWarning(profileResponse.data.warning);
                }
            }

            // Fetch withdrawal history
            const historyResponse = await axios.get(`${API_BASE_URL}/api/ibclients/withdrawals/history`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            if (historyResponse.data.success) {
                setWithdrawals(historyResponse.data.withdrawals);
            }

        } catch (error) {
            console.error('Error fetching data:', error);
            if (typeof error === "object" && error !== null && "response" in error) {
                // @ts-ignore
                toast.info(error.response?.data?.message || '');
            } else {
                toast.error('Failed to load data');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleWalletTypeChange = (walletType: string) => {
        setSelectedWalletDetails({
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

    const sendOTP = async () => {
        if (!amount || parseFloat(amount) <= 0) {
            toast.error('Please enter a valid amount');
            return;
        }

        if (!withdrawalMethod) {
            toast.error('Please select a withdrawal method');
            return;
        }

        if (parseFloat(amount) > (profile?.availableBalance || 0)) {
            toast.error('Insufficient balance');
            return;
        }

        setIsOtpSending(true);
        try {
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const otpData = {
                amount: parseFloat(amount),
                withdrawalMethod,
                bankDetails: withdrawalMethod === 'bank' ? selectedBankDetails : undefined,
                walletDetails: withdrawalMethod === 'wallet' ? selectedWalletDetails : undefined
            };

            const response = await axios.post(`${API_BASE_URL}/api/otp/ib-withdrawal/send`, otpData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            setOtpKey(response.data.otpKey);
            setOtpStep(true);
            startResendTimer();
            toast.success("OTP sent to your email address");
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to send OTP");
        } finally {
            setIsOtpSending(false);
        }
    };

    const verifyOTP = async () => {
        if (!otpValue || otpValue.length !== 6) {
            toast.error("Please enter a valid 6-digit OTP");
            return;
        }

        setIsOtpVerifying(true);
        try {
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.post(`${API_BASE_URL}/api/otp/ib-withdrawal/verify`, {
                otpKey,
                otp: otpValue
            }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });

            setOtpVerified(true);
            setVerifiedWithdrawalData(response.data.withdrawalData);
            toast.success("OTP verified successfully");
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Invalid OTP");
        } finally {
            setIsOtpVerifying(false);
        }
    };

    const resendOTP = async () => {
        try {
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            await axios.post(`${API_BASE_URL}/api/otp/ib-withdrawal/resend`, { otpKey }, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    'x-session-id': sessionId || '',
                    'x-session-token': sessionToken || ''
                }
            });
            setCanResendOtp(false);
            startResendTimer();
            toast.success("New OTP sent to your email");
        } catch (error: any) {
            toast.error(error.response?.data?.message || "Failed to resend OTP");
        }
    };

    const startResendTimer = () => {
        setResendTimer(60);
        const timer = setInterval(() => {
            setResendTimer((prev) => {
                if (prev <= 1) {
                    setCanResendOtp(true);
                    clearInterval(timer);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!otpVerified) {
            toast.error('Please verify OTP first');
            return;
        }

        if (!amount || parseFloat(amount) <= 0) {
            toast.error('Please enter a valid amount');
            return;
        }

        if (!withdrawalMethod) {
            toast.error('Please select a withdrawal method');
            return;
        }

        if (parseFloat(amount) > (profile?.availableBalance || 0)) {
            toast.error('Insufficient balance');
            return;
        }

        setSubmitting(true);

        try {
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const requestData = {
                amount: parseFloat(amount),
                withdrawalMethod,
                ...(withdrawalMethod === 'bank' ? { bankDetails: selectedBankDetails } : { walletDetails: selectedWalletDetails }),
                otpVerified: true,
                withdrawalData: verifiedWithdrawalData
            };

            const response = await axios.post(
                `${API_BASE_URL}/api/ibclients/withdrawals/request`,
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
                setAmount('');
                setWithdrawalMethod('');
                setOtpStep(false);
                setOtpValue("");
                setOtpVerified(false);
                setVerifiedWithdrawalData(null);
                fetchData(); // Refresh data
            }

        } catch (error: any) {
            console.error('Error submitting withdrawal:', error);
            toast.error(error.response?.data?.message || 'Failed to submit withdrawal request');
        } finally {
            setSubmitting(false);
        }
    };

    const cancelWithdrawal = async (withdrawalId: string) => {
        try {
            const token = localStorage.getItem('clientToken');
            const sessionId = sessionStorage.getItem('sessionId');
            const sessionToken = sessionStorage.getItem('sessionToken');

            const response = await axios.delete(
                `${API_BASE_URL}/api/ibclients/withdrawals/${withdrawalId}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        'x-session-id': sessionId || '',
                        'x-session-token': sessionToken || ''
                    }
                }
            );

            if (response.data.success) {
                toast.success('Withdrawal request cancelled');
                fetchData();
            }

        } catch (error: any) {
            console.error('Error cancelling withdrawal:', error);
            toast.error(error.response?.data?.message || 'Failed to cancel withdrawal');
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleString();
    };

    const getStatusIcon = (status: string) => {
        switch (status) {
            case 'pending':
                return <Clock className="h-4 w-4" />;
            case 'approved':
                return <CheckCircle className="h-4 w-4" />;
            case 'rejected':
                return <X className="h-4 w-4" />;
            default:
                return <AlertCircle className="h-4 w-4" />;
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

    if (loading) {
        return (
            <div className="w-full space-y-4">
                <Skeleton className="h-32 w-full rounded-lg" />
                <Skeleton className="h-96 w-full rounded-lg" />
                <Skeleton className="h-64 w-full rounded-lg" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="text-center">
                <h2 className="text-3xl font-bold flex items-center justify-center gap-2">
                    <DollarSign className="h-8 w-8" />
                    IB Withdrawal
                </h2>
                <p className="text-muted-foreground">
                    Withdraw your commission earnings
                </p>
            </div>

            {/* Balance Card */}
            <Card className="border-l-4 border-l-green-500">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Banknote className="h-5 w-5" />
                        Available Balance
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="text-3xl font-bold text-green-600">
                        ${profile?.availableBalance.toFixed(2) || '0.00'}
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Ready for withdrawal
                    </p>
                </CardContent>
            </Card>

            {/* Profile Incomplete Warning */}
            {profileWarning && (
                <Card className="border-l-4 border-l-orange-500">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2 text-orange-700">
                            <AlertCircle className="h-5 w-5" />
                            <p className="font-medium">
                                {profileWarning}
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Pending Withdrawal Warning */}
            {profile?.hasPendingWithdrawal && (
                <Card className="border-l-4 border-l-yellow-500">
                    <CardContent className="pt-6">
                        <div className="flex items-center gap-2 text-yellow-700">
                            <AlertCircle className="h-5 w-5" />
                            <p className="font-medium">
                                You have a pending withdrawal request. Please wait for it to be processed or cancel it before submitting a new request.
                            </p>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Withdrawal Form */}
            <Card>
                <CardHeader>
                    <CardTitle>Request Withdrawal</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        {/* Amount */}
                        <div className="space-y-2">
                            <Label htmlFor="amount">Withdrawal Amount ($)</Label>
                            <Input
                                id="amount"
                                type="number"
                                step="0.01"
                                min="3"
                                max={profile?.availableBalance || 0}
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                placeholder="Enter amount (min $3)"
                                required
                            />

                            {/* Add fee breakdown display */}
                            {amount && parseFloat(amount) >= 3 && (
                                <div className="mt-2 p-3 bg-muted/50 rounded-md space-y-1">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Requested Amount:</span>
                                        <span className="font-medium">${parseFloat(amount).toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between text-sm">
                                        <span className="text-muted-foreground">Processing Fee:</span>
                                        <span className="font-medium text-red-600">-${WITHDRAWAL_FEE.toFixed(2)}</span>
                                    </div>
                                    <div className="border-t pt-1 mt-1">
                                        <div className="flex justify-between text-sm font-semibold">
                                            <span>You will receive:</span>
                                            <span className="text-green-600">${(parseFloat(amount) - WITHDRAWAL_FEE).toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <p className="text-xs text-muted-foreground">
                                Minimum withdrawal: $3 (includes $2 processing fee)
                            </p>
                        </div>

                        {/* Withdrawal Method */}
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
                                            value={selectedBankDetails.bankName}
                                            onChange={(e) => setSelectedBankDetails({ ...selectedBankDetails, bankName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="accountHolderName">Account Holder Name</Label>
                                        <Input
                                            id="accountHolderName"
                                            value={selectedBankDetails.accountHolderName}
                                            onChange={(e) => setSelectedBankDetails({ ...selectedBankDetails, accountHolderName: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="accountNumber">Account Number</Label>
                                        <Input
                                            id="accountNumber"
                                            value={selectedBankDetails.accountNumber}
                                            onChange={(e) => setSelectedBankDetails({ ...selectedBankDetails, accountNumber: e.target.value })}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="ifscSwiftCode">IFSC/SWIFT Code</Label>
                                        <Input
                                            id="ifscSwiftCode"
                                            value={selectedBankDetails.ifscSwiftCode}
                                            onChange={(e) => setSelectedBankDetails({ ...selectedBankDetails, ifscSwiftCode: e.target.value })}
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
                                        <Label htmlFor="walletType">Wallet Type</Label>
                                        <Select
                                            value={selectedWalletDetails.walletType}
                                            onValueChange={handleWalletTypeChange}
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
                                            value={selectedWalletDetails.walletAddress}
                                            onChange={(e) => setSelectedWalletDetails({ ...selectedWalletDetails, walletAddress: e.target.value })}
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* OTP Section */}
                        {!otpStep && (
                            <Button
                                type="button"
                                onClick={sendOTP}
                                disabled={isOtpSending || !amount || parseFloat(amount) <= 0 || !withdrawalMethod}
                                className="w-full"
                            >
                                {isOtpSending ? (
                                    <>
                                        <Loader className="mr-2 h-4 w-4 animate-spin" />
                                        Sending OTP...
                                    </>
                                ) : (
                                    "Send OTP to Email"
                                )}
                            </Button>
                        )}

                        {otpStep && (
                            <div className="space-y-4">
                                <div>
                                    <Label htmlFor="otp">Enter OTP</Label>
                                    <Input
                                        id="otp"
                                        type="text"
                                        placeholder="Enter 6-digit OTP"
                                        maxLength={6}
                                        value={otpValue}
                                        onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ''))}
                                        className="text-center text-lg tracking-widest"
                                        disabled={otpVerified}
                                        required
                                    />
                                    <p className="text-xs text-muted-foreground mt-1">
                                        OTP sent to your registered email address
                                    </p>
                                </div>

                                <div className="flex gap-2">
                                    {!otpVerified && (
                                        <>
                                            <Button
                                                type="button"
                                                onClick={verifyOTP}
                                                disabled={isOtpVerifying || !otpValue || otpValue.length !== 6}
                                                className="flex-1"
                                            >
                                                {isOtpVerifying ? (
                                                    <>
                                                        <Loader className="mr-2 h-4 w-4 animate-spin" />
                                                        Verifying...
                                                    </>
                                                ) : (
                                                    "Verify OTP"
                                                )}
                                            </Button>

                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={resendOTP}
                                                disabled={!canResendOtp}
                                                className="flex-1"
                                            >
                                                {canResendOtp ? "Resend OTP" : `Resend in ${resendTimer}s`}
                                            </Button>
                                        </>
                                    )}
                                </div>

                                {otpVerified && (
                                    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-md">
                                        <div className="flex items-center">
                                            <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                                            <p className="ml-3 text-sm text-green-600 dark:text-green-400">
                                                OTP verified successfully. You can now proceed with withdrawal.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        <Button
                            type="submit"
                            disabled={
                                submitting ||
                                !withdrawalMethod ||
                                !amount ||
                                profile?.hasPendingWithdrawal ||
                                profile?.profileIncomplete ||
                                !otpVerified
                            }
                            className="w-full"
                        >
                            {submitting ? 'Submitting...' :
                                profile?.hasPendingWithdrawal ? 'You have a pending withdrawal' :
                                    profile?.profileIncomplete ? 'Please complete your profile first' :
                                        !otpVerified ? 'Please verify OTP first' :
                                            'Submit Withdrawal Request'}
                        </Button>
                    </form>
                </CardContent>
            </Card>

            {/* Withdrawal History */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <History className="h-5 w-5" />
                        Withdrawal History
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Method</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Actions</TableHead>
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
                                                {/* Show breakdown if fee exists, otherwise just show amount */}
                                                {withdrawal.processingFee && withdrawal.processingFee > 0 ? (
                                                    <div className="space-y-1">
                                                        <div className="font-mono font-medium">${withdrawal.amount.toFixed(2)}</div>
                                                        <div className="text-xs text-red-600">Fee: -${withdrawal.processingFee.toFixed(2)}</div>
                                                        <div className="text-xs font-semibold text-green-600">
                                                            Net: ${(withdrawal.amountToReceive || withdrawal.amount).toFixed(2)}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="font-mono font-medium">${withdrawal.amount.toFixed(2)}</div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className="capitalize">
                                                    {withdrawal.withdrawalMethod}
                                                </Badge>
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
                                            <TableCell>
                                                {withdrawal.status === 'pending' && (
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => cancelWithdrawal(withdrawal._id)}
                                                        className="text-red-600 hover:text-red-700"
                                                    >
                                                        Cancel
                                                    </Button>
                                                )}
                                                {withdrawal.rejectedReason && (
                                                    <div className="text-xs text-red-600 mt-1">
                                                        Reason: {withdrawal.rejectedReason}
                                                    </div>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-8">
                                            <div className="text-muted-foreground">
                                                <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                                                <div className="text-lg font-medium">No withdrawal history</div>
                                                <div className="text-sm">Your withdrawal requests will appear here</div>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default IBWithdrawal;