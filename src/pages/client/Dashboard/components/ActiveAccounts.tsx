// Frontend/src/pages/client/Dashboard/components/ActiveAccounts.tsx

import { useState } from "react";
import {
    AlertCircle, Award, ChevronDown, ChevronUp, CreditCard, Crown, Medal,
    // MoreHorizontal,
    RefreshCw, Trophy
} from "lucide-react";

const SERVER_NAME = import.meta.env.VITE_SERVER_NAME;

// Active Accounts
type ActiveAccount = {
    _id: string;
    name: string;
    accountType: string;
    mt5Account: string;
    balance: number;
    equity: number;
    profitLoss: number;
    leverage: string;
    // groupName: string;
};

interface ActiveAccountsProps {
    accounts: ActiveAccount[];
    theme: any; // You can replace 'any' with your Theme type
    onRefresh: () => Promise<void>;
}

const ActiveAccounts: React.FC<ActiveAccountsProps> = ({
    accounts,
    // theme, 
    onRefresh
}) => {
    const [refreshing, setRefreshing] = useState(false);

    const handleRefresh = async () => {
        setRefreshing(true);
        await onRefresh();
        setRefreshing(false);
    };

    const getAccountTypeColor = (type: string) => {
        switch (type.toLowerCase()) {
            case 'standard': return 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-400';
            case 'pro': return 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-400';
            case 'vip': return 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-400';
            default: return 'bg-muted text-muted-foreground';
        }
    };

    const getRankIcon = (rank: number) => {
        switch (rank) {
            case 1:
                return <Crown className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500" />;
            case 2:
                return <Medal className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />;
            case 3:
                return <Award className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500" />;
            default:
                return <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />;
        }
    };

    const getRankColor = (rank: number) => {
        switch (rank) {
            case 1:
                return 'bg-gradient-to-r from-yellow-400 to-yellow-600';
            case 2:
                return 'bg-gradient-to-r from-gray-400 to-gray-600';
            case 3:
                return 'bg-gradient-to-r from-orange-400 to-orange-600';
            default:
                return 'bg-gradient-to-r from-blue-400 to-blue-600';
        }
    };

    const sortedAccounts = [...accounts].sort((a, b) => (b.balance || 0) - (a.balance || 0));

    return (
        <div className="bg-card text-card-foreground rounded-lg shadow-sm border border-border p-3">
            <div className="flex items-center justify-between mb-4 p-6 pb-0">
                <div className="flex items-center gap-3">
                    <div className="p-3 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-600 shadow-lg">
                        <CreditCard className="w-3 h-3 text-white" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-foreground">Active Accounts</h3>
                        <p className="text-sm text-muted-foreground">{accounts.length} accounts connected</p>
                        <div className="flex flex-col-1 text-sm text-muted-foreground">
                            <h3 className="text-sm font-semibold text-foreground">Server Name:</h3>
                            <h3 className="text-sm font-semibold text-muted-foreground">&nbsp;{SERVER_NAME}</h3>
                        </div>
                    </div>
                </div>
                <button
                    onClick={handleRefresh}
                    disabled={refreshing}
                    className="flex items-center space-x-1 px-3 py-1 text-sm text-muted-foreground hover:text-foreground disabled:opacity-50 transition-colors rounded-lg hover:bg-muted"
                >
                    <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
                    <span>Refresh</span>
                </button>
            </div>

            {/* <div className="space-y-4 max-h-96 overflow-y-auto"> */}
            <div className="flex-1 overflow-y-auto space-y-4 max-h-96 p-2 -mr-1 sm:p-2 sm:-mr-2">
                {sortedAccounts.length > 0 ? sortedAccounts.map((account, index) => (
                    <div
                        key={account._id || `account-${index}`}
                        className={`relative border rounded-lg p-4 transition-all duration-200 hover:shadow-md cursor-pointer ${index < 3
                            ? 'border-yellow-200 dark:border-yellow-800 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10'
                            : 'border-border hover:border-primary/50'
                            }`}
                    >

                        {/* Rank Badge */}
                        <div className="absolute -top-2 -left-2">
                            <div className={`w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center text-white font-bold text-xs sm:text-sm ${getRankColor(index + 1)}`}>
                                {index + 1}
                            </div>
                        </div>
                        <div className="flex items-start justify-between mb-1 ml-4">
                            <div>
                                <div className="flex items-center space-x-2">
                                    {getRankIcon(index + 1)}
                                    <h4 className="font-medium text-foreground">{account.name}</h4>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAccountTypeColor(account.accountType)}`}>
                                        {account.accountType}
                                    </span>
                                    {/* {index < 3 && (
                                        <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-400 text-xs rounded-full font-medium">
                                            {index === 0 ? 'Gold' : index === 1 ? 'Silver' : 'Bronze'}
                                        </span>
                                    )} */}
                                </div>
                                <p className="text-sm text-muted-foreground">MT5: {account.mt5Account}</p>
                            </div>
                            {/* <button className="p-1 hover:bg-muted rounded">
                                <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
                            </button> */}
                        </div>

                        <div className="grid grid-cols-3 gap-4 text-sm">
                            <div>
                                <p className="text-muted-foreground text-xs mb-1">Balance</p>
                                <p className="font-semibold text-foreground">${(account.balance || 0).toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs mb-1">Equity</p>
                                <p className="font-semibold text-foreground">${(account.equity || 0).toLocaleString()}</p>
                            </div>
                            <div>
                                <p className="text-muted-foreground text-xs mb-1">P&L</p>
                                <p className={`font-semibold flex items-center ${(account.profitLoss || 0) >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                    {(account.profitLoss || 0) >= 0 ? <ChevronUp className="h-3 w-3 mr-1" /> : <ChevronDown className="h-3 w-3 mr-1" />}
                                    {(account.profitLoss || 0) >= 0 ? '+' : ''}${(account.profitLoss || 0).toFixed(2)}
                                </p>
                            </div>
                        </div>

                        <div className="mt-1 pt-1 border-t border-border">
                            <div className="flex justify-between text-xs text-muted-foreground">
                                <span>Leverage: {account.leverage}</span>
                                {/* <span>Group: {account.groupName}</span> */}
                            </div>
                        </div>

                        {/* Progress Bar - Performance Score */}
                        <div className="mt-2">
                            <div className="flex justify-between text-xs text-muted-foreground mb-1">
                                <span>Performance Score</span>
                                <span>
                                    {Math.round(((account.balance || 0) / (sortedAccounts[0]?.balance || 1)) * 100)}%
                                </span>
                            </div>
                            <div className="w-full bg-muted rounded-full h-2">
                                <div
                                    className={`h-2 rounded-full transition-all duration-500 ${index < 3 ? 'bg-gradient-to-r from-yellow-400 to-orange-500' : 'bg-primary'
                                        }`}
                                    style={{
                                        width: `${((account.balance || 0) / (sortedAccounts[0]?.balance || 1)) * 100}%`
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                )) : (
                    <div className="text-center py-8 text-muted-foreground">
                        <AlertCircle className="h-8 w-8 mx-auto mb-2 text-muted-foreground/50" />
                        <p>No active accounts found</p>
                        <p className="text-sm mt-1">Connect your trading accounts to get started</p>
                    </div>
                )}
            </div>
        </div >
    );
};

export default ActiveAccounts;