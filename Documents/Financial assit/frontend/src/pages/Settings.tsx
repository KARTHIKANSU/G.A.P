import { useState, useEffect } from "react";
import { User, Shield, Bell, Save, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function SettingsPage() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { user } = useAuth();

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const res = await api.get('/settings');
        setData(res.data.data);
      } catch (err) {
        toast.error("Failed to load settings");
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleChange = (field: string, value: any, isNested = false) => {
    if (isNested) {
      setData({ ...data, notifications: { ...data.notifications, [field]: value } });
    } else {
      setData({ ...data, [field]: value });
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/settings', data);
      toast.success("Settings saved successfully!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!data) return null;

  return (
    <div className="space-y-6 max-w-2xl animate-slide-up">
      {/* Profile */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <User className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Profile Information</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Full Name</label>
            <input 
              value={data.name} 
              onChange={e => handleChange('name', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 focus:ring-primary/20" 
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Email</label>
            <input 
              value={data.email} 
              disabled
              className="w-full px-3 py-2.5 rounded-xl bg-muted/50 border border-border text-sm outline-none cursor-not-allowed opacity-70" 
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Phone</label>
            <input 
              value={data.phone} 
              onChange={e => handleChange('phone', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 focus:ring-primary/20" 
            />
          </div>
        </div>
      </div>

      {/* Tax Details */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Tax & Compliance</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">PAN Number</label>
            <input 
              value={data.pan} 
              onChange={e => handleChange('pan', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 focus:ring-primary/20 uppercase tracking-wider" 
            />
          </div>
          <div>
            <label className="text-xs text-muted-foreground mb-1 block">GSTIN</label>
            <input 
              value={data.gstin} 
              onChange={e => handleChange('gstin', e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 focus:ring-primary/20 uppercase tracking-wider" 
            />
          </div>
        </div>
        <div>
          <label className="text-xs text-muted-foreground mb-1 block">Business Type</label>
          <div className="flex flex-wrap gap-2">
            {["freelancer", "sole_proprietor", "partnership", "pvt_ltd"].map(t => (
              <button
                key={t}
                onClick={() => handleChange('businessType', t)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors capitalize ${
                  data.businessType === t ? "bg-primary text-primary-foreground" : "bg-background border border-border text-foreground hover:bg-muted"
                }`}
              >
                {t.replace(/_/g, " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="glass-card p-5 space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Bell className="w-5 h-5 text-primary" />
          <h3 className="text-sm font-semibold text-foreground">Notifications</h3>
        </div>
        
        <div className="flex items-center justify-between">
          <span className="text-sm text-foreground">Tax filing reminders</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={data.notifications.taxReminders} onChange={e => handleChange('taxReminders', e.target.checked, true)} className="sr-only peer" />
            <div className="w-9 h-5 bg-muted rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-card after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
          </label>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-foreground">GST due date alerts</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={data.notifications.gstAlerts} onChange={e => handleChange('gstAlerts', e.target.checked, true)} className="sr-only peer" />
            <div className="w-9 h-5 bg-muted rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-card after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
          </label>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-foreground">Transaction summaries</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={data.notifications.txnSummaries} onChange={e => handleChange('txnSummaries', e.target.checked, true)} className="sr-only peer" />
            <div className="w-9 h-5 bg-muted rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-card after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
          </label>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-foreground">AI insights digest</span>
          <label className="relative inline-flex items-center cursor-pointer">
            <input type="checkbox" checked={data.notifications.aiDigest} onChange={e => handleChange('aiDigest', e.target.checked, true)} className="sr-only peer" />
            <div className="w-9 h-5 bg-muted rounded-full peer peer-checked:bg-primary transition-colors after:content-[''] after:absolute after:top-0.5 after:start-[2px] after:bg-card after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-full" />
          </label>
        </div>
      </div>

      <button 
        onClick={handleSave}
        disabled={saving}
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors disabled:opacity-50"
      >
        {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Save Changes
      </button>
    </div>
  );
}
