import { useState, useEffect } from "react";
import { Info, Download, FileText, ShieldCheck, Loader2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from "@/components/ui/tooltip";
import { Progress } from "@/components/ui/progress";
import { api } from "@/lib/api";
import { toast } from "sonner";

function DeductionSection({ title, tooltip, limit, used, items }: { title: string; tooltip: string; limit: number; used: number; items: { name: string; amount: number }[] }) {
  const pct = (used / limit) * 100;
  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center gap-2">
        <h3 className="text-sm font-semibold text-foreground">{title}</h3>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger><Info className="w-4 h-4 text-muted-foreground" /></TooltipTrigger>
            <TooltipContent className="max-w-xs text-xs">{tooltip}</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div>
        <div className="flex justify-between text-xs text-muted-foreground mb-1.5">
          <span>₹{used.toLocaleString("en-IN")} used</span>
          <span>₹{limit.toLocaleString("en-IN")} limit</span>
        </div>
        <Progress value={pct} className="h-2" />
      </div>
      <div className="space-y-2">
        {items.map((item, i) => (
          <div key={i} className="flex justify-between text-sm">
            <span className="text-foreground">{item.name}</span>
            <span className="font-medium text-foreground">₹{item.amount.toLocaleString("en-IN")}</span>
          </div>
        ))}
        {items.length === 0 && <p className="text-xs text-muted-foreground italic">No deductions found under this section.</p>}
      </div>
      <p className="text-xs text-primary font-medium">₹{(limit - used).toLocaleString("en-IN")} remaining capacity</p>
    </div>
  );
}

export default function TaxAssistant() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTaxData = async () => {
      try {
        const res = await api.get('/tax');
        setData(res.data.data);
      } catch (err) {
        toast.error("Failed to load tax data");
      } finally {
        setLoading(false);
      }
    };
    fetchTaxData();
  }, []);

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!data) return null;

  const { section80C, section80D, gstSummary, tds } = data;

  return (
    <div className="space-y-6 animate-slide-up">
      {/* CTAs */}
      <div className="flex flex-wrap gap-3">
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
          <FileText className="w-4 h-4" /> Prepare ITR
        </button>
        <button className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-card border border-border text-foreground text-sm font-medium hover:bg-muted transition-colors">
          <Download className="w-4 h-4" /> Download Tax Report
        </button>
      </div>

      {/* Deductions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <DeductionSection title="Section 80C" tooltip="Deductions under 80C include PPF, ELSS, LIC premiums, tuition fees, etc. Maximum limit is ₹1,50,000 per year." limit={section80C.limit} used={section80C.used} items={section80C.items} />
        <DeductionSection title="Section 80D" tooltip="Medical insurance premiums paid for self, spouse, children, and parents qualify under 80D. Limit: ₹25,000 (₹50,000 for senior citizens)." limit={section80D.limit} used={section80D.used} items={section80D.items} />
      </div>

      {/* GST & TDS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">GST Summary</h3>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger><Info className="w-4 h-4 text-muted-foreground" /></TooltipTrigger>
                <TooltipContent className="max-w-xs text-xs">Goods & Services Tax collected vs input credit claimed. Net amount is payable to the government.</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">GST Collected</span><span className="font-medium text-foreground">₹{gstSummary.collected.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Input Tax Credit</span><span className="font-medium text-foreground">₹{gstSummary.paid.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between border-t border-border pt-2"><span className="font-medium text-foreground">Net Payable</span><span className="font-bold text-primary">₹{gstSummary.net.toLocaleString("en-IN")}</span></div>
          </div>
        </div>

        <div className="glass-card p-5 space-y-3">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-foreground">TDS Tracking</h3>
            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger><Info className="w-4 h-4 text-muted-foreground" /></TooltipTrigger>
                <TooltipContent className="max-w-xs text-xs">Tax Deducted at Source — tax withheld by the payer when making certain payments like salary, rent, or professional fees.</TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">TDS Deducted</span><span className="font-medium text-foreground">₹{tds.deducted.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">TDS Deposited</span><span className="font-medium text-foreground">₹{tds.deposited.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between border-t border-border pt-2">
              <span className="font-medium text-foreground">Pending</span>
              <span className="flex items-center gap-1.5">
                {tds.pending === 0 ? <ShieldCheck className="w-4 h-4 text-success" /> : null}
                <span className={`font-bold ${tds.pending === 0 ? 'text-success' : 'text-warning'}`}>₹{tds.pending.toLocaleString("en-IN")}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
