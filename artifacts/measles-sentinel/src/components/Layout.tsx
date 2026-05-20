import { ReactNode } from "react";
import { motion } from "framer-motion";
import { Activity, Scan, Clock, User, LogOut, Home } from "lucide-react";
import { useLocation } from "wouter";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "@/lib/router";

const navItems = [
  { path: "/dashboard", icon: Home, label: "Home" },
  { path: "/symptoms", icon: Scan, label: "Scan" },
  { path: "/history", icon: Clock, label: "History" },
  { path: "/profile", icon: User, label: "Profile" },
];

export default function Layout({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-50 glass-strong border-b border-white/5">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <button onClick={() => navigate("/dashboard")} className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
              <Activity className="w-4 h-4 text-cyan-400" strokeWidth={1.5} />
            </div>
            <span className="text-sm font-bold tracking-wider text-cyan-400">SENTINEL</span>
          </button>
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
            <span className="text-xs text-white/30">AI Ready</span>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-20 grid-bg">
        {children}
      </main>

      <nav className="fixed bottom-0 inset-x-0 glass-strong border-t border-white/5 z-50">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex items-center justify-around h-16">
            {navItems.map(({ path, icon: Icon, label }) => {
              const active = location === path || (path !== "/dashboard" && location.startsWith(path));
              return (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all ${
                    active ? "text-cyan-400" : "text-white/30 hover:text-white/60"
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="navIndicator"
                      className="absolute bottom-2 w-8 h-0.5 bg-cyan-400 rounded-full"
                    />
                  )}
                  <Icon className={`w-5 h-5 ${active ? "text-cyan-400" : ""}`} strokeWidth={active ? 2 : 1.5} />
                  <span className="text-xs font-medium">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
}
