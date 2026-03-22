import { useEffect, useState } from "react";
import { IndianRupee, TrendingUp, TrendingDown, Wallet, Calculator, Loader2 } from "lucide-react";
import { KpiCard } from "@/components/KpiCard";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { api } from "@/lib/api";
import { toast } from "sonner";

const formatCurrency = (val: number) => `₹${(val / 1000).toFixed(0)}K`;

export default function Dashboard() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/dashboard');
        setData(res.data.data);
      } catch (err) {
        toast.error("Failed to load dashboard data");
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!data) return null;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Total Income" value={`₹${data.kpis.totalIncome.toLocaleString('en-IN')}`} change="+12.5%" changeType="positive" icon={<TrendingUp className="w-5 h-5" />} />
        <KpiCard title="Total Expenses" value={`₹${data.kpis.totalExpenses.toLocaleString('en-IN')}`} change="-8.2%" changeType="positive" icon={<TrendingDown className="w-5 h-5" />} />
        <KpiCard title="Net Profit" value={`₹${data.kpis.netProfit.toLocaleString('en-IN')}`} change="+18.3%" changeType="positive" icon={<Wallet className="w-5 h-5" />} />
        <KpiCard title="Tax Liability" value={`₹${data.kpis.taxLiability.toLocaleString('en-IN')}`} change="Est. Q4" changeType="neutral" icon={<Calculator className="w-5 h-5" />} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Cash Flow */}
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Monthly Cash Flow</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={data.monthlyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(214, 20%, 90%)" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: "hsl(215, 16%, 47%)" }} />
              <YAxis tickFormatter={formatCurrency} tick={{ fontSize: 12, fill: "hsl(215, 16%, 47%)" }} />
              <Tooltip formatter={(val: number) => `₹${val.toLocaleString("en-IN")}`} contentStyle={{ borderRadius: 12, border: "1px solid hsl(214, 20%, 90%)", fontSize: 13 }} />
              <Bar dataKey="income" fill="hsl(217, 91%, 50%)" radius={[6, 6, 0, 0]} name="Income" />
              <Bar dataKey="expenses" fill="hsl(217, 91%, 50%, 0.25)" radius={[6, 6, 0, 0]} name="Expenses" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Expense Breakdown */}
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-foreground mb-4">Expense Breakdown</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.expenseBreakdown} cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3} dataKey="value">
                {data.expenseBreakdown.map((entry: any, i: number) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(val: number) => `₹${val.toLocaleString("en-IN")}`} contentStyle={{ borderRadius: 12, border: "1px solid hsl(214, 20%, 90%)", fontSize: 13 }} />
              <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent activity */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-3">Recent AI Insights</h3>
        <div className="space-y-3">
          {data.recentInsights.length === 0 ? (
            <p className="text-sm text-muted-foreground">No recent insights found based on your transactions.</p>
          ) : (
            data.recentInsights.map((insight: any, i: number) => (
              <div key={i} className={`flex items-start gap-3 p-3 rounded-xl ${
                insight.type === "info" ? "bg-primary/5" : insight.type === "warning" ? "bg-warning/5" : "bg-destructive/5"
              }`}>
                <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                  insight.type === "info" ? "bg-primary" : insight.type === "warning" ? "bg-warning" : "bg-destructive"
                }`} />
                <p className="text-sm text-foreground">{insight.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
