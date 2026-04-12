import { Revenue } from '../models/entities/Revenue';

export const generateYAxis = (revenue: Revenue[]) => {
    // Calculate what labels we need to display on the y-axis based on highest record and in 1000s
    const yAxisLabels = [];
    const highestRecord = Math.max(...revenue.map((row) => row.revenue));
    const topValue = Math.ceil(highestRecord / 1000) * 1000;

    for (let i = topValue; i >= 0; i -= 1000) {
        yAxisLabels.push(`$${i / 1000}K`);
    }

    return { yAxisLabels, topValue };
};
