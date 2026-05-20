import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Clock, Search, ChevronRight, Scan, AlertCircle } from "lucide-react";
import { useNavigate } from "@/lib/router";
import { useAuth } from "@/contexts/AuthContext";
import { getUserReports, ScanReport } from "@/lib/firestoreService";
import { getConditionLabel } from "@/lib/aiService";
import Layout from "@/components/Layout";

const RISK_COLORS = { low: "#22d3ee", moderate: "#f59e0b", high: "#ef4444" };

export default function HistoryPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [reports, setReports] = useState<ScanReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!user) return;
    if (user.isAnonymous) { setLoading(false); return; }
    getUserReports(user.uid)
      .then(setReports)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user]);

  const filtered = reports.filter((r) =>
    r.topPrediction.className.toLowerCase().includes(search.toLowerCase()) ||
    r.riskLevel.includes(search.toLowerCase())
  );

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.07 } } };
  const item = { hidden: { opacity: 0, y: 15 }, show: { opacity: 1, y: 0 } };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">Scan History</h2>
            <p className="text-sm text-white/40 mt-0.5">{reports.length} total scans</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
            <Clock className="w-5 h-5 text-cyan-400" strokeWidth={1.5} />
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input
            type="text"
            placeholder="Search reports..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/40 transition-all"
          />
        </div>

        {user?.isAnonymous ? (
          <div className="glass rounded-2xl p-8 text-center">
            <AlertCircle className="w-10 h-10 text-yellow-400 mx-auto mb-3" strokeWidth={1.5} />
            <h3 className="text-white font-semibold">Sign in to Save History</h3>
            <p className="text-sm text-white/40 mt-2 leading-relaxed">
              Guest sessions don't save reports. Create an account to keep your scan history.
            </p>
            <button
              onClick={() => navigate("/auth")}
              className="mt-4 px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-semibold text-sm hover:opacity-90 transition-all"
            >
              Create Account
            </button>
          </div>
        ) : loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="glass rounded-xl p-4 animate-pulse h-20" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass rounded-2xl p-10 text-center">
            <Scan className="w-12 h-12 text-white/20 mx-auto mb-3" strokeWidth={1} />
            <h3 className="text-white/60 font-medium">{search ? "No matching reports" : "No scans yet"}</h3>
            <p className="text-sm text-white/30 mt-2">
              {search ? "Try a different search term" : "Start your first AI analysis"}
            </p>
            {!search && (
              <button
                onClick={() => navigate("/symptoms")}
                className="mt-4 px-6 py-2.5 rounded-xl bg-cyan-500/20 border border-cyan-500/30 text-cyan-300 text-sm hover:bg-cyan-500/30 transition-all"
              >
                Start Analysis
              </button>
            )}
          </div>
        ) : (
          <motion.div variants={container} initial="hidden" animate="show" className="space-y-3">
            {filtered.map((report) => (
              <motion.div
                key={report.id}
                variants={item}
                onClick={() => navigate(`/report-detail/${report.id}`)}
                className="glass rounded-xl p-4 cursor-pointer hover:border-cyan-500/30 transition-all group"
              >
                <div className="flex items-center gap-4">
                  {report.imageUrl ? (
                    <img src={report.imageUrl} className="w-14 h-14 rounded-lg object-cover flex-shrink-0" alt="" />
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                      <Scan className="w-6 h-6 text-white/20" strokeWidth={1} />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2 h-2 rounded-full flex-shrink-0"
                        style={{ backgroundColor: RISK_COLORS[report.riskLevel] }}
                      />
                      <span className="text-sm font-semibold text-white truncate">
                        {getConditionLabel(report.topPrediction.className)}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span
                        className="text-xs capitalize px-2 py-0.5 rounded-full"
                        style={{
                          backgroundColor: `${RISK_COLORS[report.riskLevel]}15`,
                          color: RISK_COLORS[report.riskLevel],
                        }}
                      >
                        {report.riskLevel} risk
                      </span>
                      <span className="text-xs text-white/30">
                        {report.createdAt?.toDate?.()?.toLocaleDateString?.() ?? "Recent"}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-sm font-bold text-white">
                      {Math.round(report.topPrediction.probability * 100)}%
                    </span>
                    <ChevronRight className="w-4 h-4 text-white/20 group-hover:text-cyan-400 transition-colors" />
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}

        <p className="text-center text-xs text-white/20 pt-2">
          AI-assisted screening only. Consult a healthcare professional for medical advice.
        </p>
      </div>
    </Layout>
  );
}
