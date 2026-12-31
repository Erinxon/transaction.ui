import { Column } from "@ant-design/plots";
import type { ByYearResponse } from "../core/dashboard/types/dashboard.types";
import { useTheme } from "../core/theme/useTheme";


interface Props {
    data: ByYearResponse[]
}

export const DashboardYearly = ({ data }: Props) => {
    const { theme } = useTheme();
    const isDark = theme === "dark";
    const axisText = isDark ? "#a8c0b5" : "#718078";
    const gridLine = isDark ? "#31443b" : "#e5ece8";
    const chartData = data.filter((datum) => datum.transactionType !== 0);
    const escapeHtml = (value: string) => value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    const renderTooltip = (_event: unknown, options: { title: string; items: unknown[] }) => {
        const monthName = String(options.title ?? "");
        const rows = chartData.filter((datum) => datum.monthName === monthName);
        if (rows.length === 0) return "";

        const colorByType: Record<number, string> = {
            0: "#3b82f6",
            1: "#10b981",
            2: "#f43f5e",
        };
        const items = rows.map((datum) => {
            const amount = datum.amount.toLocaleString();
            const name = escapeHtml(datum.transactionTypeName);
            const color = colorByType[datum.transactionType] ?? "#3b82f6";
            return `<div style="display:flex;align-items:center;justify-content:space-between;gap:24px;margin-top:8px;">
                <span style="display:flex;align-items:center;gap:8px;color:#dce8e2;">
                    <i style="width:8px;height:8px;border-radius:50%;background:${color};display:inline-block;"></i>${name}
                </span>
                <strong style="color:#fff;font-weight:700;">${amount}</strong>
            </div>`;
        }).join("");

        return `<div style="min-width:190px;padding:14px 16px;border-radius:14px;background:#15231d;color:#fff;font-family:Arial,sans-serif;box-shadow:0 12px 28px rgba(15,44,33,.18);">
            <div style="font-size:13px;font-weight:700;color:#a8c0b5;">${escapeHtml(monthName)}</div>
            ${items}
        </div>`;
    };

    const config = {
        style: {
            fill: (datum: ByYearResponse) => {
                const { transactionType } = datum;
                if (transactionType === 1) return "#10b981";
                if (transactionType === 2) return "#f43f5e";
                return "#3b82f6";
            },
            radius: 7,
            opacity: 0.92,
        },
        data: {
            value: chartData
        },
        xField: 'monthName',
        yField: 'amount',
        colorField: 'transactionTypeName',
        height: 360,
        autoFit: true,
        padding: [20, 12, 10, 12],
        group: {
            padding: 0,
        },
        axis: {
            x: {
                title: false,
                line: false,
                tick: false,
                label: {
                    style: {
                        fill: axisText,
                        fontSize: 11,
                        fontWeight: 500,
                    },
                },
            },
            y: {
                title: false,
                line: false,
                tick: false,
                grid: {
                    line: {
                        style: {
                            stroke: gridLine,
                            lineDash: [4, 4],
                        },
                    },
                },
                label: {
                    formatter: (value: number) => {
                        if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)}M`;
                        if (value >= 1_000) return `${(value / 1_000).toFixed(value % 1_000 === 0 ? 0 : 1)}k`;
                        return `${value}`;
                    },
                    style: {
                        fill: axisText,
                        fontSize: 11,
                    },
                },
            },
        },
        legend: {
            position: 'top',
            itemName: {
                style: {
                    fill: axisText,
                    fontSize: 12,
                    fontWeight: 500,
                },
            },
            itemMarker: {
                style: {
                    r: 5,
                },
            },
        },
        tooltip: {
            shared: true,
            crosshairs: {
                x: true,
            },
        },
        interaction: {
            tooltip: {
                shared: true,
                render: renderTooltip,
            },
        },
    };
    return <Column {...config} />;
};
