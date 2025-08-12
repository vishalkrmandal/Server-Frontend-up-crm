// FRONTEND\src\pages\client\copy\Master.tsx
import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ExternalLink, TrendingUp } from 'lucide-react';
// Add these imports
import { getMasterDetails, type MasterTrader } from './copyRatingApi';
import ActivityChart from './components/ActivityChart';

const MasterProfile = () => {
    const { traderId } = useParams<{ traderId: string }>();
    const navigate = useNavigate();
    const [trader, setTrader] = useState<MasterTrader | null>(null);
    const [performancePeriod, setPerformancePeriod] = useState<'1W' | '1M' | '3M' | '6M' | 'ALL'>('3M');

    // Replace the existing useEffect with this:
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchTraderDetails = async () => {
            if (!traderId) return;

            try {
                setIsLoading(true);
                const response = await getMasterDetails(traderId);
                setTrader(response.data);
            } catch (error) {
                console.error('Failed to fetch trader details:', error);
                setTrader(null);
            } finally {
                setIsLoading(false);
            }
        };

        fetchTraderDetails();
    }, [traderId]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background p-6">
                <div className="max-w-6xl mx-auto">
                    {/* Header skeleton */}
                    <div className="mb-6">
                        <div className="w-32 h-10 bg-gray-200 dark:bg-gray-700 rounded-md animate-pulse"></div>
                    </div>

                    {/* Main content skeleton */}
                    <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
                        <div className="flex flex-col lg:flex-row gap-6">
                            <div className="w-20 h-20 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                            <div className="flex-1 space-y-4">
                                <div className="w-48 h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                <div className="w-32 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="space-y-2">
                                            <div className="w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                            <div className="w-20 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Additional skeleton sections */}
                    <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
                        <div className="w-64 h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-4"></div>
                        <div className="space-y-2">
                            <div className="w-full h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                            <div className="w-3/4 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    if (!trader) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen text-center bg-white dark:bg-gray-900">
                <h2 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-4">Trader not found</h2>
                <button
                    onClick={() => navigate('/client/copy-trading/rating')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                >
                    Back to Rating
                </button>
            </div>
        );
    }

    const getRiskBadgeColor = (risk: number) => {
        if (risk <= 2) return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
        if (risk <= 4) return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
    };

    const getExpertiseBadge = (expertise: string) => {
        const badges = {
            'legend': '⭐',
            'expert': '🏆',
            'vertical_take_off': '🚀',
            'young_talent': '💫',
            'new_comers': '🌟'
        };
        return badges[expertise as keyof typeof badges] || '📈';
    };

    return (
        <div className="min-h-screen bg-background p-6">
            <div className="max-w-6xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <button
                        onClick={() => navigate('/client/copy-trading/rating')}
                        className="flex items-center gap-2 px-4 py-2 bg-card border border-gray-300 dark:border-gray-600 rounded-md hover:border-blue-500 hover:text-blue-500 transition-colors text-gray-700 dark:text-gray-300"
                    >
                        <ArrowLeft size={20} />
                        Back to Rating
                    </button>
                </div>

                {/* Trader Info Section */}
                <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
                    <div className="flex flex-col lg:flex-row justify-between items-start gap-6">
                        <div className="flex flex-col lg:flex-row gap-6 flex-1">
                            <div className="relative w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center text-4xl flex-shrink-0">
                                <span>{trader.avatar}</span>
                                <span className="absolute -bottom-1 -right-1 w-6 h-6 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center text-sm border-2 border-gray-200 dark:border-gray-600">
                                    {getExpertiseBadge(trader.expertise)}
                                </span>
                            </div>

                            <div className="flex-1">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">{trader.name}</h1>
                                <p className="text-gray-600 dark:text-gray-400 mb-4 capitalize">{trader.expertise.replace('_', ' ')}</p>

                                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Risk score</p>
                                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getRiskBadgeColor(trader.riskScore)}`}>
                                            {trader.riskScore} risk
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Capital</p>
                                        <p className="font-semibold text-gray-900 dark:text-gray-100">${trader.capital}</p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Fee</p>
                                        <p className={`font-semibold ${trader.fees === 'FREE' ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-gray-100'}`}>
                                            {trader.fees}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-1">Active Since</p>
                                        <p className="font-semibold text-gray-900 dark:text-gray-100">{trader.activeSince}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="text-center lg:text-right">
                            <button className="w-full lg:w-48 bg-green-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors mb-2">
                                SET UP COPYING
                            </button>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Minimum investment ${trader.minInvestment}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Description */}
                <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4">Description Of The Strategy</h3>
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed mb-4">{trader.description}</p>
                    {trader.telegramLink && (
                        <div className="flex items-center gap-2 text-sm">
                            <span className="text-gray-600 dark:text-gray-400">Join:</span>
                            <a
                                href={trader.telegramLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                            >
                                {trader.telegramLink}
                                <ExternalLink size={14} />
                            </a>
                        </div>
                    )}
                </div>

                {/* Performance Section */}
                <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Performance</h3>
                        <div className="flex gap-1 flex-wrap">
                            {['1W', '1M', '3M', '6M', 'ALL'].map(period => (
                                <button
                                    key={period}
                                    onClick={() => setPerformancePeriod(period as any)}
                                    className={`px-3 py-1 text-xs rounded transition-colors ${performancePeriod === period
                                        ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                                        : 'border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-500 bg-white dark:bg-gray-800'
                                        }`}
                                >
                                    {period}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Profit</p>
                            <p className="text-xl font-semibold text-green-600 dark:text-green-400">{trader.performance?.profit}</p>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Copier</p>
                            <div className="flex items-center gap-2">
                                <span className="text-xl font-semibold text-gray-900 dark:text-gray-100">{trader.performance?.copier}</span>
                                <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                    <TrendingUp size={12} />
                                    <span className="text-sm">{trader.performance?.copier}</span>
                                </div>
                            </div>
                        </div>
                        <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-2">Profit And Loss</p>
                            <div className="flex justify-between items-center">
                                <span className="text-xl font-semibold text-green-600 dark:text-green-400">
                                    ${trader.performance?.profitAndLoss}
                                </span>
                                <span className="text-gray-500 dark:text-gray-400">$0</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Account Details and Risk Management */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                    <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6">Account details</h3>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Unrealized Profit</p>
                                <p className={`font-semibold ${trader.accountDetails?.unrealizedProfit !== undefined && trader.accountDetails?.unrealizedProfit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                    ${trader.accountDetails?.unrealizedProfit ?? 0}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Account Balance</p>
                                <p className="font-semibold text-gray-900 dark:text-gray-100">${trader.accountDetails?.accountBalance}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Master Trader Bonus</p>
                                <p className="font-semibold text-gray-900 dark:text-gray-100">${trader.accountDetails?.masterTraderBonus}</p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Lever</p>
                                <p className="font-semibold text-gray-900 dark:text-gray-100">1:{trader.accountDetails?.lever}</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6">Risk management</h3>
                        <div className="space-y-4">
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Maximum Unrealized Loss</p>
                                <p className="font-semibold text-red-600 dark:text-red-400">
                                    ${trader.riskManagement?.maxUnrealizedLoss.toLocaleString()}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Maximum Loss Duration</p>
                                <p className="font-semibold text-gray-900 dark:text-gray-100">{trader.riskManagement?.maxLossDuration}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Activity Chart */}
                <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-xl p-6 mb-6">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">Activity</h3>
                        <div className="flex gap-1 flex-wrap">
                            {['1W', '1M', '3M', '6M', 'ALL'].map(period => (
                                <button
                                    key={period}
                                    onClick={() => setPerformancePeriod(period as any)}
                                    className={`px-3 py-1 text-xs rounded transition-colors ${performancePeriod === period
                                        ? 'bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900'
                                        : 'border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-blue-500 hover:text-blue-500 bg-white dark:bg-gray-800'
                                        }`}
                                >
                                    {period}
                                </button>
                            ))}
                        </div>
                    </div>

                    <ActivityChart
                        data={
                            trader.activityData?.[performancePeriod]
                                ? trader.activityData[performancePeriod].map(({ date, value }) => ({ date, value }))
                                : []
                        }
                        period={performancePeriod}
                    />
                </div>

                {/* Chronicle Section */}
                <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-xl p-6">
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-6">Chronicle</h3>

                    <div className="flex gap-0.5 mb-6 bg-background p-0.5 rounded-lg">
                        <button className="flex-1 py-2 px-4 text-xs font-medium bg-green-600 text-white rounded-md">
                            CLOSED ORDERS
                        </button>
                        <button className="flex-1 py-2 px-4 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-md transition-colors">
                            OPEN ORDERS (1)
                        </button>
                        <button className="flex-1 py-2 px-4 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-md transition-colors">
                            BALANCE TRANSACTIONS
                        </button>
                    </div>

                    <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden">
                        <div className="grid grid-cols-4 gap-4 p-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                            <div>TRADES</div>
                            <div>CLOSING TIME</div>
                            <div>LENGTH OF TIME</div>
                            <div>PROFIT</div>
                        </div>

                        {(trader.trades?.length ?? 0) > 0 ? (
                            trader.trades?.map((trade) => (
                                <div key={trade.id} className="grid grid-cols-4 gap-4 p-3 border-b border-gray-100 dark:border-gray-700 last:border-b-0 items-center">
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">{trade.openTime.split(' ')[0]}</div>
                                        <div className="flex items-center gap-2 flex-wrap">
                                            <span className={`w-4 h-4 rounded text-xs text-white flex items-center justify-center ${trade.type === 'buy' ? 'bg-green-600' : 'bg-red-600'
                                                }`}>
                                                {trade.type === 'buy' ? '↗' : '↙'}
                                            </span>
                                            <span className="text-xs text-gray-500 dark:text-gray-400">{trade.id}</span>
                                            <span className="text-xs font-medium text-gray-900 dark:text-gray-100">{trade.symbol}</span>
                                        </div>
                                    </div>
                                    <div className="text-sm text-gray-900 dark:text-gray-100">
                                        {trade.closeTime ? trade.closeTime.split(' ')[1] : '-'}
                                    </div>
                                    <div className="text-sm text-gray-900 dark:text-gray-100">{trade.duration}</div>
                                    <div>
                                        <span className={`font-semibold ${trade.profit >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                            ${trade.profit.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                                <p>No trades available</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MasterProfile;