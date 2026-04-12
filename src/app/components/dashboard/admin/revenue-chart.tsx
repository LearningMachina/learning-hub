import { fetchRevenue } from "@/models/RevenueRepository";
import { generateYAxis } from "@/services/YAxis";
import { lusitana } from "@/styles/fonts";
import { CalendarIcon } from "@heroicons/react/24/outline";

// This component is representational only.
// For data visualization UI, check out:
// https://www.tremor.so/
// https://www.chartjs.org/
// https://airbnb.io/visx/

//export default async function RevenueChart({revenue,}: {revenue: Revenue[];}){}

export default async function RevenueChart() {
  const revenue = await fetchRevenue(); // Fetch data inside the component

  const chartHeight = 350;
  const { yAxisLabels, topValue } = generateYAxis(revenue);

  if (!revenue || revenue.length === 0) {
    return <p className="mt-4 text-gray-400">No data available.</p>;
  }

  return (
    <div className="w-full md:col-span-4">
      <h2
        className={`${lusitana.className} mb-4 text-xl md:text-2xl text-foreground`}
      >
        Recent Revenue
      </h2>

      <div className="rounded-xl p-4 border border-border bg-card text-card-foreground">
        <div className="sm:grid-cols-13 mt-0 grid grid-cols-12 items-end gap-2 rounded-md p-4 md:gap-4 border border-border bg-accent">
          <div
            className="mb-6 hidden flex-col justify-between text-sm text-muted-foreground sm:flex"
            style={{ height: `${chartHeight}px` }}
          >
            {yAxisLabels.map((label) => (
              <p key={label}>{label}</p>
            ))}
          </div>

          {revenue.map((month) => (
            <div key={month.month} className="flex flex-col items-center gap-2">
              <div
                className="w-full rounded-md bg-primary/50 transition-opacity duration-300 hover:opacity-90"
                style={{
                  height: `${(chartHeight / topValue) * month.revenue}px`,
                }}
              ></div>
              <p className="-rotate-90 text-sm text-muted-foreground sm:rotate-0">
                {month.month}
              </p>
            </div>
          ))}
        </div>
        <div className="flex items-center pb-2 pt-6">
          <CalendarIcon className="h-5 w-5 text-muted-foreground" />
          <h3 className="ml-2 text-sm text-muted-foreground">Last 12 months</h3>
        </div>
      </div>
    </div>
  );
}
