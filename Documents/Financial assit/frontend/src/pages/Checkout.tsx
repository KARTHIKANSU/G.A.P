import { useState } from "react";
import { Bot, CreditCard, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { load } from "@cashfreepayments/cashfree-js";

export default function Checkout() {
  const [loading, setLoading] = useState(false);
  const { user, login, token } = useAuth();
  const navigate = useNavigate();

  const handlePayment = async () => {
    try {
      setLoading(true);
      const res = await api.post("/payment/create-order");
      
      if (res.data.success && res.data.paymentSessionId) {
        const cashfree = await load({ mode: "sandbox" });
        if (!cashfree) throw new Error("Cashfree SDK failed to load");
        
        let checkoutOptions = {
          paymentSessionId: res.data.paymentSessionId,
          redirectTarget: "_modal"
        };
        
        cashfree.checkout(checkoutOptions).then((result: any) => {
          if (result.error) {
            toast.error(result.error.message || "Payment failed");
            setLoading(false);
          }
          if (result.redirect) {
            console.log("Redirection requested");
          }
          if (result.paymentDetails) {
            // Payment success verifying on backend
            verifyPayment(res.data.orderId);
          }
        });
      }
    } catch (error: any) {
      console.error(error);
      toast.error("Failed to initialize payment");
      setLoading(false);
    }
  };

  const verifyPayment = async (orderId: string) => {
    try {
      const res = await api.post("/payment/verify", { orderId });
      if (res.data.success) {
        toast.success("Payment successful! Access granted.");
        if (user && token) {
          login(token, { ...user, isSubscribed: true });
        }
        navigate("/dashboard");
      } else {
        toast.error("Payment verification failed.");
      }
    } catch (error) {
      toast.error("Error verifying payment");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md glass-card p-8 space-y-6 text-center shadow-lg">
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mx-auto">
          <Bot className="w-8 h-8 text-primary-foreground" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">Activate FinAudit AI</h1>
          <p className="text-sm text-muted-foreground mt-2">
            You need an active subscription to access the AI financial dashboard.
          </p>
        </div>
        
        <div className="bg-muted p-6 rounded-xl border border-border">
          <div className="text-sm text-muted-foreground mb-1">Lifetime Access</div>
          <div className="text-4xl font-bold text-foreground">₹2,000</div>
          <ul className="mt-4 space-y-2 text-sm text-left text-muted-foreground flex flex-col items-center">
            <li className="flex gap-2">✓ AI-Powered Bank Statement Parsing</li>
            <li className="flex gap-2">✓ Automated Tax Categorizations</li>
            <li className="flex gap-2">✓ Financial Assistant Chat</li>
          </ul>
        </div>

        <button
          onClick={handlePayment}
          disabled={loading}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-all disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CreditCard className="w-5 h-5" /> Pay Now</>}
        </button>
      </div>
    </div>
  );
}
