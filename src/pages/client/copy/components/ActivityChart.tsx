// FRONTEND\src\pages\client\copy\components\ActivityChart.tsx
import React, { useMemo } from 'react';

interface ActivityChartProps {
    data: Array<{ date: string; value: number; }>;
    period: '1W' | '1M' | '3M' | '6M' | 'ALL';
}

const ActivityChart: React.FC<ActivityChartProps> = ({ data, period }) => {
    const { chartData, maxValue, minValue } = useMemo(() => {
        if (!data || data.length === 0) {
            return { chartData: [], maxValue: 0, minValue: 0 };
        }

        const values = data.map(d => d.value);
        const max = Math.max(...values);
        const min = Math.min(...values);
        const range = max - min || 1;

        const chartData = data.map((point, index) => ({
            ...point,
            x: (index / (data.length - 1)) * 100, // X position as percentage
            y: ((max - point.value) / range) * 100, // Y position as percentage (inverted for SVG)
        }));

        return { chartData, maxValue: max, minValue: min };
    }, [data]);

    const formatValue = (value: number) => {
        if (value >= 1000) {
            return `$${(value / 1000).toFixed(1)}k`;
        }
        return `$${value.toFixed(0)}`;
    };

    const formatDate = (dateStr: string, period: string) => {
        const date = new Date(dateStr);
        switch (period) {
            case '1W':
            case '1M':
                return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            case '3M':
            case '6M':
                return date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
            case 'ALL':
                return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            default:
                return dateStr;
        }
    };

    // Create path for the line chart
    const createPath = () => {
        if (chartData.length < 2) return '';

        let path = `M ${chartData[0].x} ${chartData[0].y}`;

        for (let i = 1; i < chartData.length; i++) {
            path += ` L ${chartData[i].x} ${chartData[i].y}`;
        }

        return path;
    };

    // Create path for the area fill
    const createAreaPath = () => {
        if (chartData.length < 2) return '';

        let path = `M ${chartData[0].x} 100`;
        path += ` L ${chartData[0].x} ${chartData[0].y}`;

        for (let i = 1; i < chartData.length; i++) {
            path += ` L ${chartData[i].x} ${chartData[i].y}`;
        }

        path += ` L ${chartData[chartData.length - 1].x} 100 Z`;

        return path;
    };

    // Generate Y-axis labels
    const yAxisLabels = useMemo(() => {
        const labels = [];
        const steps = 5;
        for (let i = 0; i <= steps; i++) {
            const value = maxValue - ((maxValue - minValue) * i / steps);
            labels.push({
                value: formatValue(value),
                y: (i / steps) * 100
            });
        }
        return labels;
    }, [maxValue, minValue]);

    // Generate X-axis labels
    const xAxisLabels = useMemo(() => {
        if (chartData.length === 0) return [];

        const labelCount = period === '1W' || period === '1M' ? 4 : 6;
        const step = Math.floor(chartData.length / labelCount);
        const labels = [];

        for (let i = 0; i < chartData.length; i += step) {
            if (i < chartData.length) {
                labels.push({
                    label: formatDate(chartData[i].date, period),
                    x: chartData[i].x
                });
            }
        }

        // Always include the last point
        if (chartData.length > 0) {
            const lastPoint = chartData[chartData.length - 1];
            labels[labels.length - 1] = {
                label: formatDate(lastPoint.date, period),
                x: lastPoint.x
            };
        }

        return labels;
    }, [chartData, period]);

    if (!data || data.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center bg-gray-50 dark:bg-gray-800 rounded-lg">
                <p className="text-gray-500 dark:text-gray-400">No activity data available</p>
            </div>
        );
    }

    return (
        <div className="h-72 w-full relative bg-white dark:bg-gray-800 rounded-lg overflow-hidden">
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 h-full w-16 flex flex-col justify-between py-4">
                {yAxisLabels.map((label, index) => (
                    <div
                        key={index}
                        className="text-xs text-gray-500 dark:text-gray-400 text-right pr-2"
                        style={{ transform: 'translateY(-50%)' }}
                    >
                        {label.value}
                    </div>
                ))}
            </div>

            {/* Main chart area */}
            <div className="ml-16 mr-4 h-full relative">
                <svg
                    className="w-full h-full"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                >
                    {/* Grid lines */}
                    <defs>
                        <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.1" className="text-gray-200 dark:text-gray-700" />
                        </pattern>
                    </defs>
                    <rect width="100" height="120" fill="url(#grid)" />

                    {/* Area fill */}
                    <path
                        d={createAreaPath()}
                        fill="url(#gradient)"
                        className="opacity-30"
                    />

                    {/* Line */}
                    <path
                        d={createPath()}
                        fill="none"
                        stroke="rgb(59, 130, 246)"
                        strokeWidth="0.5"
                        className="drop-shadow-sm"
                    />

                    {/* Data points */}
                    {chartData.map((point, index) => (
                        <circle
                            key={index}
                            cx={point.x}
                            cy={point.y}
                            r="0.4"
                            fill="rgb(59, 130, 246)"
                            className="drop-shadow-sm"
                        />
                    ))}

                    {/* Gradient definition */}
                    <defs>
                        <linearGradient id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="rgb(59, 130, 246)" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="rgb(59, 130, 246)" stopOpacity="0.1" />
                        </linearGradient>
                    </defs>
                </svg>
            </div>

            {/* X-axis labels */}
            <div className="absolute bottom-0 left-16 right-4 h-6 flex justify-between items-center">
                {xAxisLabels.map((label, index) => (
                    <div
                        key={index}
                        className="text-xs text-gray-500 dark:text-gray-400"
                        style={{
                            position: 'absolute',
                            left: `${label.x}%`,
                            transform: 'translateX(-50%)'
                        }}
                    >
                        {label.label}
                    </div>
                ))}
            </div>

            {/* Current value indicator */}
            {chartData.length > 0 && (
                <div className="absolute top-4 right-4 bg-blue-500 text-white px-2 py-1 rounded text-sm font-semibold">
                    {formatValue(chartData[chartData.length - 1].value)}
                </div>
            )}
        </div>
    );
};

export default ActivityChart;