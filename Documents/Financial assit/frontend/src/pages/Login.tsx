import { useState } from "react";
import { Bot, Lock, ShieldCheck, ArrowRight, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { GoogleLogin } from '@react-oauth/google';

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleGoogleSuccess = async (credentialResponse: any) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/google", { credential: credentialResponse.credential });
      if (res.data.success) {
        login(res.data.token, res.data.user);
        toast.success("Signed in with Google!");
        navigate(res.data.user.isSubscribed ? "/dashboard" : "/checkout");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Google Sign-In failed");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (!isLogin && !name)) return;
    
    setLoading(true);
    try {
      const endpoint = isLogin ? "/auth/login" : "/auth/register";
      const payload = isLogin ? { email, password } : { email, password, name };
      
      const res = await api.post(endpoint, payload);
      if (res.data.success) {
        login(res.data.token, res.data.user);
        toast.success(isLogin ? "Login successful!" : "Account created successfully!");
        navigate(res.data.user.isSubscribed ? "/dashboard" : "/checkout");
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || (isLogin ? "Invalid credentials" : "Registration failed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <Bot className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">FinAudit AI</h1>
          <p className="text-sm text-muted-foreground mt-1">AI-Powered Financial Auditor for India</p>
        </div>

        {/* Card */}
        <div className="glass-card p-6 space-y-5 shadow-lg">
          <div>
            <h2 className="text-lg font-semibold text-foreground">{isLogin ? "Welcome back" : "Create an account"}</h2>
            <p className="text-sm text-muted-foreground">{isLogin ? "Enter your credentials to continue" : "Get started with your free account"}</p>
          </div>
          
          <div className="w-full flex justify-center mb-4">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => toast.error("Google Sign-In failed")}
              theme="filled_blue"
              shape="pill"
            />
          </div>
          
          <div className="flex items-center gap-2 mb-4">
            <div className="h-px bg-border flex-1"></div>
            <span className="text-xs text-muted-foreground">or continue with email</span>
            <div className="h-px bg-border flex-1"></div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div>
                <label className="text-xs font-medium text-foreground mb-1.5 block">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                  required={!isLogin}
                />
              </div>
            )}
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Email address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="name@company.com"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-foreground mb-1.5 block">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl bg-background border border-border text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || !email || !password || (!isLogin && !name)}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-all disabled:opacity-50 mt-6"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <>{isLogin ? "Login" : "Sign Up"} <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <div className="text-center mt-6">
            <button 
              onClick={() => { setIsLogin(!isLogin); setEmail(""); setPassword(""); setName(""); }} 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              type="button"
            >
              {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
            </button>
          </div>
        </div>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-4 mt-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1"><Lock className="w-3 h-3" /> 256-bit SSL</span>
          <span className="flex items-center gap-1"><ShieldCheck className="w-3 h-3" /> Secure & Compliant</span>
        </div>
      </motion.div>
    </div>
  );
}
