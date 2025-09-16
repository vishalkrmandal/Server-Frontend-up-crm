// FRONTEND\src\pages\client\copy\data\masterTradersData.ts

// Types
export interface MasterTrader {
    id: string;
    name: string;
    avatar: string;
    riskScore: number;
    growth: string;
    profitLoss: number;
    copiers: number;
    fees: string;
    expertise: 'legend' | 'expert' | 'vertical_take_off' | 'young_talent' | 'new_comers';
    capital: number;
    activeSince: string;
    minInvestment: number;
    description: string;
    telegramLink?: string;
    performance: {
        profit: string;
        copier: number;
        profitAndLoss: number;
    };
    accountDetails: {
        unrealizedProfit: number;
        accountBalance: number;
        masterTraderBonus: number;
        lever: number;
    };
    riskManagement: {
        maxUnrealizedLoss: number;
        maxLossDuration: string;
    };
    trades: Array<{
        id: string;
        symbol: string;
        type: 'buy' | 'sell';
        openTime: string;
        closeTime: string;
        duration: string;
        profit: number;
        status: 'closed' | 'open';
    }>;
    monthlyPerformance: Array<{
        month: string;
        profit: number;
        trades: number;
        winRate: number;
    }>;
    activityData: {
        '2W': Array<{ date: string; value: number; }>;
        '1M': Array<{ date: string; value: number; }>;
        '3M': Array<{ date: string; value: number; }>;
        '6M': Array<{ date: string; value: number; }>;
        'ALL': Array<{ date: string; value: number; }>;
    };
}

export interface FilterOptions {
    showFirst: 'risk_score' | 'top_winners' | 'most_popular';
    minInvestment: string;
    duration: string;
    expertise: 'all' | 'legend' | 'expert' | 'vertical_take_off' | 'young_talent' | 'new_comers';
}

export type ViewMode = 'list' | 'grid';

// Helper function to generate realistic activity data
const generateActivityData = (startValue: number, growth: string) => {
    const growthRate = parseFloat(growth.replace('%', '').replace('+', '')) / 100;
    const now = new Date();

    // Generate 2W data (14 days)
    const twoWeeks = [];
    for (let i = 13; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        const baseGrowth = (growthRate / 365) * (14 - i);
        const randomVariation = (Math.random() - 0.5) * 0.02; // ±1% daily variation
        const value = startValue * (1 + baseGrowth + randomVariation);
        twoWeeks.push({
            date: date.toISOString().split('T')[0],
            value: Math.max(0, Math.round(value * 100) / 100)
        });
    }

    // Generate 1M data (30 days)
    const oneMonth = [];
    for (let i = 29; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        const baseGrowth = (growthRate / 365) * (30 - i);
        const randomVariation = (Math.random() - 0.5) * 0.03;
        const value = startValue * (1 + baseGrowth + randomVariation);
        oneMonth.push({
            date: date.toISOString().split('T')[0],
            value: Math.max(0, Math.round(value * 100) / 100)
        });
    }

    // Generate 3M data (90 days)
    const threeMonths = [];
    for (let i = 89; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        const baseGrowth = (growthRate / 365) * (90 - i);
        const randomVariation = (Math.random() - 0.5) * 0.04;
        const value = startValue * (1 + baseGrowth + randomVariation);
        threeMonths.push({
            date: date.toISOString().split('T')[0],
            value: Math.max(0, Math.round(value * 100) / 100)
        });
    }

    // Generate 6M data (180 days)
    const sixMonths = [];
    for (let i = 179; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        const baseGrowth = (growthRate / 365) * (180 - i);
        const randomVariation = (Math.random() - 0.5) * 0.05;
        const value = startValue * (1 + baseGrowth + randomVariation);
        sixMonths.push({
            date: date.toISOString().split('T')[0],
            value: Math.max(0, Math.round(value * 100) / 100)
        });
    }

    // Generate ALL data (1 year)
    const allTime = [];
    for (let i = 364; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(now.getDate() - i);
        const baseGrowth = (growthRate / 365) * (365 - i);
        const randomVariation = (Math.random() - 0.5) * 0.06;
        const value = startValue * (1 + baseGrowth + randomVariation);
        allTime.push({
            date: date.toISOString().split('T')[0],
            value: Math.max(0, Math.round(value * 100) / 100)
        });
    }

    return {
        '2W': twoWeeks,
        '1M': oneMonth,
        '3M': threeMonths,
        '6M': sixMonths,
        'ALL': allTime
    };
};

