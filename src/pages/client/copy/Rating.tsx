// FRONTEND\src\pages\client\copy\Rating.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Grid, List, ChevronDown, TrendingUp, ChevronUp } from 'lucide-react';

import { getAllMasters, type MasterTrader, type FilterOptions, type ViewMode } from './copyRatingApi';

// Master Trader Row Component
interface MasterTraderRowProps {
    trader: MasterTrader;
    onClick: () => void;
}

const MasterTraderRow: React.FC<MasterTraderRowProps> = ({ trader, onClick }) => {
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
        <>
            {/* Mobile Card View */}
            <div className="block md:hidden p-4 border-b bg-card border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-background cursor-pointer transition-colors" onClick={onClick}>
                <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 bg-background rounded-full flex items-center justify-center text-lg">
                            <span>{trader.avatar}</span>
                            <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-card rounded-full flex items-center justify-center text-xs border border-gray-200 dark:border-gray-600">
                                {getExpertiseBadge(trader.expertise)}
                            </span>
                        </div>
                        <div>
                            <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{trader.name}</h4>
                            <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{trader.expertise.replace('_', ' ')}</p>
                        </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRiskBadgeColor(trader.riskScore)}`}>
                        {trader.riskScore} risk
                    </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                        <div className="text-xs text-gray-500 mb-1">Growth</div>
                        <span className="text-green-600 dark:text-green-400 font-semibold text-sm">{trader.growth}</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 mb-1">Copiers</div>
                        <div className="flex items-center gap-2">
                            <span className="font-semibold dark:text-gray-100 text-sm">{trader.copiers}</span>
                            <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                                <TrendingUp size={10} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-between items-center">
                    <div>
                        <div className="text-xs text-gray-500 mb-1">Profit & Loss</div>
                        <span className="text-green-600 dark:text-green-400 font-semibold text-sm">${trader.profitLoss.toLocaleString()}</span>
                    </div>
                    <div>
                        <div className="text-xs text-gray-500 mb-1">Fees</div>
                        <span className={`font-semibold text-sm ${trader.fees === 'FREE' ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-gray-100'}`}>
                            {trader.fees}
                        </span>
                    </div>
                </div>
            </div>

            {/* Desktop Row View */}
            <div className="hidden md:grid grid-cols-6 gap-4 p-4 border-b bg-card border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-background cursor-pointer transition-colors items-center" onClick={onClick}>
                <div className="flex items-center gap-3">
                    <div className="relative w-10 h-10 bg-background rounded-full flex items-center justify-center text-lg">
                        <span>{trader.avatar}</span>
                        <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-card rounded-full flex items-center justify-center text-xs border border-gray-200 dark:border-gray-600">
                            {getExpertiseBadge(trader.expertise)}
                        </span>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100 text-sm">{trader.name}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 capitalize">{trader.expertise.replace('_', ' ')}</p>
                    </div>
                </div>

                <div>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRiskBadgeColor(trader.riskScore)}`}>
                        {trader.riskScore} risk
                    </span>
                </div>

                <div>
                    <span className="text-green-600 dark:text-green-400 font-semibold">{trader.growth}</span>
                </div>

                <div className="flex flex-col gap-1">
                    <span className="text-green-600 dark:text-green-400 font-semibold">${trader.profitLoss.toLocaleString()}</span>
                    <span className="text-gray-500 dark:text-gray-400 text-sm">$0</span>
                </div>

                <div className="flex items-center gap-2">
                    <span className="font-semibold dark:text-gray-100">{trader.copiers}</span>
                    <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                        <TrendingUp size={12} />
                        <span className="text-xs">{trader.copiers}</span>
                    </div>
                </div>

                <div>
                    <span className={`font-semibold ${trader.fees === 'FREE' ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-gray-100'}`}>
                        {trader.fees}
                    </span>
                </div>
            </div>
        </>
    );
};

// Master Trader Card Component
interface MasterTraderCardProps {
    trader: MasterTrader;
    onClick: () => void;
}

