import { useState, useEffect } from "react";
import { Search, Filter, ArrowUpDown, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";

const categories = ["All", "Rent", "Income", "Food", "Technology", "Travel", "Salary", "Insurance", "Investment", "Supplies"];

export default function Transactions() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [tagFilter, setTagFilter] = useState<"All" | "Business" | "Personal">("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        const res = await api.get('/transactions');
        setTransactions(res.data.data);
      } catch (err) {
        toast.error("Failed to load transactions");
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  const filtered = transactions.filter(t => {
    if (filter !== "All" && t.category !== filter) return false;
    if (tagFilter !== "All" && t.tag !== tagFilter) return false;
    if (search && !t.description.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const confidenceColor = (c: number) => c >= 90 ? "confidence-high" : c >= 75 ? "confidence-medium" : "confidence-low";

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="space-y-4 animate-slide-up">
      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search transactions..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-card border border-border text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-shadow"
          />
        </div>
        <div className="flex gap-2">
          {(["All", "Business", "Personal"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTagFilter(t)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                tagFilter === t ? "bg-primary text-primary-foreground" : "bg-card border border-border text-foreground hover:bg-muted"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Category chips */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
              filter === c ? "bg-primary text-primary-foreground" : "suggestion-chip"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Date</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Description</th>
                <th className="text-left px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Category</th>
                <th className="text-right px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Amount</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Confidence</th>
                <th className="text-center px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wider">Tax</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-8 text-muted-foreground">No transactions found</td></tr>
              ) : filtered.map(t => (
                <tr key={t._id} className="border-b border-border/50 hover:bg-muted/30 transition-colors">
                  <td className="px-4 py-3 text-muted-foreground">{t.date}</td>
                  <td className="px-4 py-3 font-medium text-foreground">{t.description}</td>
                  <td className="px-4 py-3">
                    <span className="suggestion-chip text-xs">{t.category}</span>
                  </td>
                  <td className={`px-4 py-3 text-right font-semibold ${t.amount > 0 ? "text-success" : "text-foreground"}`}>
                    {t.amount > 0 ? "+" : ""}₹{Math.abs(t.amount).toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${confidenceColor(t.confidence)}`}>
                      {t.confidence}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    {t.taxRelevant && <span className="px-2 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary">Tax</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
