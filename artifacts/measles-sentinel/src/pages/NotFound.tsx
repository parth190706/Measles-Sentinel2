import { motion } from "framer-motion";
import { Activity, Home } from "lucide-react";
import { useNavigate } from "@/lib/router";

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen flex items-center justify-center grid-bg p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-6"
      >
        <div className="w-20 h-20 rounded-2xl glass-strong glow-cyan flex items-center justify-center mx-auto">
          <Activity className="w-10 h-10 text-cyan-400" strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-6xl font-bold text-cyan-400 text-glow">404</h1>
          <p className="text-white/50 mt-2">Page not found</p>
        </div>
        <button
          onClick={() => navigate("/dashboard")}
          className="flex items-center gap-2 mx-auto px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-semibold text-sm hover:opacity-90 transition-all glow-cyan"
        >
          <Home className="w-4 h-4" />
          Back to Dashboard
        </button>
      </motion.div>
    </div>
  );
}
