"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

interface CashFlowChartProps {
    data: { month: string, revenue: number, expenses: number }[];
}

export default function CashFlowChart({ data }: CashFlowChartProps) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
        <XAxis 
          dataKey="month" 
          stroke="var(--muted-foreground)" 
          fontSize={12} 
          tickLine={false}
          axisLine={false}
        />
        <YAxis 
          stroke="var(--muted-foreground)" 
          fontSize={12} 
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `₹${value/1000}k`}
        />
        <Tooltip 
          contentStyle={{ backgroundColor: 'var(--card)', borderColor: 'var(--border)', borderRadius: '8px', color: 'var(--foreground)' }}
          itemStyle={{ color: 'var(--foreground)' }}
        />
        <Legend />
        <Line
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke="var(--primary)"
          strokeWidth={3}
          activeDot={{ r: 8 }}
        />
        <Line 
          type="monotone" 
          dataKey="expenses" 
          name="Expenses"
          stroke="#ff4d4d" 
          strokeWidth={3}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
