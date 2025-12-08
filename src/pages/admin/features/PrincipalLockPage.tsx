import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader, Search, Lock, Unlock, ShieldCheck } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

interface AccountLockData {
    _id: string;
    mt5Account: string;
    accountType: string;
    balance: number;
    totalDeposits: number;
    withdrawableBalance: number;
    principalLocked: boolean;
    user: {
        _id: string;
        firstname: string;
        lastname: string;
        email: string;
    };
}

export default function PrincipalLockPage() {
    const [accounts, setAccounts] = useState<AccountLockData[]>([]);
    const [filteredAccounts, setFilteredAccounts] = useState<AccountLockData[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isTogglingAll, setIsTogglingAll] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [masterToggle, setMasterToggle] = useState(false);

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // Get token from localStorage
    const getToken = () => localStorage.getItem('adminToken');
    const sessionId = sessionStorage.getItem('sessionId');
    const sessionToken = sessionStorage.getItem('sessionToken');

    // API headers with auth token
    const getAuthHeaders = () => ({
        headers: {
            Authorization: `Bearer ${getToken()}`,
            'X-Session-ID': sessionId || '',
            'X-Session-Token': sessionToken || ''
        }
    });

    const fetchAccounts = async () => {
        setIsLoading(true);
        try {
            const response = await axios.get(
                `${API_BASE_URL}/api/admin/principal-lock`,
                getAuthHeaders()
            );
            setAccounts(response.data.data);
            setFilteredAccounts(response.data.data);

            // Update master toggle based on current state
            if (response.data.data.length > 0) {
                const allLocked = response.data.data.every((acc: AccountLockData) => acc.principalLocked);
                setMasterToggle(allLocked);
            }
        } catch (error: any) {
            toast.error("Failed to fetch accounts");
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAccounts();
    }, []);

    useEffect(() => {
        const filtered = accounts.filter(
            (account) =>
                account.user.firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                account.user.lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                account.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                account.mt5Account.includes(searchTerm)
        );
        setFilteredAccounts(filtered);
        setCurrentPage(1);
    }, [searchTerm, accounts]);

    const handleToggleLock = async (accountId: string, currentStatus: boolean) => {
        try {
            await axios.put(
                `${API_BASE_URL}/api/admin/principal-lock/${accountId}`,
                { principalLocked: !currentStatus },
                getAuthHeaders()
            );

            // Update the specific account in both arrays
            const updateAccount = (account: AccountLockData) =>
                account._id === accountId
                    ? { ...account, principalLocked: !currentStatus }
                    : account;

            const updatedAccounts = accounts.map(updateAccount);
            setAccounts(updatedAccounts);
            setFilteredAccounts(filteredAccounts.map(updateAccount));

            // Update master toggle
            const allLocked = updatedAccounts.every(acc => acc.principalLocked);
            setMasterToggle(allLocked);

            toast.success(`Principal ${!currentStatus ? 'locked' : 'unlocked'} successfully`);
        } catch (error: any) {
            toast.error("Failed to toggle principal lock");
            console.error(error);
        }
    };

    const handleMasterToggle = async () => {
        const newLockStatus = !masterToggle;
        setIsTogglingAll(true);

        try {
            await axios.put(
                `${API_BASE_URL}/api/admin/principal-lock/toggle-all`,
                { principalLocked: newLockStatus },
                getAuthHeaders()
            );

            // Update all accounts in state
            const updatedAccounts = accounts.map(account => ({
                ...account,
                principalLocked: newLockStatus
            }));

            setAccounts(updatedAccounts);
            setFilteredAccounts(updatedAccounts.filter(
                (account) =>
                    account.user.firstname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    account.user.lastname.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    account.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    account.mt5Account.includes(searchTerm)
            ));

            setMasterToggle(newLockStatus);
            toast.success(`Principal ${newLockStatus ? 'locked' : 'unlocked'} for all accounts successfully`);
        } catch (error: any) {
            toast.error("Failed to toggle principal lock for all accounts");
            console.error(error);
        } finally {
            setIsTogglingAll(false);
        }
    };

    // Pagination calculations
    const totalPages = Math.ceil(filteredAccounts.length / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentAccounts = filteredAccounts.slice(startIndex, endIndex);

    // Generate page numbers
    const getPageNumbers = () => {
        const pages: number[] = [];
        const maxVisible = 9;

        if (totalPages <= maxVisible) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            pages.push(1);

            let start = Math.max(2, currentPage - 3);
            let end = Math.min(totalPages - 1, currentPage + 3);

            if (currentPage <= 4) {
                end = Math.min(totalPages - 1, 7);
            }

            if (currentPage >= totalPages - 3) {
                start = Math.max(2, totalPages - 6);
            }

            for (let i = start; i <= end; i++) {
                pages.push(i);
            }

            if (end < totalPages) {
                pages.push(totalPages);
            }
        }

        return pages;
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const handlePrevious = () => {
        if (currentPage > 1) {
            setCurrentPage(currentPage - 1);
        }
    };

    const handleNext = () => {
        if (currentPage < totalPages) {
            setCurrentPage(currentPage + 1);
        }
    };

    // Calculate lock statistics
    const lockedCount = accounts.filter(acc => acc.principalLocked).length;
    const unlockedCount = accounts.length - lockedCount;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">Principal Lock Management</h1>
                <p className="text-muted-foreground">
                    Manage principal amount locking for client accounts
                </p>
            </div>

            {/* Search Bar and Actions */}
            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        placeholder="Search by name, email, or account number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9"
                    />
                </div>

                {/* Master Lock/Unlock Toggle Button */}
                <div className="flex items-center gap-3 px-4 py-2 rounded-lg border bg-card">
                    <div className="flex items-center gap-2">
                        {masterToggle ? (
                            <Lock className="h-4 w-4 text-yellow-600" />
                        ) : (
                            <Unlock className="h-4 w-4 text-green-600" />
                        )}
                        <span className="text-sm font-medium">
                            {masterToggle ? 'All Locked' : 'All Unlocked'}
                        </span>
                    </div>
                    <Switch
                        checked={masterToggle}
                        onCheckedChange={handleMasterToggle}
                        disabled={isTogglingAll || accounts.length === 0}
                    />
                </div>

                <Button onClick={fetchAccounts} variant="outline">
                    Refresh
                </Button>
            </div>

            {/* Status Statistics */}
            {accounts.length > 0 && (
                <div className="grid grid-cols-3 gap-4">
                    <div className="flex items-center gap-3 p-4 rounded-lg border bg-card">
                        <div className="p-2 rounded-full bg-blue-100 dark:bg-blue-900/20">
                            <ShieldCheck className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{accounts.length}</p>
                            <p className="text-sm text-muted-foreground">Total Accounts</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 rounded-lg border bg-card">
                        <div className="p-2 rounded-full bg-yellow-100 dark:bg-yellow-900/20">
                            <Lock className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{lockedCount}</p>
                            <p className="text-sm text-muted-foreground">Locked Accounts</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 p-4 rounded-lg border bg-card">
                        <div className="p-2 rounded-full bg-green-100 dark:bg-green-900/20">
                            <Unlock className="h-5 w-5 text-green-600 dark:text-green-400" />
                        </div>
                        <div>
                            <p className="text-2xl font-bold">{unlockedCount}</p>
                            <p className="text-sm text-muted-foreground">Unlocked Accounts</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Accounts Table */}
            <div className="rounded-lg border bg-card shadow-sm">
                <div className="overflow-x-auto">
                    {isLoading ? (
                        <div className="flex justify-center items-center py-12">
                            <Loader className="h-8 w-8 animate-spin text-muted-foreground" />
                        </div>
                    ) : (
                        <>
                            <table className="w-full">
                                <thead className="border-b">
                                    <tr>
                                        <th className="px-4 py-3 text-left font-medium">Client</th>
                                        <th className="px-4 py-3 text-left font-medium">MT5 Account</th>
                                        <th className="px-4 py-3 text-left font-medium">Account Type</th>
                                        <th className="px-4 py-3 text-right font-medium">Balance</th>
                                        <th className="px-4 py-3 text-right font-medium">Total Deposits</th>
                                        <th className="px-4 py-3 text-right font-medium">Withdrawable</th>
                                        <th className="px-4 py-3 text-center font-medium">Principal Lock</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {currentAccounts.length > 0 ? (
                                        currentAccounts.map((account) => (
                                            <tr key={account._id} className="border-b last:border-0">
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-col">
                                                        <span className="font-medium">
                                                            {account.user.firstname} {account.user.lastname}
                                                        </span>
                                                        <span className="text-sm text-muted-foreground">
                                                            {account.user.email}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">{account.mt5Account}</td>
                                                <td className="px-4 py-3">{account.accountType}</td>
                                                <td className="px-4 py-3 text-right">${account.balance.toFixed(2)}</td>
                                                <td className="px-4 py-3 text-right">${account.totalDeposits.toFixed(2)}</td>
                                                <td className="px-4 py-3 text-right text-green-600 dark:text-green-400 font-medium">
                                                    ${account.withdrawableBalance.toFixed(2)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-center gap-2">
                                                        {account.principalLocked ? (
                                                            <Lock className="h-4 w-4 text-yellow-600" />
                                                        ) : (
                                                            <Unlock className="h-4 w-4 text-green-600" />
                                                        )}
                                                        <Switch
                                                            checked={account.principalLocked}
                                                            onCheckedChange={() => handleToggleLock(account._id, account.principalLocked)}
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                                                No accounts found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>

                            {/* Pagination */}
                            {filteredAccounts.length > 0 && (
                                <div className="flex items-center justify-between px-4 py-3 border-t">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-muted-foreground">Show</span>
                                        <select
                                            value={itemsPerPage}
                                            onChange={(e) => {
                                                setItemsPerPage(Number(e.target.value));
                                                setCurrentPage(1);
                                            }}
                                            className="h-9 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                                        >
                                            <option value={10}>10</option>
                                            <option value={25}>25</option>
                                            <option value={50}>50</option>
                                            <option value={100}>100</option>
                                        </select>
                                        <span className="text-sm text-muted-foreground">entries</span>
                                    </div>

                                    <div className="text-sm text-muted-foreground">
                                        Showing {startIndex + 1} to {Math.min(endIndex, filteredAccounts.length)} of {filteredAccounts.length} clients
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <button
                                            onClick={handlePrevious}
                                            disabled={currentPage === 1}
                                            className="h-9 px-3 rounded-md border border-input bg-background text-sm font-medium hover:bg-accent hover:text-accent-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Previous
                                        </button>

                                        {getPageNumbers().map((page, index) => (
                                            <button
                                                key={index}
                                                onClick={() => handlePageChange(page)}
                                                className={`h-9 min-w-[36px] px-3 rounded-md text-sm font-medium ${currentPage === page
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'border border-input bg-background hover:bg-accent hover:text-accent-foreground'
                                                    }`}
                                            >
                                                {page}
                                            </button>
                                        ))}

                                        {currentPage < totalPages - 4 && totalPages > 9 && (
                                            <span className="px-2 text-muted-foreground">...</span>
                                        )}

                                        <button
                                            onClick={handleNext}
                                            disabled={currentPage === totalPages}
                                            className="h-9 px-3 rounded-md border border-input bg-background text-sm font-medium hover:bg-accent hover:text-accent-foreground disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            Next
                                        </button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}