// Mock Data
export const mockMasterTraders: MasterTrader[] = [
    {
        id: 'PRIME_TRADERS',
        name: 'PRIME_TRADERS',
        avatar: '👨‍💼',
        riskScore: 1,
        growth: '+34%',
        profitLoss: 15890,
        copiers: 174,
        fees: '35%',
        expertise: 'vertical_take_off',
        capital: 273.99,
        activeSince: '529d',
        minInvestment: 27,
        description: 'welcome to PRIME TRADERS( A group of Expert traders ) , We are providing safe and secure trading strategies to make profit for our copiers, stay with us and make safe profit thanks you Telegram channel: https://t.me/prime_traders1',
        telegramLink: 'https://t.me/prime_traders1',
        performance: {
            profit: '2.94%',
            copier: 174,
            profitAndLoss: 203.0
        },
        accountDetails: {
            unrealizedProfit: -24.02,
            accountBalance: 298.01,
            masterTraderBonus: 0.00,
            lever: 1500
        },
        riskManagement: {
            maxUnrealizedLoss: -19588.00,
            maxLossDuration: '19d'
        },
        trades: [
            {
                id: '0.01',
                symbol: 'GBPUSD',
                type: 'buy',
                openTime: '2025-07-28 11:32',
                closeTime: '2025-07-28 11:35',
                duration: '3m 16s',
                profit: 1.00,
                status: 'closed'
            },
            {
                id: '0.01',
                symbol: 'GBPUSD',
                type: 'buy',
                openTime: '2025-07-28 10:00',
                closeTime: '2025-07-28 10:15',
                duration: '15m 45s',
                profit: 1.00,
                status: 'closed'
            }
        ],
        monthlyPerformance: [
            { month: 'Jan 2025', profit: 2890, trades: 45, winRate: 87 },
            { month: 'Dec 2024', profit: 3200, trades: 52, winRate: 89 },
            { month: 'Nov 2024', profit: 1800, trades: 38, winRate: 82 }
        ],
        activityData: generateActivityData(1000, '+34%')
    },
    {
        id: 'Advisor_Fx',
        name: 'Advisor_Fx',
        avatar: '👔',
        riskScore: 1,
        growth: '+89%',
        profitLoss: 10430,
        copiers: 43,
        fees: '29%',
        expertise: 'vertical_take_off',
        capital: 450.75,
        activeSince: '342d',
        minInvestment: 50,
        description: 'Professional forex advisor with over 5 years of experience. Specializing in major currency pairs and risk management.',
        performance: {
            profit: '4.2%',
            copier: 43,
            profitAndLoss: 125.5
        },
        accountDetails: {
            unrealizedProfit: 15.30,
            accountBalance: 465.05,
            masterTraderBonus: 25.00,
            lever: 1000
        },
        riskManagement: {
            maxUnrealizedLoss: -8500.00,
            maxLossDuration: '12d'
        },
        trades: [
            {
                id: '0.02',
                symbol: 'EURUSD',
                type: 'sell',
                openTime: '2025-07-28 09:15',
                closeTime: '2025-07-28 11:20',
                duration: '2h 5m',
                profit: 15.50,
                status: 'closed'
            },
            {
                id: '0.01',
                symbol: 'GBPJPY',
                type: 'buy',
                openTime: '2025-07-27 14:30',
                closeTime: '2025-07-27 16:45',
                duration: '2h 15m',
                profit: 8.75,
                status: 'closed'
            }
        ],
        monthlyPerformance: [
            { month: 'Jan 2025', profit: 1890, trades: 28, winRate: 92 },
            { month: 'Dec 2024', profit: 2100, trades: 31, winRate: 88 }
        ],
        activityData: generateActivityData(800, '+89%')
    },
    {
        id: 'Dubai_Traders',
        name: 'Dubai_Traders',
        avatar: '🏙️',
        riskScore: 1,
        growth: '+107%',
        profitLoss: 3220,
        copiers: 162,
        fees: '34%',
        expertise: 'vertical_take_off',
        capital: 890.25,
        activeSince: '445d',
        minInvestment: 100,
        description: 'Elite trading group from Dubai with expertise in Middle Eastern markets and commodity trading.',
        performance: {
            profit: '6.8%',
            copier: 162,
            profitAndLoss: 290.8
        },
        accountDetails: {
            unrealizedProfit: 45.60,
            accountBalance: 935.85,
            masterTraderBonus: 50.00,
            lever: 2000
        },
        riskManagement: {
            maxUnrealizedLoss: -12000.00,
            maxLossDuration: '8d'
        },
        trades: [
            {
                id: '0.05',
                symbol: 'XAUUSD',
                type: 'buy',
                openTime: '2025-07-28 08:00',
                closeTime: '2025-07-28 12:30',
                duration: '4h 30m',
                profit: 125.00,
                status: 'closed'
            }
        ],
        monthlyPerformance: [
            { month: 'Jan 2025', profit: 3220, trades: 67, winRate: 85 }
        ],
        activityData: generateActivityData(1200, '+107%')
    },
    {
        id: 'WolfOfFX',
        name: 'WolfOfFX',
        avatar: '🐺',
        riskScore: 1,
        growth: '+21%',
        profitLoss: 2106,
        copiers: 18,
        fees: '30%',
        expertise: 'expert',
        capital: 650.00,
        activeSince: '287d',
        minInvestment: 75,
        description: 'Aggressive trading strategy with focus on high-frequency trading and scalping techniques.',
        performance: {
            profit: '3.2%',
            copier: 18,
            profitAndLoss: 89.5
        },
        accountDetails: {
            unrealizedProfit: 8.90,
            accountBalance: 658.90,
            masterTraderBonus: 15.00,
            lever: 1200
        },
        riskManagement: {
            maxUnrealizedLoss: -5000.00,
            maxLossDuration: '15d'
        },
        trades: [
            {
                id: '0.1',
                symbol: 'EURJPY',
                type: 'sell',
                openTime: '2025-07-28 13:45',
                closeTime: '2025-07-28 13:58',
                duration: '13m',
                profit: 12.30,
                status: 'closed'
            },
            {
                id: '0.05',
                symbol: 'USDCAD',
                type: 'buy',
                openTime: '2025-07-28 10:20',
                closeTime: '2025-07-28 10:35',
                duration: '15m',
                profit: 7.80,
                status: 'closed'
            }
        ],
        monthlyPerformance: [
            { month: 'Jan 2025', profit: 980, trades: 156, winRate: 78 }
        ],
        activityData: generateActivityData(500, '+21%')
    },
    {
        id: 'Miami_Fx',
        name: 'Miami_Fx',
        avatar: '🌴',
        riskScore: 1,
        growth: '+12%',
        profitLoss: 1270,
        copiers: 8,
        fees: '33%',
        expertise: 'young_talent',
        capital: 380.50,
        activeSince: '156d',
        minInvestment: 30,
        description: 'Young and dynamic trader from Miami focusing on cryptocurrency and forex markets.',
        performance: {
            profit: '1.8%',
            copier: 8,
            profitAndLoss: 45.2
        },
        accountDetails: {
            unrealizedProfit: 2.50,
            accountBalance: 383.00,
            masterTraderBonus: 5.00,
            lever: 800
        },
        riskManagement: {
            maxUnrealizedLoss: -2500.00,
            maxLossDuration: '5d'
        },
        trades: [
            {
                id: '0.01',
                symbol: 'BTCUSD',
                type: 'buy',
                openTime: '2025-07-28 16:00',
                closeTime: '2025-07-28 18:30',
                duration: '2h 30m',
                profit: 45.20,
                status: 'closed'
            }
        ],
        monthlyPerformance: [
            { month: 'Jan 2025', profit: 320, trades: 15, winRate: 73 }
        ],
        activityData: generateActivityData(300, '+12%')
    },
    {
        id: 'EmpowerWealth',
        name: 'EmpowerWealth',
        avatar: '💎',
        riskScore: 1,
        growth: '+13%',
        profitLoss: 319,
        copiers: 10,
        fees: '30%',
        expertise: 'new_comers',
        capital: 250.00,
        activeSince: '89d',
        minInvestment: 25,
        description: 'New trading service focused on wealth building through systematic trading approach.',
        performance: {
            profit: '1.3%',
            copier: 10,
            profitAndLoss: 12.8
        },
        accountDetails: {
            unrealizedProfit: 1.20,
            accountBalance: 251.20,
            masterTraderBonus: 0.00,
            lever: 500
        },
        riskManagement: {
            maxUnrealizedLoss: -1000.00,
            maxLossDuration: '3d'
        },
        trades: [
            {
                id: '0.01',
                symbol: 'USDJPY',
                type: 'buy',
                openTime: '2025-07-28 11:00',
                closeTime: '2025-07-28 14:20',
                duration: '3h 20m',
                profit: 3.40,
                status: 'closed'
            }
        ],
        monthlyPerformance: [
            { month: 'Jan 2025', profit: 85, trades: 8, winRate: 87 }
        ],
        activityData: generateActivityData(200, '+13%')
    },
    {
        id: 'Dubai_Team',
        name: 'Dubai_Team',
        avatar: '👥',
        riskScore: 1,
        growth: '+33.6%',
        profitLoss: 1785,
        copiers: 33,
        fees: 'FREE',
        expertise: 'legend',
        capital: 1200.00,
        activeSince: '678d',
        minInvestment: 200,
        description: 'Legendary trading team with proven track record and free fee structure for limited time.',
        performance: {
            profit: '8.9%',
            copier: 33,
            profitAndLoss: 567.2
        },
        accountDetails: {
            unrealizedProfit: 89.50,
            accountBalance: 1289.50,
            masterTraderBonus: 100.00,
            lever: 3000
        },
        riskManagement: {
            maxUnrealizedLoss: -25000.00,
            maxLossDuration: '25d'
        },
        trades: [
            {
                id: '0.1',
                symbol: 'EURUSD',
                type: 'sell',
                openTime: '2025-07-28 09:30',
                closeTime: '2025-07-28 15:45',
                duration: '6h 15m',
                profit: 89.50,
                status: 'closed'
            },
            {
                id: '0.05',
                symbol: 'GBPUSD',
                type: 'buy',
                openTime: '2025-07-27 12:00',
                closeTime: '2025-07-27 17:30',
                duration: '5h 30m',
                profit: 67.80,
                status: 'closed'
            }
        ],
        monthlyPerformance: [
            { month: 'Jan 2025', profit: 1785, trades: 45, winRate: 91 },
            { month: 'Dec 2024', profit: 1920, trades: 52, winRate: 89 }
        ],
        activityData: generateActivityData(1500, '+33.6%')
    }
];