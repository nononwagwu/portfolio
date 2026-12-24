"use client";

import { Bar } from "@/components/charts/bar";
import { BarChart } from "@/components/charts/bar-chart";
import { BarXAxis } from "@/components/charts/bar-x-axis";
import { BarYAxis } from "@/components/charts/bar-y-axis";
import { Grid } from "@/components/charts/grid";
import { ChartTooltip } from "@/components/charts/tooltip/chart-tooltip";
import type { ResearchStudy } from "@/data/research";

const chartLabels: Record<string, string> = {
  "Financial Services": "Financial services",
  "Consumer Cyclical": "Cons. cyclical",
  "Consumer Defensive": "Cons. defensive",
  "Communication Services": "Communications",
};

export default function ResearchBarChart({ chart }: { chart: NonNullable<ResearchStudy["chart"]> }) {
  const plotData = chart.data.map((row) => ({
    ...row,
    axisLabel: chartLabels[row.label] ?? row.label,
  }));

  return (
    <figure className="panel research-chart mt-5 p-4 sm:p-6">
      <figcaption>
        <h3 className="text-lg font-semibold">{chart.title}</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{chart.description}</p>
      </figcaption>
      <div className="mt-4" aria-hidden="true">
        <BarChart
          data={plotData}
          xDataKey="axisLabel"
          orientation="horizontal"
          aspectRatio="auto"
          margin={{ top: 8, bottom: 30, left: 108, right: 20 }}
          className={chart.data.length > 5 ? "h-[22rem]" : "h-42"}
        >
          <Grid horizontal={false} vertical />
          <Bar dataKey="count" fill="var(--chart-1)" stroke="var(--chart-1)" lineCap={4} dither={{ cell: 3, tint: 0.28 }} />
          <BarYAxis />
          <BarXAxis numTicks={4} />
          <ChartTooltip
            showCrosshair={false}
            showDatePill={false}
            content={({ point }) => (
              <div className="max-w-48 rounded-lg border bg-popover px-3 py-2 text-sm text-popover-foreground shadow-md">
                <div className="font-semibold">{String(point.label)}</div>
                <div>{chart.unit} · {String(point.count)}</div>
              </div>
            )}
          />
        </BarChart>
      </div>
      <details className="mt-1 border-t border-border pt-3 text-sm">
        <summary className="w-fit cursor-pointer rounded-sm font-medium text-primary">View data table</summary>
        <table className="mt-3 w-full border-collapse text-left">
          <caption className="sr-only">{chart.title}</caption>
          <thead><tr><th scope="col" className="pb-2">Group</th><th scope="col" className="pb-2 text-right">{chart.unit}</th></tr></thead>
          <tbody>
            {chart.data.map((row) => (
              <tr className="border-t" key={row.label}>
                <th scope="row" className="py-2 font-normal">{row.label}</th>
                <td className="py-2 text-right tabular-nums">{row.count.toLocaleString("en-US")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
