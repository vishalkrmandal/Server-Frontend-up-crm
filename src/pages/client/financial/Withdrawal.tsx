import { useState, useEffect } from "react";
import { Wallet, AlertCircle, ChevronLeft, ArrowRight, Loader } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

// Import UI components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

// Base API URL for dynamic environment support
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
  accountNumber: string;
  status: "Pending" | "Approved" | "Rejected";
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
  const [step, setStep] = useState(1); // Step 1: Account selection, Step 2: Payment method, Step 3: Amount and confirmation
  const [eWalletType, setEWalletType] = useState<string>("");
  const [isLoading, setIsLoading] = useState({
    accounts: false,
    withdrawals: false
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasOpenTrades, setHasOpenTrades] = useState(false);
  const [profilePaymentMethods, setProfilePaymentMethods] = useState<any>(null);
  const [availableWallets, setAvailableWallets] = useState<any[]>([]);
  const [selectedWallet, setSelectedWallet] = useState<any>(null);

  const [otpStep, setOtpStep] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [otpKey, setOtpKey] = useState("");
  const [isOtpSending, setIsOtpSending] = useState(false);
  const [isOtpVerifying, setIsOtpVerifying] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [canResendOtp, setCanResendOtp] = useState(false);
  const [resendTimer, setResendTimer] = useState(60);
  const [verifiedWithdrawalData, setVerifiedWithdrawalData] = useState(null);
  const [isWithdrawalDisabled, setIsWithdrawalDisabled] = useState(false);


  // Bank details state
  const [bankDetails, setBankDetails] = useState<BankDetails>({
    bankName: "",
    accountHolderName: "",
    accountNumber: "",
    ifscCode: ""
  });

  // E-Wallet details state
  const [eWalletDetails, setEWalletDetails] = useState<EWalletDetails>({
    walletId: "",
    type: ""
  });
  const [withdrawalInfo, setWithdrawalInfo] = useState<{
    totalDeposits: number;
    withdrawableBalance: number;
    isPrincipalLocked: boolean;
  } | null>(null);

  // Get token from localStorage
  const getToken = () => localStorage.getItem("clientToken");

  // API headers with auth token
  const getAuthHeaders = () => ({
    headers: {
      Authorization: `Bearer ${getToken()}`,
      'x-session-id': sessionStorage.getItem('sessionId') || '',
      'x-session-token': sessionStorage.getItem('sessionToken') || ''
    }
  });

  // Helper function to trigger account balance update
  const triggerAccountBalanceUpdate = async () => {
    try {
      const token = localStorage.getItem('clientToken');
      const sessionId = sessionStorage.getItem('sessionId');
      const sessionToken = sessionStorage.getItem('sessionToken');
      const userData = JSON.parse(localStorage.getItem('clientUser') || '{}');
      const userId = userData.id;

      console.log('Token:', token ? 'exists' : 'missing');
      console.log('UserId:', userId);

      if (!token || !userId) return;

      const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/clients/users/${userId}/accounts`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'x-session-id': sessionId || '',
          'x-session-token': sessionToken || ''
        }
      });

      console.log('Response:', response.data);

    } catch (error) {
      if (error instanceof Error) {
        console.log('Error:', error.message);
      } else {
        console.log('Error:', error);
      }
    }
  };

  // Fetch user accounts
  useEffect(() => {
    const fetchAccounts = async () => {

      // Trigger account balance update on initial load
      triggerAccountBalanceUpdate();

      setIsLoading(prev => ({ ...prev, accounts: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/api/accounts`, getAuthHeaders());
        setAccounts(response.data.data || []);

        // Check if withdrawal is disabled
        const userData = JSON.parse(localStorage.getItem('clientUser') || '{}');
        if (userData.withdrawalDisabled) {
          setIsWithdrawalDisabled(true);
        }

        console.log("Accounts fetched:", response.data.data);
        if (response.data.data.length > 0) {
          setSelectedAccount(response.data.data[0]._id);
        }
      } catch (error) {
        console.error("Error fetching accounts:", error);
        // toast.error("Failed to fetch accounts");
      } finally {
        setIsLoading(prev => ({ ...prev, accounts: false }));
      }
    };

    fetchAccounts();
  }, []);

  // Fetch withdrawal history
  useEffect(() => {
    const fetchWithdrawalHistory = async () => {
      setIsLoading(prev => ({ ...prev, withdrawals: true }));
      try {
        const response = await axios.get(`${API_BASE_URL}/api/withdrawals/user`, getAuthHeaders());
        setWithdrawalHistory(response.data.data || []);
      } catch (error) {
        console.error("Error fetching withdrawal history:", error);
        // toast.error("Failed to fetch withdrawal history");
      } finally {
        setIsLoading(prev => ({ ...prev, withdrawals: false }));
      }
    };

    fetchWithdrawalHistory();
  }, []);

  // Fetch last used payment method
  useEffect(() => {
    const fetchLastPaymentMethod = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/withdrawals/last-method`, getAuthHeaders());
        if (response.data.data) {
          if (response.data.data.source === 'profile') {
            setProfilePaymentMethods(response.data.data.paymentMethods);
            // Find ewallet methods
            const ewalletMethod = response.data.data.paymentMethods.find((method: any) => method.type === 'ewallet');
            if (ewalletMethod) {
              setAvailableWallets(ewalletMethod.wallets);
            }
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

  // Fetch withdrawal info when account is selected
  useEffect(() => {
    const fetchWithdrawalInfo = async () => {
      if (!selectedAccount) return;

      try {
        const response = await axios.get(
          `${API_BASE_URL}/api/accounts/${selectedAccount}/withdrawal-info`,
          getAuthHeaders()
        );

        if (response.data.success) {
          setWithdrawalInfo({
            totalDeposits: response.data.data.totalDeposits,
            withdrawableBalance: response.data.data.withdrawableBalance,
            isPrincipalLocked: response.data.data.isPrincipalLocked
          });
        }
      } catch (error) {
        console.error("Error fetching withdrawal info:", error);
      }
    };

    fetchWithdrawalInfo();
  }, [selectedAccount]);


  // Add these functions before the existing handleSubmit function
  const sendOTP = async () => {
    // 0. Check if withdrawal is disabled for this user
    if (isWithdrawalDisabled) {
      toast.error("Withdrawal is temporarily disabled for your account");
      return;
    }

    // 1. Check if account is selected
    if (!selectedAccount) {
      toast.error("Please select an account");
      return;
    }

    // 2. Check if payment method is selected
    if (!method) {
      toast.error("Please select a payment method");
      return;
    }

    // 3. Validate bank details if bank method selected
    if (method === "bank") {
      if (!bankDetails.bankName || !bankDetails.accountHolderName ||
        !bankDetails.accountNumber || !bankDetails.ifscCode) {
        toast.error("Please fill all bank details");
        return;
      }
    }

    // 4. Validate e-wallet details if e-wallet method selected
    if (method === "ewallet") {
      if (!eWalletType) {
        toast.error("Please select an e-wallet type");
        return;
      }
      if (!eWalletDetails.walletId) {
        toast.error("Please enter wallet ID");
        return;
      }
    }

    // 5. Check if amount is entered
    if (!amount || amount.trim() === "") {
      toast.error("Please enter withdrawal amount");
      return;
    }

    // 6. Check minimum amount
    if (Number(amount) < 1) {
      toast.error("Minimum withdrawal amount is $1");
      return;
    }

    // 7. Check if amount is a valid number
    if (isNaN(Number(amount))) {
      toast.error("Please enter a valid amount");
      return;
    }

    // 8. Check withdrawable balance
    if (withdrawalInfo && Number(amount) > withdrawalInfo.withdrawableBalance) {
      toast.error(
        withdrawalInfo.isPrincipalLocked
          ? "Withdrawal amount exceeds withdrawable balance. Principal is locked."
          : "Withdrawal amount exceeds available balance"
      );
      return;
    }

    // 9. Check account balance (fallback if withdrawalInfo not loaded)
    const selectedAccObj = accounts.find(acc => acc._id === selectedAccount);
    if (selectedAccObj && Number(amount) > selectedAccObj.balance) {
      toast.error("Withdrawal amount exceeds available balance");
      return;
    }

    setIsOtpSending(true);
    try {
      const otpData = {
        accountId: selectedAccount,
        amount: amount,
        paymentMethod: method === "ewallet" ? eWalletType : method,
        bankDetails: method === "bank" ? bankDetails : undefined,
        eWalletDetails: method === "ewallet" ? eWalletDetails : undefined
      };

      const response = await axios.post(
        `${API_BASE_URL}/api/otp/withdrawal/send`,
        otpData,
        getAuthHeaders()
      );

      setOtpKey(response.data.otpKey);
      setOtpStep(true);
      startResendTimer();
      toast.success("OTP sent to your email address");
    } catch (error: any) {
      // Check if withdrawal was disabled in the error response
      if (error.response?.data?.withdrawalDisabled) {
        setIsWithdrawalDisabled(true);
        toast.error("Withdrawal is temporarily disabled for your account");
      } else {
        toast.error(error.response?.data?.message || "Failed to send OTP");
      }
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
      const response = await axios.post(`${API_BASE_URL}/api/otp/withdrawal/verify`, {
        otpKey,
        otp: otpValue
      }, getAuthHeaders());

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
      await axios.post(`${API_BASE_URL}/api/otp/withdrawal/resend`, { otpKey }, getAuthHeaders());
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

  const selectPaymentMethod = (methodType: string) => {
    setMethod(methodType);

    if (profilePaymentMethods) {
      // Handle profile-based payment methods
      if (methodType === "bank") {
        const bankMethod = profilePaymentMethods.find((method: any) => method.type === 'bank');
        if (bankMethod) {
          setBankDetails(bankMethod.details);
        }
      } else if (methodType === "ewallet") {
        // Don't pre-fill anything for ewallet, let user select wallet type first
      }
    } else if (lastPaymentMethod && lastPaymentMethod.paymentMethod === methodType) {
      // Handle withdrawal history based payment methods (existing logic)
      if (methodType === "bank" && "bankName" in lastPaymentMethod.paymentDetails) {
        setBankDetails(lastPaymentMethod.paymentDetails as BankDetails);
      } else if ((methodType === "ewallet") &&
        "walletId" in lastPaymentMethod.paymentDetails) {
        setEWalletDetails({
          ...lastPaymentMethod.paymentDetails as EWalletDetails,
          type: lastPaymentMethod.paymentDetails.type
        });
        setEWalletType(lastPaymentMethod.paymentDetails.type);
      }
    }
  };

  const selectEWalletType = (type: string) => {
    setEWalletType(type);

    if (profilePaymentMethods && availableWallets.length > 0) {
      // Find the selected wallet and pre-fill the address
      const selectedWallet = availableWallets.find(wallet => wallet.type === type);
      if (selectedWallet) {
        setEWalletDetails({
          walletId: selectedWallet.address,
          type: type
        });
        setSelectedWallet(selectedWallet);
      }
    } else {
      setEWalletDetails({
        ...eWalletDetails,
        type: type
      });
    }
  };

  const handleBankDetailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setBankDetails({
      ...bankDetails,
      [event.target.name]: event.target.value
    });
  };

  const handleEWalletDetailChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setEWalletDetails({
      ...eWalletDetails,
      [event.target.name]: event.target.value,
      type: eWalletType
    });
  };

  const goBack = () => {
    if (step === 2) {
      setStep(1); // Go back to account selection
    } else if (step === 3) {
      setMethod("");
      setEWalletType("");
      setStep(2); // Go back to payment method selection
    }
  };

  const handleNextToPaymentMethod = () => {
    if (!selectedAccount) {
      toast.error("Please select an account");
      return;
    }
    setStep(2);
  };

  const handleNextToConfirmation = () => {
    // Validate fields before proceeding
    if (method === "bank") {
      if (!bankDetails.bankName || !bankDetails.accountHolderName || !bankDetails.accountNumber || !bankDetails.ifscCode) {
        toast.error("Please fill all bank details");
        return;
      }
    } else if (method === "ewallet") {
      if (!eWalletType) {
        toast.error("Please select an e-wallet type");
        return;
      }
      if (!eWalletDetails.walletId) {
        toast.error("Please enter wallet ID");
        return;
      }
    }

    setStep(3);
  };

  const handleAmountChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setAmount(event.target.value);
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();


    if (!otpVerified) {
      toast.error("Please verify OTP first");
      return;
    }

    if (!amount || Number(amount) < 1) {
      toast.error("Minimum withdrawal amount is $1");
      return;
    }

    setIsSubmitting(true);

    try {
      const selectedAccObj = accounts.find(acc => acc._id === selectedAccount);
      if (!selectedAccObj) {
        toast.error("Please select an account");
        setIsSubmitting(false);
        return;
      }

      // Replace the balance check with:
      if (withdrawalInfo && Number(amount) > withdrawalInfo.withdrawableBalance) {
        toast.error(
          withdrawalInfo.isPrincipalLocked
            ? "Withdrawal amount exceeds withdrawable balance. Principal is locked."
            : "Withdrawal amount exceeds available balance"
        );
        setIsSubmitting(false);
        return;
      }

      const withdrawalData = {
        accountId: selectedAccount,
        accountNumber: selectedAccObj.mt5Account,
        accountType: selectedAccObj.accountType,
        amount: amount,
        paymentMethod: method === "ewallet" ? eWalletType : method,
        bankDetails: method === "bank" ? bankDetails : undefined,
        eWalletDetails: method === "ewallet" ? eWalletDetails : undefined,
        otpVerified: true,
        withdrawalData: verifiedWithdrawalData
      };

      console.log("Submitting withdrawal request:", withdrawalData);

      await axios.post(`${API_BASE_URL}/api/withdrawals`, withdrawalData, getAuthHeaders());

      // Refresh withdrawal history
      const response = await axios.get(`${API_BASE_URL}/api/withdrawals/user`, getAuthHeaders());
      setWithdrawalHistory(response.data.data);

      // Reset form
      setAmount("");
      setMethod("");
      setEWalletType("");
      setHasOpenTrades(false);
      setOtpStep(false);
      setOtpValue("");
      setOtpVerified(false);
      setVerifiedWithdrawalData(null);
      setStep(1);
      toast.success("Withdrawal request submitted successfully!");
    } catch (error: any) {
      const errorMessage = error.response?.data?.message || "Failed to submit withdrawal request";

      // Check if withdrawal is disabled
      if (error.response?.data?.withdrawalDisabled) {
        setIsWithdrawalDisabled(true);
      }

      toast.error(errorMessage);

      // If there are open trades, also update the warning message
      if (error.response?.data?.hasOpenTrades) {
        setHasOpenTrades(true);
      }

      // Handle pending withdrawal error
      if (error.response?.data?.hasPendingWithdrawal) {
        // Optionally add visual feedback for pending withdrawal
        toast.error("Please wait for your pending withdrawal to be processed before submitting a new request.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Format date to readable format
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  // Find selected account details
  const selectedAccountDetails = accounts.find(acc => acc._id === selectedAccount);

  // Sort accounts by balance (highest first)
  const sortedAccounts = [...accounts].sort((a, b) => b.balance - a.balance);
  const topAccounts = sortedAccounts.slice(0, 5);
  const remainingAccounts = sortedAccounts.slice(5);

  // Get status badge class
  const getStatusBadgeClass = (status: string) => {
    switch (status.toLowerCase()) {
      case 'approved':
        return 'bg-green-100 text-green-800 dark:bg-green-800/20 dark:text-green-400';
      case 'rejected':
        return 'bg-red-100 text-red-800 dark:bg-red-800/20 dark:text-red-400';
      default:
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800/20 dark:text-yellow-400';
    }
  };

  return (
    <div className="space-y-6 relative">
      {/* Withdrawal Disabled Overlay */}
      {isWithdrawalDisabled && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
          onClick={() => setIsWithdrawalDisabled(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="max-w-md w-full mx-4 bg-gradient-to-br from-white to-gray-50 dark:from-gray-900 dark:to-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="text-center space-y-6">
              {/* Icon */}
              <div className="mx-auto w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center">
                <AlertCircle className="h-8 w-8 text-amber-600 dark:text-amber-400" />
              </div>

              {/* Title */}
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Withdrawal Temporarily Disabled
                </h3>
                <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                  We've temporarily disabled withdrawal functionality for your account. This is a routine security measure to ensure the safety of your funds.
                </p>
              </div>

              {/* Information Cards */}
              <div className="space-y-3 text-left">
                <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      <svg className="w-5 h-5 text-blue-600 dark:text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-blue-900 dark:text-blue-300 mb-1">
                        What you can do:
                      </h4>
                      <ul className="text-sm text-blue-800 dark:text-blue-400 space-y-1">
                        <li>• Continue trading normally</li>
                        <li>• Make deposits</li>
                        <li>• Access all other features</li>
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5">
                      <svg className="w-5 h-5 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636l-3.536 3.536m0 5.656l3.536 3.536M9.172 9.172L5.636 5.636m3.536 9.192l-3.536 3.536M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-5 0a4 4 0 11-8 0 4 4 0 018 0z" />
                      </svg>
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-purple-900 dark:text-purple-300 mb-1">
                        Need help?
                      </h4>
                      <p className="text-sm text-purple-800 dark:text-purple-400">
                        Contact our support team for immediate assistance regarding withdrawal access.
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col gap-3 pt-2">
                <Button
                  onClick={() => window.location.href = '/client/support/clientportal'}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white shadow-lg shadow-blue-500/30"
                >
                  Contact Support
                </Button>
                <Button
                  variant="outline"
                  onClick={() => window.location.href = '/client/dashboard'}
                  className="w-full"
                >
                  Return to Dashboard
                </Button>
              </div>

              {/* Footer Note */}
              <p className="text-xs text-gray-500 dark:text-gray-400 pt-2 border-t border-gray-200 dark:border-gray-700">
                Your account security is our top priority. Thank you for your understanding.
              </p>
            </div>
          </motion.div>
        </motion.div>
      )}

      <div>
        <h1 className="text-2xl font-bold tracking-tight">Withdraw Funds</h1>
        <p className="text-muted-foreground">
          Withdraw funds from your trading account to your preferred payment method.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="account-selection"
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
                        .sort((a, b) => b.balance - a.balance) // Sort accounts by balance in descending order
                        .map(account => (
                          <SelectItem key={account._id} value={account._id}>
                            {account.mt5Account} ({account.accountType}) - ${account.balance.toFixed(2)}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedAccountDetails && withdrawalInfo && (
                  <div className="p-4 rounded-lg border mt-4">
                    <h3 className="font-medium mb-2">Selected Account Details</h3>
                    <div className="space-y-1">
                      <p><strong>Account ID:</strong> {selectedAccountDetails.mt5Account}</p>
                      <p><strong>Account Type:</strong> {selectedAccountDetails.accountType}</p>
                      <p><strong>Available Balance:</strong> ${selectedAccountDetails.balance.toFixed(2)}</p>
                      <p><strong>Total Deposits:</strong> ${withdrawalInfo.totalDeposits.toFixed(2)}</p>
                      <p className="text-green-600 dark:text-green-400 font-semibold">
                        <strong>Withdrawable Balance:</strong> ${withdrawalInfo.withdrawableBalance.toFixed(2)}
                      </p>
                      {withdrawalInfo.isPrincipalLocked && (
                        <div className="mt-2 p-2 bg-yellow-50 dark:bg-yellow-900/20 rounded text-xs text-yellow-800 dark:text-yellow-400">
                          ⚠️ Principal amount is locked. You can only withdraw profits.
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <Button
                  className="w-full mt-6"
                  onClick={handleNextToPaymentMethod}
                  disabled={!selectedAccount}
                >
                  Next
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key="payment-methods"
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-lg border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={goBack}
                  className="mr-2"
                >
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
                        <Input
                          id="bankName"
                          name="bankName"
                          value={bankDetails.bankName}
                          onChange={handleBankDetailChange}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="accountHolderName">Account Holder Name</Label>
                        <Input
                          id="accountHolderName"
                          name="accountHolderName"
                          value={bankDetails.accountHolderName}
                          onChange={handleBankDetailChange}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="accountNumber">Account Number</Label>
                        <Input
                          id="accountNumber"
                          name="accountNumber"
                          value={bankDetails.accountNumber}
                          onChange={handleBankDetailChange}
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="ifscCode">IFSC Code</Label>
                        <Input
                          id="ifscCode"
                          name="ifscCode"
                          value={bankDetails.ifscCode}
                          onChange={handleBankDetailChange}
                          required
                        />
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
                          // Show wallets from profile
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
                          // Show default wallets (existing logic)
                          <>
                            <div
                              className={`p-3 border rounded-md text-center cursor-pointer hover:border-primary ${eWalletType === "bitcoin" ? "border-primary bg-primary/10" : ""}`}
                              onClick={() => selectEWalletType("bitcoin")}
                            >
                              Bitcoin
                            </div>
                            <div
                              className={`p-3 border rounded-md text-center cursor-pointer hover:border-primary ${eWalletType === "ethereum" ? "border-primary bg-primary/10" : ""}`}
                              onClick={() => selectEWalletType("ethereum")}
                            >
                              Ethereum
                            </div>
                            <div
                              className={`p-3 border rounded-md text-center cursor-pointer hover:border-primary ${eWalletType === "usdt" ? "border-primary bg-primary/10" : ""}`}
                              onClick={() => selectEWalletType("usdt")}
                            >
                              USDT
                            </div>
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
                            readOnly={profilePaymentMethods && selectedWallet ? true : false}
                            required
                          />
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {method && (
                  <Button
                    className="w-full mt-6"
                    onClick={handleNextToConfirmation}
                  >
                    Next
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                )}
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              key="withdrawal-form"
              initial={{ x: 20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 20, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="rounded-lg border bg-card p-6 shadow-sm"
            >
              <div className="flex items-center mb-4">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={goBack}
                  className="mr-2"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <h2 className="text-lg font-medium">Withdrawal Form</h2>
              </div>

              <form className="mt-4 space-y-4" onSubmit={handleSubmit}>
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

                <div>
                  <Label>Withdrawal Method</Label>
                  <div className="p-3 rounded-lg border mt-2">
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
                          <Input
                            id="bankName"
                            name="bankName"
                            value={bankDetails.bankName}
                            onChange={handleBankDetailChange}
                            readOnly={profilePaymentMethods ? true : false}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="accountHolderName">Account Holder Name</Label>
                          <Input
                            id="accountHolderName"
                            name="accountHolderName"
                            value={bankDetails.accountHolderName}
                            onChange={handleBankDetailChange}
                            readOnly={profilePaymentMethods ? true : false}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="accountNumber">Account Number</Label>
                          <Input
                            id="accountNumber"
                            name="accountNumber"
                            value={bankDetails.accountNumber}
                            onChange={handleBankDetailChange}
                            readOnly={profilePaymentMethods ? true : false}
                            required
                          />
                        </div>
                        <div>
                          <Label htmlFor="ifscCode">IFSC Code</Label>
                          <Input
                            id="ifscCode"
                            name="ifscCode"
                            value={bankDetails.ifscCode}
                            onChange={handleBankDetailChange}
                            readOnly={profilePaymentMethods ? true : false}
                            required
                          />
                        </div>
                      </motion.div>
                    )}

                    {method === "ewallet" && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-3 overflow-hidden"
                      >
                        <div>
                          <Label>E-Wallet Type</Label>
                          <div className="p-2 bg-muted rounded">
                            {eWalletType ? eWalletType.toUpperCase() : 'Not selected'}
                          </div>
                        </div>
                        <div>
                          <Label htmlFor="walletAddress">
                            {profilePaymentMethods && selectedWallet ? `${selectedWallet.name} Address` : 'Wallet Address'}
                          </Label>
                          <Input
                            id="walletAddress"
                            name="walletId"
                            value={eWalletDetails.walletId}
                            onChange={handleEWalletDetailChange}
                            readOnly={profilePaymentMethods && selectedWallet ? true : false}
                            required
                          />
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>

                <div>
                  <Label htmlFor="amount">Amount</Label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">$</span>
                    <Input
                      id="amount"
                      type="number"
                      placeholder="Enter amount"
                      min="1"
                      value={amount}
                      onChange={handleAmountChange}
                      className="pl-8"
                      required
                    />
                  </div>
                  <div className="mt-1 flex justify-between">
                    <p className="text-xs text-muted-foreground">Minimum withdrawal: $1</p>
                    {withdrawalInfo && (
                      <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                        Withdrawable: ${withdrawalInfo.withdrawableBalance.toFixed(2)}
                      </p>
                    )}
                  </div>
                </div>


                {/* Add this section after the amount input */}
                {!otpStep && (
                  <div>
                    <Button
                      type="button"
                      onClick={sendOTP}
                      disabled={
                        isWithdrawalDisabled ||  // ← ADD THIS
                        isOtpSending ||
                        !selectedAccount ||
                        !method ||
                        !amount ||
                        Number(amount) < 1 ||
                        (method === "bank" && (!bankDetails.bankName || !bankDetails.accountHolderName ||
                          !bankDetails.accountNumber || !bankDetails.ifscCode)) ||
                        (method === "ewallet" && (!eWalletType || !eWalletDetails.walletId)) ||
                        (withdrawalInfo ? Number(amount) > withdrawalInfo.withdrawableBalance : false)
                      }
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
                  </div>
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
                          <div className="h-5 w-5 text-green-600 dark:text-green-400">✓</div>
                          <p className="ml-3 text-sm text-green-600 dark:text-green-400">
                            OTP verified successfully. You can now proceed with withdrawal.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                )}


                <div className={`rounded-md p-3 ${hasOpenTrades ? 'bg-red-50 dark:bg-red-900/20' : 'bg-amber-50 dark:bg-amber-900/20'}`}>
                  <div className="flex">
                    <AlertCircle className={`h-5 w-5 ${hasOpenTrades ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`} />
                    <div className="ml-3">
                      <p className={`text-sm ${hasOpenTrades ? 'text-red-600 dark:text-red-400' : 'text-amber-600 dark:text-amber-400'}`}>
                        {hasOpenTrades
                          ? "Your trade is open. If you want to withdraw money, first close all your trades."
                          : "Withdrawals are processed within 1-3 business days. Bank transfers may take additional time."
                        }
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting || !amount || Number(amount) < 1 || !selectedAccount || !otpVerified}

                >
                  {isSubmitting ? "Processing..." : "Request Withdrawal"}
                </Button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="rounded-lg border bg-card p-6 shadow-sm">
          <h2 className="text-lg font-medium">Available Balance</h2>

          {isLoading.accounts ? (
            <div className="flex justify-center items-center py-12">
              <Loader className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              {/* Combined account list with scroll if needed */}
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
                  <th className="pb-2 text-left font-medium">Amount</th>
                  <th className="pb-2 text-left font-medium">Date</th>
                  <th className="pb-2 text-left font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {withdrawalHistory.length > 0 ? (
                  withdrawalHistory.map((withdrawal) => (
                    <tr key={withdrawal._id} className="border-b last:border-0">
                      <td className="py-3 text-sm">{withdrawal.accountNumber}</td>
                      <td className="py-3 text-sm">{withdrawal.paymentMethod === "bank" ? "Bank Transfer" :
                        withdrawal.paymentMethod === "card" ? "Credit Card" :
                          `E-Wallet (${withdrawal.paymentMethod})`}</td>
                      <td className="py-3 text-sm">${withdrawal.amount.toFixed(2)}</td>
                      <td className="py-3 text-sm">{formatDate(withdrawal.createdAt)}</td>
                      <td className="py-3 text-sm">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${getStatusBadgeClass(withdrawal.status)}`}
                        >
                          {withdrawal.status}
                        </span>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="py-3 text-center text-sm text-muted-foreground">
                      No withdrawal history found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}