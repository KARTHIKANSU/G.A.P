import { useState, useEffect } from "react";
import { Check, Zap, CreditCard, Loader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { api } from "@/lib/api";
import { toast } from "sonner";

export default function Credits() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCredits = async () => {
      try {
        const res = await api.get('/credits');
        setData(res.data.data);
      } catch (err) {
        toast.error("Failed to load credits information");
      } finally {
        setLoading(false);
      }
    };
    fetchCredits();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!data) return null;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Usage */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-foreground mb-4">Credit Usage</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
          <div><p className="text-xs text-muted-foreground">Plan</p><p className="text-lg font-bold text-foreground">{data.plan}</p></div>
          <div><p className="text-xs text-muted-foreground">Credits Used</p><p className="text-lg font-bold text-foreground">{data.creditsUsed} / {data.creditsTotal}</p></div>
          <div><p className="text-xs text-muted-foreground">Resets In</p><p className="text-lg font-bold text-foreground">{data.daysUntilReset} days</p></div>
        </div>
        <Progress value={data.usagePct} className="h-2" />
        <p className="text-xs text-muted-foreground mt-2">{data.creditsRemaining} credits remaining this billing cycle</p>
      </div>

      {/* Pricing */}
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-4">Plans</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {data.pricingPlans.map((plan: any) => (
            <div key={plan.name} className={`glass-card p-5 relative ${plan.name === data.plan ? "ring-2 ring-primary" : ""}`}>
              {plan.name === data.plan && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                  Current Plan
                </span>
              )}
              {plan.popular && plan.name !== data.plan && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-semibold">
                  Most Popular
                </span>
              )}
              <h4 className="text-lg font-bold text-foreground">{plan.name}</h4>
              <div className="mt-2 mb-4">
                <span className="text-3xl font-extrabold text-foreground">₹{plan.price}</span>
                {plan.price > 0 && <span className="text-sm text-muted-foreground">/month</span>}
              </div>
              <ul className="space-y-2 mb-6">
                {plan.features.map((f: string, i: number) => (
                  <li key={i} className="flex items-center gap-2 text-sm text-foreground">
                    <Check className="w-4 h-4 text-success shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <button disabled={plan.name === data.plan} className={`w-full py-2.5 rounded-xl text-sm font-medium transition-colors ${
                plan.name === data.plan 
                  ? "bg-muted text-muted-foreground cursor-default" 
                  : plan.popular 
                    ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                    : "bg-card border border-border text-foreground hover:bg-muted"
              }`}>
                {plan.name === data.plan ? "Active" : "Upgrade"}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Buy Credits */}
      <div className="glass-card p-5 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-foreground">Need more credits?</h3>
          <p className="text-xs text-muted-foreground mt-1">Purchase additional AI credits anytime</p>
        </div>
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
          <CreditCard className="w-4 h-4" /> Buy Credits
        </button>
      </div>
    </div>
  );
}
