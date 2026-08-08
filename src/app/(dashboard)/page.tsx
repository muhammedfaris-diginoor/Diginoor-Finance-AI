"use client";

import { 
  IndianRupee, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight, 
  Activity 
} from "lucide-react";
import CashFlowChart from "@/components/CashFlowChart";
import { useAppContext } from "@/contexts/AppContext";

export default function DashboardPage() {
  const { clients, clientPayments, expenses, loans, partners } = useAppContext();

  // Metrics Calculation
  const totalRevenue = clientPayments.reduce((sum, p) => sum + Number(p.amount), 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
  const activeClients = clients.filter(c => c.status === "Active").length;
  
  const totalLoanLiability = loans.reduce((sum, l) => sum + Number(l.principal), 0);
  const totalPartnerLiability = partners.reduce((sum, p) => sum + Number(p.remaining), 0);
  const netLiabilities = totalLoanLiability + totalPartnerLiability;

  const metrics = [
    {
      title: "Total Revenue",
      value: `₹${totalRevenue.toLocaleString('en-IN')}`,
      icon: IndianRupee,
      trend: "All Time",
      trendUp: true,
    },
    {
      title: "Total Expenses",
      value: `₹${totalExpenses.toLocaleString('en-IN')}`,
      icon: ArrowDownRight,
      trend: "All Time",
      trendUp: false,
    },
    {
      title: "Active Clients",
      value: activeClients.toString(),
      icon: Users,
      trend: "Current",
      trendUp: true,
    },
    {
      title: "Net Liabilities",
      value: `₹${netLiabilities.toLocaleString('en-IN')}`,
      icon: Activity,
      trend: "Pending",
      trendUp: false,
    }
  ];

  // Compile recent activity
  const allActivity = [
      ...clientPayments.map(p => ({
          id: `p-${p.id}`,
          date: new Date(p.date),
          text: `Received ₹${Number(p.amount).toLocaleString('en-IN')} from ${clients.find(c => c.id === p.clientId)?.name || 'Client'}`,
          time: p.date
      })),
      ...expenses.map(e => ({
          id: `e-${e.id}`,
          date: new Date(e.date),
          text: `Spent ₹${Number(e.amount).toLocaleString('en-IN')} on ${e.category}`,
          time: e.date
      }))
  ].sort((a, b) => b.date.getTime() - a.date.getTime()).slice(0, 5); // Top 5

  // Compile chart data
  const chartMap: Record<string, { revenue: number, expenses: number }> = {};
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  
  // Sort dates to ensure chart flows chronologically
  const sortedDates = [...clientPayments.map(p => new Date(p.date)), ...expenses.map(e => new Date(e.date))].sort((a, b) => a.getTime() - b.getTime());
  
  // Initialize map with 0s for all months in range to prevent gaps
  if (sortedDates.length > 0) {
      const start = sortedDates[0];
      const end = sortedDates[sortedDates.length - 1];
      let current = new Date(start.getFullYear(), start.getMonth(), 1);
      while (current <= end) {
          const key = `${monthNames[current.getMonth()]} ${current.getFullYear().toString().substring(2)}`;
          chartMap[key] = { revenue: 0, expenses: 0 };
          current.setMonth(current.getMonth() + 1);
      }
  }

  clientPayments.forEach(p => {
      const d = new Date(p.date);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`;
      if (!chartMap[key]) chartMap[key] = { revenue: 0, expenses: 0 };
      chartMap[key].revenue += Number(p.amount);
  });
  
  expenses.forEach(e => {
      const d = new Date(e.date);
      const key = `${monthNames[d.getMonth()]} ${d.getFullYear().toString().substring(2)}`;
      if (!chartMap[key]) chartMap[key] = { revenue: 0, expenses: 0 };
      chartMap[key].expenses += Number(e.amount);
  });

  const chartData = Object.keys(chartMap).map(month => ({
      month,
      revenue: chartMap[month].revenue,
      expenses: chartMap[month].expenses
  }));

  // Fallback for empty state
  if (chartData.length === 0) {
      chartData.push({ month: "No Data", revenue: 0, expenses: 0 });
  }

  return (
    <div className="p-4 md:p-8 space-y-6 md:space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <h1 className="text-2xl md:text-3xl font-bold text-[var(--foreground)] tracking-tight">Overview</h1>
      </div>
      
      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
        {metrics.map((metric) => (
          <div key={metric.title} className="bg-[var(--card)] p-6 rounded-xl border border-[var(--border)] shadow-sm">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-[var(--muted-foreground)]">{metric.title}</p>
                <h3 className="text-2xl font-bold text-[var(--foreground)] mt-2">{metric.value}</h3>
              </div>
              <div className="p-3 bg-[var(--background)] rounded-lg text-[var(--primary)]">
                <metric.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className={`text-sm font-medium ${metric.trendUp ? 'text-green-400' : 'text-red-400'}`}>
                {metric.trend}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 bg-[var(--card)] p-4 md:p-6 rounded-xl border border-[var(--border)] min-h-[350px] md:min-h-[400px]">
          <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">Cash Flow (₹)</h3>
          <div className="h-[300px] w-full">
            <CashFlowChart data={chartData} />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-[var(--card)] p-4 md:p-6 rounded-xl border border-[var(--border)] max-h-[400px] overflow-y-auto">
          <h3 className="text-lg font-semibold text-[var(--foreground)] mb-4">Recent Activity</h3>
          <div className="space-y-4">
            {allActivity.length > 0 ? allActivity.map((activity) => (
              <div key={activity.id} className="flex gap-4 items-start pb-4 border-b border-[var(--border)] last:border-0">
                <div className="w-2 h-2 rounded-full bg-[var(--primary)] mt-2 flex-shrink-0"></div>
                <div>
                  <p className="text-sm text-[var(--foreground)]">{activity.text}</p>
                  <p className="text-xs text-[var(--muted-foreground)] mt-1">{activity.time}</p>
                </div>
              </div>
            )) : (
              <p className="text-sm text-[var(--muted-foreground)]">No recent activity.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
