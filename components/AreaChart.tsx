"use client";

import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";

import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

const chartConfig = {
  calories: {
    label: "Calories",
  },
} satisfies ChartConfig;

export interface Props {
  data: {
    date: string;
    calories: number;
  }[];
}

export function DailyCaloriesChart({ data }: Props) {
  const chartData = data.map((item) => ({
    ...item,
    date: new Date(item.date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    }),
  }));

  return (
    <ChartContainer
      config={chartConfig}
      className="h-87.5 w-full"
    >
      <LineChart data={chartData}>
        <CartesianGrid vertical={false} />

        <XAxis
          dataKey="date"
          tickLine={false}
          axisLine={false}
        />

        <YAxis />

        <ChartTooltip
          content={<ChartTooltipContent />}
        />

        <Line
          dataKey="calories"
          name="Calories"
          type="monotone"
          strokeWidth={3}
          dot
        />
      </LineChart>
    </ChartContainer>
  );
}