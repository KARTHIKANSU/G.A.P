import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppLayout } from "@/components/AppLayout";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AIChat from "./pages/AIChat";
import Transactions from "./pages/Transactions";
import TaxAssistant from "./pages/TaxAssistant";
import Credits from "./pages/Credits";
import SettingsPage from "./pages/Settings";
import NotFound from "./pages/NotFound";

import { GoogleOAuthProvider } from '@react-oauth/google';
import Checkout from "./pages/Checkout";

const queryClient = new QueryClient();

// Only accessible if logged in AND subscribed
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { token, user, loading } = useAuth();
  const location = useLocation();

  if (loading) return null;

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (user && !user.isSubscribed) {
    return <Navigate to="/checkout" replace />;
  }

  return <>{children}</>;
}

// Only accessible if logged in but NOT subscribed
function SubscriptionRoute({ children }: { children: React.ReactNode }) {
  const { token, user, loading } = useAuth();
  if (loading) return null;
  if (!token) return <Navigate to="/login" replace />;
  if (user?.isSubscribed) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

const App = () => (
  <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID || 'dummy_client_id'}>
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/login" element={<Login />} />
              
              <Route path="/checkout" element={
                <SubscriptionRoute>
                  <Checkout />
                </SubscriptionRoute>
              } />

              <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/chat" element={<AIChat />} />
                <Route path="/transactions" element={<Transactions />} />
                <Route path="/tax" element={<TaxAssistant />} />
                <Route path="/credits" element={<Credits />} />
                <Route path="/settings" element={<SettingsPage />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  </GoogleOAuthProvider>
);

export default App;
