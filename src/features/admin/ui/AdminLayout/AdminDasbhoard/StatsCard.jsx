import React from "react";
import { FiArrowUp, FiArrowDown } from "react-icons/fi";

const STATUS_STYLES = {
    danger: {
        tile: "bg-status-danger text-status-danger-text",
        border: "border-status-danger-border",
        bar: "bg-status-danger-border",
    },
    warning: {
        tile: "bg-status-warning text-status-warning-text",
        border: "border-status-warning-border",
        bar: "bg-status-warning-border",
    },
    info: {
        tile: "bg-status-info text-status-info-text",
        border: "border-status-info-border",
        bar: "bg-status-info-border",
    },
    success: {
        tile: "bg-status-success text-status-success-text",
        border: "border-status-success-border",
        bar: "bg-status-success-border",
    },
};

const StatsCard = ({
    label,
    value,
    change,
    trend = [],
    icon,
    status = "info",
}) => {
    const Icon = icon;
    const isPositive = change >= 0;
    const formattedValue =
        typeof value === "number" ? value.toLocaleString() : value;

    const styles = STATUS_STYLES[status] || STATUS_STYLES.info;

    const hasTrend = trend && trend.length > 0;
    const displayTrend = hasTrend ? [...trend] : [];

    const normalizedTrend =
        displayTrend.length > 0
            ? displayTrend.map((v) => {
                  const max = Math.max(...displayTrend, 1);
                  return max > 0 ? (v / max) * 32 : 4;
              })
            : [];

    const trendMin = displayTrend.length > 0 ? Math.min(...displayTrend) : 0;
    const trendMax = displayTrend.length > 0 ? Math.max(...displayTrend) : 0;
    const trendAvg =
        displayTrend.length > 0
            ? (
                  displayTrend.reduce((a, b) => a + b, 0) / displayTrend.length
              ).toFixed(1)
            : 0;

    const lastValue = displayTrend[displayTrend.length - 1] || 0;

    return (
        <div
            className={`font-ui group relative p-6 rounded-xl bg-elevated/40 backdrop-blur-sm border ${styles.border} transition-all duration-300 hover:shadow-lg`}
        >
            <div className="flex items-start justify-between mb-4">
                <div
                    className={`p-3 rounded-lg ${styles.tile} group-hover:scale-110 transition-transform duration-300`}
                >
                    <Icon size={20} />
                </div>

                {change !== 0 && (
                    <div
                        className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium
                        ${isPositive ? "bg-status-success text-status-success-text" : "bg-status-danger text-status-danger-text"}`}
                    >
                        {isPositive ? (
                            <FiArrowUp className="text-xs" />
                        ) : (
                            <FiArrowDown className="text-xs" />
                        )}
                        <span>{Math.abs(change)}%</span>
                    </div>
                )}
            </div>

            <div>
                <p className="text-sm text-muted mb-1">{label}</p>
                <div className="flex items-baseline justify-between">
                    <h3 className="text-2xl font-bold text-primary">
                        {formattedValue}
                    </h3>

                    {normalizedTrend.length > 0 ? (
                        <div className="relative group/sparkline">
                            <div className="flex items-end gap-0.5 h-8">
                                {normalizedTrend.map((height, i) => (
                                    <div
                                        key={i}
                                        className={`w-1.5 rounded-t-sm transition-all duration-300 ${
                                            i === normalizedTrend.length - 1
                                                ? `${styles.bar} opacity-100`
                                                : "bg-border-subtle group-hover:opacity-80 opacity-50"
                                        }`}
                                        style={{
                                            height: `${Math.max(4, height)}px`,
                                        }}
                                        title={`Day ${i + 1}: ${displayTrend[i]}`}
                                    ></div>
                                ))}
                            </div>

                            <div className="absolute bottom-full right-0 mb-2 opacity-0 group-hover/sparkline:opacity-100 transition-opacity duration-200 pointer-events-none z-10">
                                <div className="bg-overlay text-primary text-xs rounded-lg p-2 border border-default-border shadow-xl min-w-[150px]">
                                    <div className="font-medium text-secondary mb-1 flex items-center gap-1">
                                        <span
                                            className={`w-2 h-2 rounded-full ${styles.bar}`}
                                        ></span>
                                        {label} Trend
                                    </div>
                                    <div className="space-y-1">
                                        <div className="flex justify-between gap-4">
                                            <span className="text-muted">
                                                Period:
                                            </span>
                                            <span className="text-primary font-medium">
                                                {displayTrend.length} days
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="text-muted">
                                                Min:
                                            </span>
                                            <span className="text-primary font-medium">
                                                {trendMin}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="text-muted">
                                                Max:
                                            </span>
                                            <span className="text-primary font-medium">
                                                {trendMax}
                                            </span>
                                        </div>
                                        <div className="flex justify-between gap-4">
                                            <span className="text-muted">
                                                Avg:
                                            </span>
                                            <span className="text-primary font-medium">
                                                {trendAvg}
                                            </span>
                                        </div>
                                        {displayTrend.length > 0 && (
                                            <>
                                                <div className="border-t border-default-border my-1"></div>
                                                <div className="flex justify-between gap-4">
                                                    <span className="text-muted">
                                                        Latest:
                                                    </span>
                                                    <span className="text-primary font-medium">
                                                        {lastValue}
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-xs text-muted italic">
                            No trend data
                        </div>
                    )}
                </div>

                {displayTrend.length > 0 && (
                    <div className="flex items-center gap-2 mt-2 text-xs">
                        <span className="text-muted">
                            Last {displayTrend.length} days:
                        </span>
                        <div className="flex gap-1">
                            {displayTrend.slice(-3).map((val, i) => (
                                <span
                                    key={i}
                                    className="px-1.5 py-0.5 rounded bg-control text-secondary"
                                >
                                    {val}
                                </span>
                            ))}
                            {displayTrend.length > 3 && (
                                <span className="text-muted">...</span>
                            )}
                        </div>
                    </div>
                )}
            </div>

            <div
                className={`absolute bottom-0 left-6 right-6 h-px ${styles.bar} opacity-0 group-hover:opacity-30 transition-opacity duration-500`}
            ></div>
        </div>
    );
};

export default StatsCard;
