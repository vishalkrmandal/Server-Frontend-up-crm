import { useState, useEffect } from "react";
import { Wallet, AlertCircle, ChevronLeft, ArrowRight, Loader, CheckCircle } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { createPortal } from 'react-dom';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface Account {
  _id: string;
  mt5Account: string;
  accountType: string;
  balance: number;
  name: string;
}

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

interface WithdrawalHistory {
  _id: string;
  createdAt: string;
  paymentMethod: string;
  amount: number;
  amountToReceive?: number;
  processingFee?: number;
  accountNumber: string;
  status: "Pending" | "Approved" | "Rejected";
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

interface PaymentMethod {
  paymentMethod: string;
  paymentDetails: BankDetails | EWalletDetails;
}

export default function Withdrawal() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string>("");
  const [method, setMethod] = useState<string>("");
  const [withdrawalHistory, setWithdrawalHistory] = useState<WithdrawalHistory[]>([]);
  const [amount, setAmount] = useState<string>("");
  const [lastPaymentMethod, setLastPaymentMethod] = useState<PaymentMethod | null>(null);
  const [step, setStep] = useState(1);
  const [eWalletType, setEWalletType] = useState<string>("");
  const [isLoading, setIsLoading] = useState({ accounts: false, withdrawals: false });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasOpenTrades, setHasOpenTrades] = useState(false);
  const [profilePaymentMethods, setProfilePaymentMethods] = useState<any>(null);
  const [availableWallets, setAvailableWallets] = useState<any[]>([]);
  const [selectedWallet, setSelectedWallet] = useState<any>(null);
  const [selectedPaymentProof, setSelectedPaymentProof] = useState<any>(null);
  const [isProofModalOpen, setIsProofModalOpen] = useState(false);

  // ── OTP state ──────────────────────────────────────────────────────────────
  // otpRequired: true = backend sent OTP, now waiting for user to enter it
  const [otpRequired, setOtpRequired] = useState(false);
  const [otpKey, setOtpKey] = useState("");
  const [otpValue, setOtpValue] = useState("");
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [canResendOtp, setCanResendOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);

  const WITHDRAWAL_FEE = 1;

  const [bankDetails, setBankDetails] = useState<BankDetails>({
    bankName: "",
    accountHolderName: "",
    accountNumber: "",
    ifscCode: ""
  });

  const [eWalletDetails, setEWalletDetails] = useState<EWalletDetails>({
    walletId: "",
    type: ""
  });

  // ── Auth headers ───────────────────────────────────────────────────────────
  const getAuthHeaders = () => ({
    headers: {
      Authorization: `Bearer ${localStorage.getItem("clientToken")}`,
      'x-session-id': sessionStorage.getItem('sessionId') || '',
      'x-session-token': sessionStorage.getItem('sessionToken') || ''
    }
  });

  // ── Trigger account balance refresh ───────────────────────────────────────
  const triggerAccountBalanceUpdate = async () => {
    try {
      const token = localStorage.getItem('clientToken');
      const userData = JSON.parse(localStorage.getItem('clientUser') || '{}');
      if (!token || !userData.id) return;
      await axios.get(
        `${API_BASE_URL}/api/clients/users/${userData.id}/accounts`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            'x-session-id': sessionStorage.getItem('sessionId') || '',
            'x-session-token': sessionStorage.getItem('sessionToken') || ''
          }
        }
      );
    } catch {
      // silent — just a balance refresh trigger
    }
  };

  // ── Fetch accounts ─────────────────────────────────────────────────────────
  useEffect(() => {
    const fetchAccounts = async () => {
      triggerAccountBalanceUpdate();
      setIsLoading(prev => ({ ...prev, accounts: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/api/accounts`, getAuthHeaders());
        setAccounts(response.data.data || []);
        if (response.data.data?.length > 0) {
          setSelectedAccount(response.data.data[0]._id);
        }
      } catch (error) {
        console.error("Error fetching accounts:", error);
      } finally {
        setIsLoading(prev => ({ ...prev, accounts: false }));
      }
    };
    fetchAccounts();
  }, []);

  // ── Fetch withdrawal history ───────────────────────────────────────────────
  useEffect(() => {
    const fetchWithdrawalHistory = async () => {
      setIsLoading(prev => ({ ...prev, withdrawals: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/api/withdrawals/user`, getAuthHeaders());
        setWithdrawalHistory(response.data.data || []);
      } catch (error) {
        console.error("Error fetching withdrawal history:", error);
      } finally {
        setIsLoading(prev => ({ ...prev, withdrawals: false }));
      }
    };
    fetchWithdrawalHistory();
  }, []);

  // ── Fetch last used payment method ─────────────────────────────────────────
  useEffect(() => {
    const fetchLastPaymentMethod = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/withdrawals/last-method`, getAuthHeaders());
        if (response.data.data) {
          if (response.data.data.source === 'profile') {
            setProfilePaymentMethods(response.data.data.paymentMethods);
            const ewalletMethod = response.data.data.paymentMethods.find((m: any) => m.type === 'ewallet');
            if (ewalletMethod) setAvailableWallets(ewalletMethod.wallets);
          } else {
            setLastPaymentMethod(response.data.data);
          }
        }
      } catch (error) {
        console.error("Error fetching last payment method:", error);
      }
    };
    fetchLastPaymentMethod();
  }, []);

  // ── Resend timer ───────────────────────────────────────────────────────────
  const startResendTimer = () => {
    setResendTimer(60);
    setCanResendOtp(false);
    const timer = setInterval(() => {
      setResendTimer(prev => {
        if (prev <= 1) {
          setCanResendOtp(true);
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // ── Resend OTP ─────────────────────────────────────────────────────────────
  const handleResendOtp = async () => {
    setIsResendingOtp(true);
    try {
      await axios.post(
        `${API_BASE_URL}/api/otp/withdrawal/resend`,
        { otpKey },
        getAuthHeaders()
      );
      startResendTimer();
      toast.success("New OTP sent to your email");
    } catch (error: any) {
      const message = error.response?.data?.message || "Failed to resend OTP";
      toast.error(message);
      // If the OTP session expired on the server, reset the whole flow
      if (message.includes('expired') || message.includes('Invalid')) {
        resetOtpState();
        toast.error("OTP session expired. Please click 'Request Withdrawal' again.");
      }
    } finally {
      setIsResendingOtp(false);
    }
  };

  // ── Reset OTP state helper ─────────────────────────────────────────────────
  const resetOtpState = () => {
    setOtpRequired(false);
    setOtpKey("");
    setOtpValue("");
    setCanResendOtp(false);
    setResendTimer(60);
  };

  // ── MAIN SUBMIT HANDLER ────────────────────────────────────────────────────
  //
  //  PHASE 1 (otpRequired = false):
  //    Sends withdrawal data → backend runs ALL validations → sends OTP email
  //    → backend responds { otpRequired: true, otpKey }
  //    → frontend shows OTP input, amount is locked
  //
  //  PHASE 2 (otpRequired = true):
  //    Same payload + otpKey + otp → backend re-runs ALL validations → verifies OTP
  //    → creates withdrawal record → responds { success: true, data: withdrawal }
  // ──────────────────────────────────────────────────────────────────────────
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    // Phase 2 guard: otp must be 6 digits before submitting
    if (otpRequired && (!otpValue || otpValue.length !== 6)) {
      toast.error("Please enter the 6-digit OTP sent to your email");
      return;
    }

    setIsSubmitting(true);

    try {
      // Build payload — same fields both phases, Phase 2 adds otp + otpKey
      const payload: any = {
        accountId: selectedAccount,
        amount,
        paymentMethod: method === "ewallet" ? eWalletType : method,
        bankDetails: method === "bank" ? bankDetails : undefined,
        eWalletDetails: method === "ewallet" ? eWalletDetails : undefined
      };

      if (otpRequired) {
        payload.otp = otpValue;
        payload.otpKey = otpKey;
      }

      const response = await axios.post(
        `${API_BASE_URL}/api/withdrawals`,
        payload,
        getAuthHeaders()
      );

      // ── Phase 1 response: OTP was sent ──────────────────────────────────
      if (response.data.otpRequired) {
        setOtpKey(response.data.otpKey);
        setOtpRequired(true);
        startResendTimer();
        toast.success("OTP sent to your registered email. Please check your inbox.");
        setIsSubmitting(false);
        return;
      }

      // ── Phase 2 response: withdrawal created ────────────────────────────
      // Refresh withdrawal history
      const historyResponse = await axios.get(
        `${API_BASE_URL}/api/withdrawals/user`,
        getAuthHeaders()
      );
      setWithdrawalHistory(historyResponse.data.data || []);

      // Full form reset
      setAmount("");
      setMethod("");
      setEWalletType("");
      setHasOpenTrades(false);
      resetOtpState();
      setStep(1);

      toast.success("Withdrawal request submitted successfully!");

    } catch (error: any) {
      const data = error.response?.data;
      const message = data?.message || "Failed to submit withdrawal request";

      toast.error(message);

      if (data?.hasOpenTrades) setHasOpenTrades(true);

      if (data?.hasPendingWithdrawal) {
        toast.error("Please wait for your pending withdrawal to be processed.");
      }

      if (data?.kycRequired) {
        toast.error("Please complete KYC verification before withdrawing.");
      }

      // If OTP expired or max attempts hit → reset OTP section
      // so user clicks "Request Withdrawal" again to get a fresh OTP
      if (data?.resetOtpFlow) {
        resetOtpState();
        toast.error("Please click 'Request Withdrawal' again to receive a new OTP.");
      }

    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Payment method helpers ─────────────────────────────────────────────────
  const selectPaymentMethod = (methodType: string) => {
    setMethod(methodType);

    if (profilePaymentMethods) {
      if (methodType === "bank") {
        const bankMethod = profilePaymentMethods.find((m: any) => m.type === 'bank');
        if (bankMethod) setBankDetails(bankMethod.details);
      }
    } else if (lastPaymentMethod && lastPaymentMethod.paymentMethod === methodType) {
      if (methodType === "bank" && "bankName" in lastPaymentMethod.paymentDetails) {
        setBankDetails(lastPaymentMethod.paymentDetails as BankDetails);
      } else if (methodType === "ewallet" && "walletId" in lastPaymentMethod.paymentDetails) {
        setEWalletDetails(lastPaymentMethod.paymentDetails as EWalletDetails);
        setEWalletType((lastPaymentMethod.paymentDetails as EWalletDetails).type);
      }
    }
  };

  const selectEWalletType = (type: string) => {
    setEWalletType(type);
    if (profilePaymentMethods && availableWallets.length > 0) {
      const wallet = availableWallets.find(w => w.type === type);
      if (wallet) {
        setEWalletDetails({ walletId: wallet.address, type });
        setSelectedWallet(wallet);
      }
    } else {
      setEWalletDetails(prev => ({ ...prev, type }));
    }
  };

  const handleBankDetailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBankDetails(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleEWalletDetailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEWalletDetails(prev => ({ ...prev, [e.target.name]: e.target.value, type: eWalletType }));
  };

  // Amount change — resets OTP if already sent (amount changed after OTP)
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(e.target.value);
    if (otpRequired) {
      resetOtpState();
      toast("Amount changed — please request a new OTP.");
    }
  };

  // ── Navigation ─────────────────────────────────────────────────────────────
  const goBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) {
      setMethod("");
      setEWalletType("");
      setStep(2);
    }
  };

  const handleNextToPaymentMethod = () => {
    if (!selectedAccount) { toast.error("Please select an account"); return; }
    setStep(2);
  };

  const handleNextToConfirmation = () => {
    if (method === "bank") {
      if (!bankDetails.bankName || !bankDetails.accountHolderName || !bankDetails.accountNumber || !bankDetails.ifscCode) {
        toast.error("Please fill all bank details");
        return;
      }
    } else if (method === "ewallet") {
      if (!eWalletType) { toast.error("Please select an e-wallet type"); return; }
      if (!eWalletDetails.walletId) { toast.error("Please enter wallet ID"); return; }
    }
    setStep(3);
  };

  // ── Helpers ────────────────────────────────────────────────────────────────
  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric", month: "short", day: "numeric"
    });

  const selectedAccountDetails = accounts.find(acc => acc._id === selectedAccount);
  const sortedAccounts = [...accounts].sort((a, b) => b.balance - a.balance);
  const topAccounts = sortedAccounts.slice(0, 5);
  const remainingAccounts = sortedAccounts.slice(5);

  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved': return 'bg-green-100 text-green-800 dark:bg-green-800/20 dark:text-green-400';
      case 'rejected': return 'bg-red-100 text-red-800 dark:bg-red-800/20 dark:text-red-400';
      default: return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800/20 dark:text-yellow-400';
    }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Withdraw Funds</h1>
        <p className="text-muted-foreground">
          Withdraw funds from your trading account to your preferred payment method.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <AnimatePresence mode="wait">

          {/* ────────────────── STEP 1: Account Selection ────────────────── */}
          {step === 1 && (
            <motion.div
              key="step-1"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-lg border bg-card p-6 shadow-sm"
            >
              <h2 className="text-lg font-medium mb-4">Select Account</h2>
              <div className="mt-2 space-y-4">
                <div>
                  <Label htmlFor="account">Select Account to Withdraw From</Label>
                  <Select
                    value={selectedAccount}
                    onValueChange={setSelectedAccount}
                    disabled={accounts.length === 0 || isLoading.accounts}
                  >
                    <SelectTrigger id="account">
                      <SelectValue placeholder="Select an account" />
                    </SelectTrigger>
                    <SelectContent>
                      {accounts
                        .sort((a, b) => b.balance - a.balance)
                        .map(account => (
                          <SelectItem key={account._id} value={account._id}>
                            {account.mt5Account} ({account.accountType}) - ${account.balance.toFixed(2)}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedAccountDetails && (
                  <div className="p-4 rounded-lg border mt-4">
                    <h3 className="font-medium mb-2">Selected Account Details</h3>
                    <div className="space-y-1">
                      <p><strong>Account ID:</strong> {selectedAccountDetails.mt5Account}</p>
                      <p><strong>Account Type:</strong> {selectedAccountDetails.accountType}</p>
                      <p><strong>Available Balance:</strong> ${selectedAccountDetails.balance.toFixed(2)}</p>
                    </div>
                  </div>
                )}

                <Button
                  className="w-full mt-6"
                  onClick={handleNextToPaymentMethod}
                  disabled={!selectedAccount}
                >
                  Next <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* ────────────────── STEP 2: Payment Method ───────────────────── */}
          {step === 2 && (
            <motion.div
              key="step-2"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-lg border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center mb-4">
                <Button variant="ghost" size="sm" onClick={goBack} className="mr-2">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h2 className="text-lg font-medium">Select Withdrawal Method</h2>
              </div>

              <div className="mt-2 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div
                    className={`flex cursor-pointer flex-col items-center rounded-lg border p-3 hover:border-primary ${method === 'bank' ? 'border-primary bg-primary/10' : ''}`}
                    onClick={() => selectPaymentMethod("bank")}
                  >
                    <div className="rounded-full bg-primary/10 p-2 text-primary">
                      <Wallet className="h-6 w-6" />
                    </div>
                    <h3 className="mt-2 font-medium">Bank Account</h3>
                  </div>

                  <div
                    className={`flex cursor-pointer flex-col items-center rounded-lg border p-3 hover:border-primary ${method === 'ewallet' ? 'border-primary bg-primary/10' : ''}`}
                    onClick={() => selectPaymentMethod("ewallet")}
                  >
                    <div className="rounded-full bg-primary/10 p-2 text-primary">
                      <Wallet className="h-6 w-6" />
                    </div>
                    <h3 className="mt-2 font-medium">E-Wallet</h3>
                  </div>
                </div>

                <AnimatePresence>
                  {method === "bank" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-3 overflow-hidden"
                    >
                      <div>
                        <Label htmlFor="bankName">Bank Name</Label>
                        <Input id="bankName" name="bankName" value={bankDetails.bankName} onChange={handleBankDetailChange} required />
                      </div>
                      <div>
                        <Label htmlFor="accountHolderName">Account Holder Name</Label>
                        <Input id="accountHolderName" name="accountHolderName" value={bankDetails.accountHolderName} onChange={handleBankDetailChange} required />
                      </div>
                      <div>
                        <Label htmlFor="accountNumber">Account Number</Label>
                        <Input id="accountNumber" name="accountNumber" value={bankDetails.accountNumber} onChange={handleBankDetailChange} required />
                      </div>
                      <div>
                        <Label htmlFor="ifscCode">IFSC Code</Label>
                        <Input id="ifscCode" name="ifscCode" value={bankDetails.ifscCode} onChange={handleBankDetailChange} required />
                      </div>
                    </motion.div>
                  )}

                  {method === "ewallet" && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-4 overflow-hidden"
                    >
                      <div className="grid grid-cols-3 gap-3">
                        {profilePaymentMethods && availableWallets.length > 0 ? (
                          availableWallets.map((wallet) => (
                            <div
                              key={wallet.type}
                              className={`p-3 border rounded-md text-center cursor-pointer hover:border-primary ${eWalletType === wallet.type ? "border-primary bg-primary/10" : ""}`}
                              onClick={() => selectEWalletType(wallet.type)}
                            >
                              {wallet.name}
                            </div>
                          ))
                        ) : (
                          <>
                            {["bitcoin", "ethereum", "usdt"].map(type => (
                              <div
                                key={type}
                                className={`p-3 border rounded-md text-center cursor-pointer hover:border-primary ${eWalletType === type ? "border-primary bg-primary/10" : ""}`}
                                onClick={() => selectEWalletType(type)}
                              >
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                              </div>
                            ))}
                          </>
                        )}
                      </div>

                      {eWalletType && (
                        <div>
                          <Label htmlFor="walletId">
                            {profilePaymentMethods && selectedWallet ? `${selectedWallet.name} Address` : 'Wallet ID'}
                          </Label>
                          <Input
                            id="walletId"
                            name="walletId"
                            value={eWalletDetails.walletId}
                            onChange={handleEWalletDetailChange}
                            placeholder={profilePaymentMethods && selectedWallet ? selectedWallet.address : ''}
                            readOnly={!!(profilePaymentMethods && selectedWallet)}
                            required
                          />
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {method && (
                  <Button className="w-full mt-6" onClick={handleNextToConfirmation}>
                    Next <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {/* ────────────────── STEP 3: Amount + OTP + Submit ────────────── */}
          {step === 3 && (
            <motion.div
              key="step-3"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-lg border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center mb-4">
                {/* Disable back while OTP is pending so user can't change payment method */}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={goBack}
                  disabled={otpRequired}
                  className="mr-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h2 className="text-lg font-medium">Withdrawal Form</h2>
              </div>

              <form className="mt-4 space-y-4" onSubmit={handleSubmit}>

                {/* Account summary */}
                <div>
                  <Label>From Account</Label>
                  <div className="p-3 rounded-lg border mt-2">
                    {selectedAccountDetails && (
                      <div className="space-y-1">
                        <p><strong>Account ID:</strong> {selectedAccountDetails.mt5Account}</p>
                        <p><strong>Account Type:</strong> {selectedAccountDetails.accountType}</p>
                        <p><strong>Available Balance:</strong> ${selectedAccountDetails.balance.toFixed(2)}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Payment method summary */}
                <div>
                  <Label>Withdrawal Method</Label>
                  <div className="p-3 rounded-lg border mt-2 space-y-2">
                    {method === "bank" && (
                      <>
                        <p><strong>Bank:</strong> {bankDetails.bankName}</p>
                        <p><strong>Account Holder:</strong> {bankDetails.accountHolderName}</p>
                        <p><strong>Account Number:</strong> {bankDetails.accountNumber}</p>
                        <p><strong>IFSC:</strong> {bankDetails.ifscCode}</p>
                      </>
                    )}
                    {method === "ewallet" && (
                      <>
                        <p><strong>Type:</strong> {eWalletType.toUpperCase()}</p>
                        <p><strong>Address:</strong> {eWalletDetails.walletId}</p>
                      </>
                    )}
                  </div>
                </div>

                {/* Amount input — locked once OTP is sent */}
                <div>
                  <Label htmlFor="amount">Amount</Label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">$</span>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="Enter amount"
                      min="2"
                      value={amount}
                      onChange={handleAmountChange}
                      className="pl-8"
                      required
                      disabled={otpRequired}
                    />
                  </div>

                  {amount && Number(amount) >= 2 && (
                    <div className="mt-2 p-3 bg-muted/50 rounded-md space-y-1">
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Requested Amount:</span>
                        <span className="font-medium">${Number(amount).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-muted-foreground">Processing Fee:</span>
                        <span className="font-medium text-red-600">-${WITHDRAWAL_FEE.toFixed(2)}</span>
                      </div>
                      <div className="border-t pt-1 mt-1">
                        <div className="flex justify-between text-sm font-semibold">
                          <span>You will receive:</span>
                          <span className="text-green-600">${(Number(amount) - WITHDRAWAL_FEE).toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-1 flex justify-between">
                    <p className="text-xs text-muted-foreground">Minimum withdrawal: $2 (includes $1 fee)</p>
                    {selectedAccountDetails && (
                      <p className="text-xs text-muted-foreground">Available: ${selectedAccountDetails.balance.toFixed(2)}</p>
                    )}
                  </div>
                </div>

                {/* ── OTP input section ──────────────────────────────────────
                    Shown only after Phase 1 response (otpRequired = true)     */}
                <AnimatePresence>
                  {otpRequired && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                      className="space-y-3 p-4 border rounded-lg bg-muted/30 overflow-hidden"
                    >
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 shrink-0" />
                        <p className="text-sm text-muted-foreground">
                          OTP sent to your registered email address
                        </p>
                      </div>

                      <div>
                        <Label htmlFor="otp">Enter OTP</Label>
                        <Input
                          id="otp"
                          type="text"
                          placeholder="Enter 6-digit OTP"
                          maxLength={6}
                          value={otpValue}
                          onChange={e => setOtpValue(e.target.value.replace(/\D/g, ''))}
                          className="text-center text-lg tracking-widest mt-1"
                          autoFocus
                          required
                        />
                      </div>

                      <div className="flex justify-end">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={handleResendOtp}
                          disabled={!canResendOtp || isResendingOtp}
                        >
                          {isResendingOtp ? (
                            <><Loader className="mr-1 h-3 w-3 animate-spin" /> Sending...</>
                          ) : canResendOtp ? (
                            "Resend OTP"
                          ) : (
                            `Resend in ${resendTimer}s`
                          )}
                        </Button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Warning notice */}
                <div className={`rounded-md p-3 ${hasOpenTrades ? 'bg-red-50 dark:bg-red-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
                  <div className="flex">
                    <AlertCircle className={`h-5 w-5 shrink-0 ${hasOpenTrades ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`} />
                    <div className="ml-3">
                      <p className={`text-sm ${hasOpenTrades ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {hasOpenTrades
                          ? "Your trade is open. If you want to withdraw money, first close all your trades."
                          : "Withdrawals are processed within 1-3 business days. A $1 processing fee will be deducted from your withdrawal amount."
                        }
                      </p>
                    </div>
                  </div>
                </div>

                {/*
                  Single submit button changes label based on phase:
                  - Phase 1: "Request Withdrawal" → triggers OTP send
                  - Phase 2: "Confirm Withdrawal" → verifies OTP + creates record
                */}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={
                    isSubmitting ||
                    !amount ||
                    Number(amount) < 2 ||
                    !selectedAccount ||
                    (otpRequired && otpValue.length !== 6)
                  }
                >
                  {isSubmitting ? (
                    <>
                      <Loader className="mr-2 h-4 w-4 animate-spin" />
                      {otpRequired ? "Verifying & Submitting..." : "Sending OTP..."}
                    </>
                  ) : otpRequired ? (
                    "Confirm Withdrawal"
                  ) : (
                    "Request Withdrawal"
                  )}
                </Button>

              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Available Balance panel ──────────────────────────────────────── */}
        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-medium">Available Balance</h2>

          {isLoading.accounts ? (
            <div className="flex justify-center items-center py-12">
              <Loader className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <div className="max-h-full">
                <div className={`space-y-2 ${remainingAccounts.length > 0 ? 'max-h-96 overflow-y-auto pr-2' : ''}`}>
                  {[...topAccounts, ...remainingAccounts].map(account => (
                    <div key={account._id} className="flex items-center justify-between rounded-lg border p-4">
                      <div className="flex items-center">
                        <div className="mr-4 rounded-full bg-primary/10 p-2 text-primary">
                          <Wallet className="h-6 w-6" />
                        </div>
                        <div>
                          <h3 className="font-medium">{account.mt5Account} ({account.accountType})</h3>
                          <p className="text-sm text-muted-foreground">Available for withdrawal</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xl font-bold">${account.balance.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Recent Withdrawals table ───────────────────────────────────────── */}
      <div className="rounded-lg border bg-card p-6 shadow-sm">
        <h2 className="text-lg font-medium">Recent Withdrawals</h2>
        <div className="mt-4 overflow-x-auto">
          {isLoading.withdrawals ? (
            <div className="flex justify-center items-center py-8">
              <Loader className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="pb-2 text-left font-medium">Account</th>
                  <th className="pb-2 text-left font-medium">Method</th>
                  <th className="pb-2 text-left font-medium">Requested Amount</th>
                  <th className="pb-2 text-left font-medium">Fee</th>
                  <th className="pb-2 text-left font-medium">You Received</th>
                  <th className="pb-2 text-left font-medium">Date</th>
                  <th className="pb-2 text-left font-medium">Status</th>
                  <th className="pb-2 text-left font-medium">Payment Details</th>
                </tr>
              </thead>
              <tbody>
                {withdrawalHistory.length > 0 ? (
                  withdrawalHistory.map(withdrawal => (
                    <tr key={withdrawal._id} className="border-b last:border-0">
                      <td className="py-3 text-sm">{withdrawal.accountNumber}</td>
                      <td className="py-3 text-sm">
                        {withdrawal.paymentMethod === "bank"
                          ? "Bank Transfer"
                          : withdrawal.paymentMethod === "card"
                            ? "Credit Card"
                            : `E-Wallet (${withdrawal.paymentMethod})`}
                      </td>
                      <td className="py-3 text-sm font-medium">${withdrawal.amount.toFixed(2)}</td>
                      <td className="py-3 text-sm text-red-600">
                        -${(withdrawal.processingFee || 0).toFixed(2)}
                      </td>
                      <td className="py-3 text-sm font-semibold text-green-600">
                        ${(withdrawal.amountToReceive || withdrawal.amount).toFixed(2)}
                      </td>
                      <td className="py-3 text-sm">{formatDate(withdrawal.createdAt)}</td>
                      <td className="py-3 text-sm">
                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(withdrawal.status)}`}>
                          {withdrawal.status}
                        </span>
                      </td>
                      <td className="py-3 text-sm">
                        {withdrawal.paymentProof ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedPaymentProof(withdrawal.paymentProof);
                              setIsProofModalOpen(true);
                            }}
                            className="flex items-center gap-2"
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                            </svg>
                            View Proof
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-xs">Not uploaded</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="py-3 text-center text-sm text-muted-foreground">
                      No withdrawal history found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* ── Payment Proof Modal ────────────────────────────────────────────── */}
      {isProofModalOpen && selectedPaymentProof && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => { setIsProofModalOpen(false); setSelectedPaymentProof(null); }}
          style={{ margin: 0 }}
        >
          <div
            className="relative w-full max-w-2xl bg-card rounded-lg shadow-lg p-6 m-4 max-h-[90vh] overflow-y-auto"
            onClick={e => e.stopPropagation()}
          >
            <button
              onClick={() => { setIsProofModalOpen(false); setSelectedPaymentProof(null); }}
              className="absolute top-4 right-4 text-muted-foreground hover:text-foreground"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <h3 className="text-xl font-semibold mb-4">Payment Proof Details</h3>

            <div className="space-y-4">
              {selectedPaymentProof.utrNumber && (
                <div>
                  <Label className="text-sm font-medium">UTR/Transaction Number</Label>
                  <p className="text-base mt-1">{selectedPaymentProof.utrNumber}</p>
                </div>
              )}
              {selectedPaymentProof.paymentDate && (
                <div>
                  <Label className="text-sm font-medium">Payment Date</Label>
                  <p className="text-base mt-1">{formatDate(selectedPaymentProof.paymentDate)}</p>
                </div>
              )}
              {selectedPaymentProof.proofDocument?.fileUrl && (
                <div>
                  <Label className="text-sm font-medium">Payment Proof</Label>
                  <div
                    className="mt-2 border rounded-lg overflow-hidden cursor-pointer hover:opacity-80 transition-opacity bg-muted"
                    onClick={() => window.open(`${API_BASE_URL}/${selectedPaymentProof.proofDocument.fileUrl.replace(/^\/+/, '')}`, '_blank')}
                  >
                    <img
                      src={`${API_BASE_URL}/${selectedPaymentProof.proofDocument.fileUrl.replace(/^\/+/, '')}`}
                      alt="Payment Proof"
                      className="w-full h-auto max-h-96 object-contain mx-auto"
                      crossOrigin="anonymous"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Click image to open in new tab</p>
                </div>
              )}
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}