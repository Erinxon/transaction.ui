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
            value: data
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
    };
    return <Column {...config} />;
};
