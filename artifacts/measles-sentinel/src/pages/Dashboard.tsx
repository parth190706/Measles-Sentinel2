import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Activity, Scan, Clock, BookOpen, ChevronRight, AlertTriangle, Shield, TrendingUp, Heart } from "lucide-react";
import { useNavigate } from "@/lib/router";
import { useAuth } from "@/contexts/AuthContext";
import { useScan } from "@/contexts/ScanContext";
import { getUserReports, ScanReport } from "@/lib/firestoreService";
import Layout from "@/components/Layout";

const tips = [
  { icon: "💉", title: "Stay Vaccinated", text: "The MMR vaccine is 97% effective against measles. Ensure you and your family are up to date." },
  { icon: "🤲", title: "Hand Hygiene", text: "Frequent handwashing with soap for 20+ seconds significantly reduces disease transmission." },
  { icon: "😷", title: "Respiratory Etiquette", text: "Cover coughs and sneezes. Use tissues or elbow to prevent airborne spread." },
  { icon: "🏥", title: "Seek Care Early", text: "Early diagnosis leads to better outcomes. Don't delay seeking professional medical advice." },
];

const symptoms = [
  { label: "High Fever", icon: "🌡️", warning: "Over 38.5°C" },
  { label: "Koplik Spots", icon: "🔴", warning: "White spots in mouth" },
  { label: "Body Rash", icon: "🩹", warning: "Spreading from face down" },
  { label: "Eye Redness", icon: "👁️", warning: "Conjunctivitis" },
];

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { resetSession } = useScan();
  const [reports, setReports] = useState<ScanReport[]>([]);
  const [tipIndex, setTipIndex] = useState(0);

  useEffect(() => {
    if (user && !user.isAnonymous) {
      getUserReports(user.uid).then(setReports).catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    const t = setInterval(() => setTipIndex((i) => (i + 1) % tips.length), 5000);
    return () => clearInterval(t);
  }, []);

  const startScan = () => {
    resetSession();
    navigate("/symptoms");
  };

  const displayName = user?.displayName || user?.email?.split("@")[0] || "Guest";

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <Layout>
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-8">
          <motion.div variants={item} className="glass rounded-2xl p-6 md:p-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 rounded-full blur-3xl" />
            <div className="relative">
              <p className="text-white/40 text-sm">Welcome back,</p>
              <h2 className="text-2xl md:text-3xl font-bold text-white mt-1">{displayName}</h2>
              <p className="text-white/40 text-xs mt-2">
                {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/20 rounded-lg px-3 py-1.5">
                <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
                <span className="text-xs text-cyan-300">AI Model Ready</span>
              </div>
            </div>
          </motion.div>

          <motion.div variants={item}>
            <button
              onClick={startScan}
              className="w-full glass rounded-2xl p-6 md:p-8 glow-cyan hover:glow-cyan-strong transition-all duration-300 group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-cyan-500 to-cyan-400 flex items-center justify-center group-hover:scale-110 transition-transform pulse-glow">
                    <Scan className="w-7 h-7 text-black" />
                  </div>
                  <div className="text-left">
                    <h3 className="text-lg font-bold text-white">Start New Analysis</h3>
                    <p className="text-sm text-white/50 mt-0.5">Symptom check → Image scan → AI report</p>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-cyan-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>
          </motion.div>

          <motion.div variants={item} className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {symptoms.map((s) => (
              <div key={s.label} className="glass rounded-xl p-4 hover:border-cyan-500/30 transition-colors">
                <div className="text-2xl mb-2">{s.icon}</div>
                <p className="text-sm font-medium text-white">{s.label}</p>
                <p className="text-xs text-white/40 mt-1">{s.warning}</p>
              </div>
            ))}
          </motion.div>

          <motion.div variants={item} className="glass rounded-2xl p-6 relative overflow-hidden">
            <div className="flex items-center gap-2 mb-4">
              <BookOpen className="w-4 h-4 text-cyan-400" />
              <span className="text-sm font-medium text-white/70">Health Tip</span>
              <div className="flex gap-1 ml-auto">
                {tips.map((_, i) => (
                  <div key={i} className={`w-1.5 h-1.5 rounded-full transition-all ${i === tipIndex ? "bg-cyan-400 w-3" : "bg-white/20"}`} />
                ))}
              </div>
            </div>
            <motion.div
              key={tipIndex}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <div className="flex items-start gap-3">
                <span className="text-3xl">{tips[tipIndex].icon}</span>
                <div>
                  <h4 className="font-semibold text-white">{tips[tipIndex].title}</h4>
                  <p className="text-sm text-white/50 mt-1 leading-relaxed">{tips[tipIndex].text}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>

          {reports.length > 0 && (
            <motion.div variants={item}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-cyan-400" />
                  <h3 className="text-sm font-medium text-white/70">Recent Reports</h3>
                </div>
                <button onClick={() => navigate("/history")} className="text-xs text-cyan-400 hover:text-cyan-300 transition-colors">
                  View All
                </button>
              </div>
              <div className="space-y-3">
                {reports.slice(0, 3).map((r) => (
                  <div
                    key={r.id}
                    onClick={() => navigate(`/report/${r.id}`)}
                    className="glass rounded-xl p-4 cursor-pointer hover:border-cyan-500/30 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${r.riskLevel === "high" ? "bg-red-400" : r.riskLevel === "moderate" ? "bg-yellow-400" : "bg-cyan-400"}`} />
                      <div>
                        <p className="text-sm font-medium text-white capitalize">{r.topPrediction.className}</p>
                        <p className="text-xs text-white/40">{r.createdAt?.toDate?.()?.toLocaleDateString?.() ?? "Recent"}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-cyan-400">{Math.round(r.topPrediction.probability * 100)}%</span>
                      <ChevronRight className="w-4 h-4 text-white/30 group-hover:text-cyan-400 transition-colors" />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          <motion.div variants={item} className="glass rounded-2xl p-5 border-l-2 border-yellow-400/40">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-400 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-yellow-300">Medical Disclaimer</p>
                <p className="text-xs text-white/40 mt-1 leading-relaxed">
                  AI-assisted screening only. Not a medical diagnosis. Always consult a licensed healthcare professional for proper evaluation and treatment.
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </Layout>
  );
}
