import { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Shield, LogOut, ChevronRight, Activity, Scan } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "@/lib/router";
import Layout from "@/components/Layout";

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
    navigate("/");
  };

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Guest User";
  const initials = displayName.slice(0, 2).toUpperCase();

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">

          <motion.div variants={item} className="glass rounded-2xl p-6 flex items-center gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-black font-bold text-xl flex-shrink-0">
              {initials}
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">{displayName}</h2>
              {user?.email && <p className="text-sm text-white/40 mt-0.5">{user.email}</p>}
              <div className="flex items-center gap-2 mt-2">
                {user?.isAnonymous ? (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-yellow-500/15 text-yellow-400 border border-yellow-500/20">
                    Guest Session
                  </span>
                ) : (
                  <span className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/15 text-cyan-400 border border-cyan-500/20">
                    Verified Account
                  </span>
                )}
              </div>
            </div>
          </motion.div>

          <motion.div variants={item} className="glass rounded-2xl divide-y divide-white/5">
            <div className="p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <User className="w-4 h-4 text-cyan-400" strokeWidth={1.5} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-white/40">Display Name</p>
                <p className="text-sm text-white mt-0.5">{displayName}</p>
              </div>
            </div>
            <div className="p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <Mail className="w-4 h-4 text-cyan-400" strokeWidth={1.5} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-white/40">Email</p>
                <p className="text-sm text-white mt-0.5">{user?.email || "—"}</p>
              </div>
            </div>
            <div className="p-4 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <Shield className="w-4 h-4 text-cyan-400" strokeWidth={1.5} />
              </div>
              <div className="flex-1">
                <p className="text-xs text-white/40">Account Type</p>
                <p className="text-sm text-white mt-0.5">{user?.isAnonymous ? "Guest" : "Registered"}</p>
              </div>
            </div>
          </motion.div>

          <motion.div variants={item} className="glass rounded-2xl overflow-hidden">
            <div
              className="p-4 flex items-center gap-3 cursor-pointer hover:bg-white/3 transition-colors"
              onClick={() => navigate("/symptoms")}
            >
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <Scan className="w-4 h-4 text-cyan-400" strokeWidth={1.5} />
              </div>
              <span className="flex-1 text-sm text-white/70">New Analysis</span>
              <ChevronRight className="w-4 h-4 text-white/30" />
            </div>
            <div
              className="p-4 flex items-center gap-3 cursor-pointer hover:bg-white/3 transition-colors border-t border-white/5"
              onClick={() => navigate("/history")}
            >
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <Activity className="w-4 h-4 text-cyan-400" strokeWidth={1.5} />
              </div>
              <span className="flex-1 text-sm text-white/70">Scan History</span>
              <ChevronRight className="w-4 h-4 text-white/30" />
            </div>
          </motion.div>

          {user?.isAnonymous && (
            <motion.div variants={item} className="glass rounded-2xl p-5 border border-yellow-500/20">
              <h4 className="text-sm font-semibold text-yellow-300 mb-2">Save Your Reports</h4>
              <p className="text-xs text-white/40 leading-relaxed mb-3">
                Create an account to save your scan history, access reports anytime, and track health changes over time.
              </p>
              <button
                onClick={() => navigate("/auth")}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-semibold text-sm hover:opacity-90 transition-all"
              >
                Create Free Account
              </button>
            </motion.div>
          )}

          <motion.div variants={item} className="glass rounded-2xl p-4 border-l-2 border-cyan-400/30">
            <p className="text-xs text-white/30 leading-relaxed">
              <span className="text-cyan-400/60 font-medium">AI-assisted screening only.</span> This app is not a diagnostic tool. Always consult a licensed healthcare professional for proper evaluation and treatment of any medical condition.
            </p>
          </motion.div>

          <motion.div variants={item}>
            <button
              onClick={handleLogout}
              disabled={loggingOut}
              className="w-full py-3 rounded-xl glass border border-red-500/20 text-red-400 hover:bg-red-500/10 text-sm font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <LogOut className="w-4 h-4" />
              {loggingOut ? "Signing out..." : "Sign Out"}
            </button>
          </motion.div>

        </motion.div>
      </div>
    </Layout>
  );
}
