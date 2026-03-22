import { ReactNode } from "react";
import { TrendingUp, TrendingDown } from "lucide-react";

interface KpiCardProps {
  title: string;
  value: string;
  change?: string;
  changeType?: "positive" | "negative" | "neutral";
  icon: ReactNode;
}

export function KpiCard({ title, value, change, changeType = "neutral", icon }: KpiCardProps) {
  return (
    <div className="kpi-card">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
          {icon}
        </div>
        {change && (
          <div className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${
            changeType === "positive" ? "confidence-high" : changeType === "negative" ? "confidence-low" : "bg-muted text-muted-foreground"
          }`}>
            {changeType === "positive" ? <TrendingUp className="w-3 h-3" /> : changeType === "negative" ? <TrendingDown className="w-3 h-3" /> : null}
            {change}
          </div>
        )}
      </div>
      <p className="text-sm text-muted-foreground mb-1">{title}</p>
      <p className="text-2xl font-bold text-foreground">{value}</p>
    </div>
  );
}