const MasterTraderCard: React.FC<MasterTraderCardProps> = ({ trader, onClick }) => {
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
        <div
            className="bg-card border border-gray-200 dark:border-gray-700 rounded-lg p-5 cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 hover:shadow-lg transition-all"
            onClick={onClick}
        >
            <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                    <div className="relative w-12 h-12 bg-background rounded-full flex items-center justify-center text-xl">
                        <span>{trader.avatar}</span>
                        <span className="absolute -bottom-1 -right-1 w-5 h-5 bg-background rounded-full flex items-center justify-center text-xs border border-gray-200 dark:border-gray-600">
                            {getExpertiseBadge(trader.expertise)}
                        </span>
                    </div>
                    <div>
                        <h4 className="font-semibold text-gray-900 dark:text-gray-100">{trader.name}</h4>
                        <p className="text-sm text-gray-500 dark:text-gray-400 capitalize">{trader.expertise.replace('_', ' ')}</p>
                    </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getRiskBadgeColor(trader.riskScore)}`}>
                    {trader.riskScore} risk
                </span>
            </div>

            <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Growth</p>
                    <p className="font-semibold text-green-600 dark:text-green-400">{trader.growth}</p>
                </div>
                <div className="text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Copier</p>
                    <p className="font-semibold dark:text-gray-100">{trader.copiers}</p>
                </div>
                <div className="text-center">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Fees</p>
                    <p className={`font-semibold ${trader.fees === 'FREE' ? 'text-green-600 dark:text-green-400' : 'text-gray-900 dark:text-gray-100'}`}>
                        {trader.fees}
                    </p>
                </div>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">Profit And Loss</p>
                <div className="flex justify-between items-center">
                    <span className="text-lg font-semibold text-green-600 dark:text-green-400">
                        ${trader.profitLoss.toLocaleString()}
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">$0</span>
                </div>
            </div>
        </div>
    );
};

// Pagination Component
interface PaginationProps {
    currentPage: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
    onPageChange: (page: number) => void;
    onItemsPerPageChange: (items: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({
    currentPage,
    totalPages,
    totalItems,
    itemsPerPage,
    onPageChange,
    onItemsPerPageChange
}) => {
    const startItem = (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    const getPageNumbers = () => {
        const pages = [];
        const maxPagesToShow = 5;

        if (totalPages <= maxPagesToShow) {
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 5; i++) {
                    pages.push(i);
                }
            } else if (currentPage >= totalPages - 2) {
                for (let i = totalPages - 4; i <= totalPages; i++) {
                    pages.push(i);
                }
            } else {
                for (let i = currentPage - 2; i <= currentPage + 2; i++) {
                    pages.push(i);
                }
            }
        }

        return pages;
    };

    return (
        <div className="flex flex-col sm:flex-row justify-between items-center mt-6 pt-4 gap-4">
            <div className="flex items-center gap-4 text-sm text-gray-600 dark:text-gray-400">
                <span>Showing {startItem} to {endItem} of {totalItems} traders</span>

                <div className="flex items-center gap-2">
                    <span>Rows per page:</span>
                    <div className="relative">
                        <select
                            value={itemsPerPage}
                            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
                            className="appearance-none bg-card border border-gray-300 dark:border-gray-600 rounded px-3 py-1 pr-8 focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900 dark:text-gray-100"
                        >
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                        </select>
                        <ChevronDown size={14} className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 dark:text-gray-400 pointer-events-none" />
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm hover:border-blue-500 hover:text-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-card text-gray-900 dark:text-gray-100"
                >
                    Previous
                </button>

                <div className="flex items-center gap-1">
                    {currentPage > 3 && totalPages > 5 && (
                        <>
                            <button
                                onClick={() => onPageChange(1)}
                                className="w-8 h-8 border border-gray-300 dark:border-gray-600 rounded text-sm hover:border-blue-500 hover:text-blue-500 transition-colors bg-card text-gray-900 dark:text-gray-100"
                            >
                                1
                            </button>
                            {currentPage > 4 && <span className="px-1 text-gray-500 dark:text-gray-400">...</span>}
                        </>
                    )}

                    {getPageNumbers().map((pageNumber) => (
                        <button
                            key={pageNumber}
                            onClick={() => onPageChange(pageNumber)}
                            className={`w-8 h-8 border rounded text-sm transition-colors ${currentPage === pageNumber
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'border-gray-300 dark:border-gray-600 hover:border-blue-500 hover:text-blue-500 bg-card text-gray-900 dark:text-gray-100'
                                }`}
                        >
                            {pageNumber}
                        </button>
                    ))}

                    {currentPage < totalPages - 2 && totalPages > 5 && (
                        <>
                            {currentPage < totalPages - 3 && <span className="px-1 text-gray-500 dark:text-gray-400">...</span>}
                            <button
                                onClick={() => onPageChange(totalPages)}
                                className="w-8 h-8 border border-gray-300 dark:border-gray-600 rounded text-sm hover:border-blue-500 hover:text-blue-500 transition-colors bg-card text-gray-900 dark:text-gray-100"
                            >
                                {totalPages}
                            </button>
                        </>
                    )}
                </div>

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded text-sm hover:border-blue-500 hover:text-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors bg-card text-gray-900 dark:text-gray-100"
                >
                    Next
                </button>
            </div>
        </div>
    );
};

// Main Rating Component
const Rating = () => {
    const navigate = useNavigate();
    const [viewMode, setViewMode] = useState<ViewMode>('list');
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilter, setShowFilter] = useState(false);

    const [filteredTraders, setFilteredTraders] = useState<MasterTrader[]>([]);
    const [allTraders, setAllTraders] = useState<MasterTrader[]>([]);
    const [isLoadingTraders, setIsLoadingTraders] = useState(true);

    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const [filters, setFilters] = useState<FilterOptions>({
        showFirst: 'risk_score',
        minInvestment: '',
        duration: '',
        expertise: 'all'
    });

    // Calculate pagination
    const totalItems = filteredTraders.length;
    const totalPages = Math.ceil(totalItems / itemsPerPage);
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const currentTraders = filteredTraders.slice(startIndex, endIndex);


    useEffect(() => {
        const fetchTraders = async () => {
            try {
                setIsLoadingTraders(true);
                const response = await getAllMasters();
                setAllTraders(response.data);
                setFilteredTraders(response.data);
            } catch (error) {
                console.error('Failed to fetch traders:', error);
                // You might want to show an error toast here
            } finally {
                setIsLoadingTraders(false);
            }
        };

        fetchTraders();
    }, []);

    // Apply filters and search
    useEffect(() => {
        let filtered = [...allTraders];

        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(trader =>
                trader.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                trader.id.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Minimum investment filter
        if (filters.minInvestment) {
            const minAmount = parseFloat(filters.minInvestment);
            filtered = filtered.filter(trader => trader.minInvestment <= minAmount);
        }

        // Expertise filter
        if (filters.expertise && filters.expertise !== 'all') {
            filtered = filtered.filter(trader => trader.expertise === filters.expertise);
        }

        // Sorting based on showFirst filter
        switch (filters.showFirst) {
            case 'risk_score':
                filtered.sort((a, b) => a.riskScore - b.riskScore);
                break;
            case 'top_winners':
                filtered.sort((a, b) => parseFloat(b.growth.replace('%', '')) - parseFloat(a.growth.replace('%', '')));
                break;
            case 'most_popular':
                filtered.sort((a, b) => b.copiers - a.copiers);
                break;
            default:
                break;
        }

        setFilteredTraders(filtered);
        setCurrentPage(1); // Reset to first page when filters change
    }, [searchTerm, filters, allTraders]);

    const handleTraderClick = (traderId: string) => {
        navigate(`/client/copy-trading/master/${traderId}`);
    };

    const handlePageChange = (page: number) => {
        setCurrentPage(page);
    };

    const handleItemsPerPageChange = (items: number) => {
        setItemsPerPage(items);
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setFilters({
            showFirst: 'risk_score',
            minInvestment: '',
            duration: '',
            expertise: 'all'
        });
    };

    const hasActiveFilters = filters.showFirst !== 'risk_score' || filters.minInvestment || filters.expertise !== 'all';

    return (
        <div className="p-4 sm:p-6 max-w-7xl rounded-2xl mx-auto bg-background min-h-screen">
            <div className="mb-6">
                <h1 className="text-2xl font-semibold text-gray-900 dark:text-gray-100 mb-2">Master Traders Rating</h1>
                <p className="text-gray-600 dark:text-gray-400 text-sm">{totalItems} master traders displayed</p>
            </div>

            {/* Search and Controls Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-center mb-6 gap-4">
                <div className="relative flex-1 max-w-md w-full">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 dark:text-gray-500" size={20} />
                    <input
                        type="text"
                        placeholder="Search traders..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-background text-gray-900 dark:text-gray-100"
                    />
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowFilter(!showFilter)}
                        className={`flex items-center gap-2 px-4 py-2 border rounded-md transition-colors ${showFilter || hasActiveFilters
                            ? 'border-blue-500 text-blue-500 bg-blue-50 dark:bg-blue-900/20'
                            : 'border-gray-300 dark:border-gray-600 hover:border-blue-500 hover:text-blue-500 bg-background text-gray-700 dark:text-gray-300'
                            }`}
                    >
                        <Filter size={16} />
                        Filter
                        {showFilter ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>

                    <div className="flex border border-gray-300 dark:border-gray-600 rounded-md overflow-hidden">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 transition-colors ${viewMode === 'list'
                                ? 'bg-blue-600 text-white'
                                : 'bg-card text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                                }`}
                        >
                            <List size={16} />
                        </button>
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 transition-colors ${viewMode === 'grid'
                                ? 'bg-blue-600 text-white'
                                : 'bg-card text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700'
                                }`}
                        >
                            <Grid size={16} />
                        </button>
                    </div>
                </div>
            </div>

            {/* Inline Filter Section */}
            {showFilter && (
                <div className="bg-card border border-gray-200 dark:border-gray-700 rounded-lg p-4 mb-6">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Show First</label>
                            <select
                                value={filters.showFirst}
                                onChange={(e) => setFilters(prev => ({
                                    ...prev,
                                    showFirst: e.target.value as FilterOptions['showFirst']
                                }))}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-card text-gray-900 dark:text-gray-100"
                            >
                                <option value="risk_score">Risk Score</option>
                                <option value="top_winners">Top Winners</option>
                                <option value="most_popular">Most Popular</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Minimum Investment</label>
                            <input
                                type="number"
                                placeholder="Enter amount"
                                value={filters.minInvestment}
                                onChange={(e) => setFilters(prev => ({
                                    ...prev,
                                    minInvestment: e.target.value
                                }))}
                                min="0"
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-card text-gray-900 dark:text-gray-100"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Duration</label>
                            <select
                                value={filters.duration}
                                onChange={(e) => setFilters(prev => ({
                                    ...prev,
                                    duration: e.target.value
                                }))}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-card text-gray-900 dark:text-gray-100"
                            >
                                <option value="">All Durations</option>
                                <option value="1_week">1 Week</option>
                                <option value="1_month">1 Month</option>
                                <option value="3_months">3 Months</option>
                                <option value="6_months">6 Months</option>
                                <option value="1_year">1 Year</option>
                            </select>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Expertise</label>
                            <select
                                value={filters.expertise}
                                onChange={(e) => setFilters(prev => ({
                                    ...prev,
                                    expertise: e.target.value as FilterOptions['expertise']
                                }))}
                                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-card text-gray-900 dark:text-gray-100"
                            >
                                <option value="all">All Expertise</option>
                                <option value="legend">Legend</option>
                                <option value="expert">Expert</option>
                                <option value="vertical_take_off">Vertical Take-off</option>
                                <option value="young_talent">Young Talent</option>
                                <option value="new_comers">New Comers</option>
                            </select>
                        </div>
                    </div>

                    {hasActiveFilters && (
                        <div className="flex justify-end mt-4">
                            <button
                                onClick={resetFilters}
                                className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                                Reset Filters
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* Active Filters Display */}
            {hasActiveFilters && !showFilter && (
                <div className="flex flex-wrap items-center gap-3 mb-4 p-3 bg-card rounded-md text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Active filters:</span>
                    {filters.showFirst !== 'risk_score' && (
                        <span className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200">
                            Sort: {filters.showFirst.replace('_', ' ')}
                        </span>
                    )}
                    {filters.minInvestment && (
                        <span className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200">
                            Min Investment: ${filters.minInvestment}
                        </span>
                    )}
                    {filters.expertise !== 'all' && (
                        <span className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded text-xs text-gray-800 dark:text-gray-200">
                            Expertise: {filters.expertise.replace('_', ' ')}
                        </span>
                    )}
                    <button
                        onClick={resetFilters}
                        className="text-blue-600 dark:text-blue-400 hover:underline text-xs"
                    >
                        Clear all
                    </button>
                </div>
            )}

            {/* Loading State */}
            {isLoadingTraders ? (
                <div className="space-y-4">
                    {viewMode === 'list' ? (
                        <div className="bg-background border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden mb-6">
                            <div className="hidden md:grid grid-cols-6 gap-4 p-4 bg-background border-b border-gray-200 dark:border-gray-600 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                <div>Name</div>
                                <div>Risk Score</div>
                                <div>Growth</div>
                                <div>Profit and Loss</div>
                                <div>Copier</div>
                                <div>Fees</div>
                            </div>
                            {[...Array(itemsPerPage)].map((_, index) => (
                                <div key={index} className="hidden md:grid grid-cols-6 gap-4 p-4 border-b border-gray-100 dark:border-gray-700 items-center">
                                    <div className="flex items-center gap-3">
                                        <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                                        <div className="space-y-2">
                                            <div className="w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                            <div className="w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                        </div>
                                    </div>
                                    <div className="w-16 h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                                    <div className="w-12 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                    <div className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                    <div className="w-12 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                    <div className="w-12 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                </div>
                            ))}
                            {/* Mobile skeleton */}
                            <div className="block md:hidden">
                                {[...Array(itemsPerPage)].map((_, index) => (
                                    <div key={index} className="p-4 border-b border-gray-100 dark:border-gray-700">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                                                <div className="space-y-2">
                                                    <div className="w-20 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                                    <div className="w-16 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                                </div>
                                            </div>
                                            <div className="w-16 h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="w-12 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                            <div className="w-12 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                            <div className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                            <div className="w-12 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {[...Array(itemsPerPage)].map((_, index) => (
                                <div key={index} className="bg-card border border-gray-200 dark:border-gray-700 rounded-lg p-5">
                                    <div className="flex items-start justify-between mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                                            <div className="space-y-2">
                                                <div className="w-24 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                                <div className="w-20 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                            </div>
                                        </div>
                                        <div className="w-16 h-6 bg-gray-200 dark:bg-gray-700 rounded-full animate-pulse"></div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-4 mb-4">
                                        <div className="text-center space-y-2">
                                            <div className="w-12 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
                                            <div className="w-16 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
                                        </div>
                                        <div className="text-center space-y-2">
                                            <div className="w-12 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
                                            <div className="w-8 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
                                        </div>
                                        <div className="text-center space-y-2">
                                            <div className="w-12 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
                                            <div className="w-12 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mx-auto"></div>
                                        </div>
                                    </div>
                                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                                        <div className="w-20 h-3 bg-gray-200 dark:bg-gray-700 rounded animate-pulse mb-2"></div>
                                        <div className="flex justify-between items-center">
                                            <div className="w-20 h-5 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                            <div className="w-8 h-4 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            ) : (
                <>

                    {/* Traders List/Grid */}

                    {viewMode === 'list' ? (
                        <div className="bg-background border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden mb-6">
                            <div>
                                <div className="hidden md:grid grid-cols-6 gap-4 p-4 bg-background border-b border-gray-200 dark:border-gray-600 text-xs font-semibold text-gray-600 dark:text-gray-300 uppercase tracking-wider">
                                    <div>Name</div>
                                    <div>Risk Score</div>
                                    <div>Growth</div>
                                    <div>Profit and Loss</div>
                                    <div>Copier</div>
                                    <div>Fees</div>
                                </div>
                                {currentTraders.map((trader) => (
                                    <MasterTraderRow
                                        key={trader.id}
                                        trader={trader}
                                        onClick={() => handleTraderClick(trader.id)}
                                    />
                                ))}
                            </div>
                        </div>

                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                            {currentTraders.map((trader) => (
                                <MasterTraderCard
                                    key={trader.id}
                                    trader={trader}
                                    onClick={() => handleTraderClick(trader.id)}
                                />
                            ))}
                        </div>
                    )}

                </>
            )}
            {/* Pagination */}
            <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
                onItemsPerPageChange={handleItemsPerPageChange}
            />
        </div>
    );
};

export default Rating;