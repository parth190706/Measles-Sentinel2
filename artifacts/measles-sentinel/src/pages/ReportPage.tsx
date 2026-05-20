import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  AlertTriangle, CheckCircle, Download, Share2, RotateCcw,
  ChevronRight, Shield, Activity, TrendingUp, Phone
} from "lucide-react";
import { useNavigate } from "@/lib/router";
import { useScan } from "@/contexts/ScanContext";
import { getConditionLabel, getRiskColor } from "@/lib/aiService";
import { useAuth } from "@/contexts/AuthContext";
import Layout from "@/components/Layout";

const RISK_CONFIG = {
  low: { label: "Low Risk", color: "#22d3ee", bg: "bg-cyan-500/10", border: "border-cyan-500/30", icon: CheckCircle },
  moderate: { label: "Moderate Risk", color: "#f59e0b", bg: "bg-yellow-500/10", border: "border-yellow-500/30", icon: AlertTriangle },
  high: { label: "High Risk", color: "#ef4444", bg: "bg-red-500/10", border: "border-red-500/30", icon: AlertTriangle },
};

const GUIDANCE: Record<string, string[]> = {
  measles: [
    "Isolate immediately — measles is highly contagious",
    "Visit your doctor or ER within 24 hours",
    "Avoid contact with unvaccinated individuals, especially children",
    "Stay hydrated and rest",
    "Do not go to school or work until cleared by a physician",
  ],
  monkeypox: [
    "Isolate and cover all rash lesions",
    "Contact your local health department",
    "Seek medical evaluation immediately",
    "Avoid skin-to-skin contact with others",
    "Follow local public health guidance",
  ],
  normal: [
    "Continue monitoring for any new symptoms",
    "Maintain good hygiene practices",
    "Stay up to date with vaccinations",
    "If symptoms worsen, consult a healthcare professional",
    "Consider follow-up if rash persists more than 5 days",
  ],
};

function ConfidenceBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
      <motion.div
        className="h-full rounded-full"
        initial={{ width: 0 }}
        animate={{ width: `${value * 100}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        style={{ backgroundColor: color }}
      />
    </div>
  );
}

function RiskMeter({ level }: { level: "low" | "moderate" | "high" }) {
  const val = level === "low" ? 15 : level === "moderate" ? 50 : 85;
  const color = getRiskColor(level);
  return (
    <div className="relative h-3 bg-gradient-to-r from-cyan-500/30 via-yellow-500/30 to-red-500/30 rounded-full overflow-hidden">
      <motion.div
        className="absolute top-0 h-full w-4 rounded-full shadow-lg"
        initial={{ left: 0 }}
        animate={{ left: `calc(${val}% - 8px)` }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
        style={{ backgroundColor: color, boxShadow: `0 0 12px ${color}` }}
      />
    </div>
  );
}

export default function ReportPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { session, resetSession } = useScan();
  const { aiResult, symptomScore, imagePreview, reportId } = session;

  useEffect(() => {
    if (!aiResult) navigate("/dashboard");
  }, [aiResult]);

  if (!aiResult) return null;

  const risk = RISK_CONFIG[aiResult.riskLevel];
  const RiskIcon = risk.icon;
  const guidance = GUIDANCE[aiResult.topPrediction.className] ?? GUIDANCE.normal;
  const conditionName = getConditionLabel(aiResult.topPrediction.className);
  const confidencePct = Math.round(aiResult.topPrediction.probability * 100);

  const handleShare = async () => {
    const text = `Measles Sentinel AI Report\nCondition: ${conditionName}\nConfidence: ${confidencePct}%\nRisk: ${risk.label}\n\nAI-assisted screening only. Consult a healthcare professional.`;
    if (navigator.share) {
      await navigator.share({ title: "Measles Sentinel Report", text });
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-6 space-y-5">
        <motion.div variants={container} initial="hidden" animate="show" className="space-y-5">

          {/* Header */}
          <motion.div variants={item} className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-white">AI Analysis Report</h2>
              <p className="text-xs text-white/30 mt-0.5">{new Date().toLocaleString()}</p>
            </div>
            {reportId && (
              <div className="text-xs text-white/20 bg-white/5 rounded-lg px-2 py-1 font-mono">
                #{reportId.slice(-6).toUpperCase()}
              </div>
            )}
          </motion.div>

          {/* Prediction Card */}
          <motion.div variants={item} className={`glass rounded-2xl p-6 border ${risk.border}`}>
            <div className="flex items-start gap-4">
              {imagePreview && (
                <img src={imagePreview} className="w-20 h-20 rounded-xl object-cover flex-shrink-0 border border-white/10" alt="" />
              )}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <div className="w-2 h-2 rounded-full animate-pulse" style={{ backgroundColor: risk.color }} />
                  <span className="text-xs text-white/40 uppercase tracking-wider">Primary Detection</span>
                </div>
                <h3 className="text-xl font-bold text-white">{conditionName}</h3>
                <div className="mt-3 space-y-2">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-white/50">AI Confidence</span>
                    <span className="font-bold" style={{ color: risk.color }}>{confidencePct}%</span>
                  </div>
                  <ConfidenceBar value={aiResult.topPrediction.probability} color={risk.color} />
                </div>
              </div>
            </div>
          </motion.div>

          {/* All Predictions */}
          <motion.div variants={item} className="glass rounded-2xl p-5">
            <h4 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" />
              Probability Breakdown
            </h4>
            <div className="space-y-4">
              {aiResult.predictions.map((p) => (
                <div key={p.className}>
                  <div className="flex justify-between text-sm mb-1.5">
                    <span className="text-white/70">{getConditionLabel(p.className)}</span>
                    <span className="font-bold text-white">{Math.round(p.probability * 100)}%</span>
                  </div>
                  <ConfidenceBar
                    value={p.probability}
                    color={p.className === "normal" ? "#22d3ee" : p.className === "measles" ? "#ef4444" : "#f59e0b"}
                  />
                </div>
              ))}
            </div>
          </motion.div>

          {/* Risk Meter */}
          <motion.div variants={item} className="glass rounded-2xl p-5">
            <h4 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              Risk Assessment
            </h4>
            <div className="flex items-center gap-4 mb-3">
              <div className={`flex items-center gap-2 px-3 py-1.5 rounded-lg ${risk.bg} border ${risk.border}`}>
                <RiskIcon className="w-4 h-4" style={{ color: risk.color }} />
                <span className="text-sm font-semibold" style={{ color: risk.color }}>{risk.label}</span>
              </div>
            </div>
            <div className="mb-2">
              <RiskMeter level={aiResult.riskLevel} />
            </div>
            <div className="flex justify-between text-xs text-white/30 mt-1">
              <span>Low</span>
              <span>Moderate</span>
              <span>High</span>
            </div>
            {symptomScore > 0 && (
              <div className="mt-4 pt-4 border-t border-white/5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/50 flex items-center gap-2">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    Symptom Score
                  </span>
                  <span className="font-bold text-white">{symptomScore}/100</span>
                </div>
                <div className="mt-2 h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-purple-500"
                    initial={{ width: 0 }}
                    animate={{ width: `${symptomScore}%` }}
                    transition={{ duration: 0.8, delay: 0.5 }}
                  />
                </div>
              </div>
            )}
          </motion.div>

          {/* AI Summary */}
          <motion.div variants={item} className="glass rounded-2xl p-5">
            <h4 className="text-sm font-semibold text-white/70 mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              AI Analysis Summary
            </h4>
            <p className="text-sm text-white/60 leading-relaxed">{aiResult.message}</p>
            {!aiResult.canClassify && (
              <div className="mt-3 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                <p className="text-xs text-yellow-300">
                  ⚠️ Low confidence classification. Image quality may be insufficient. Please retake with better lighting.
                </p>
              </div>
            )}
          </motion.div>

          {/* Medical Guidance */}
          <motion.div variants={item} className="glass rounded-2xl p-5">
            <h4 className="text-sm font-semibold text-white/70 mb-4 flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-cyan-400" />
              Recommended Actions
            </h4>
            <ul className="space-y-3">
              {guidance.map((g, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-white/60">
                  <div className="w-5 h-5 rounded-full bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs text-cyan-400">{i + 1}</span>
                  </div>
                  {g}
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Emergency Warning */}
          {aiResult.riskLevel === "high" && (
            <motion.div variants={item} className="glass rounded-2xl p-5 border border-red-500/40 bg-red-500/5">
              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-bold text-red-300 mb-1">Seek Immediate Medical Attention</h4>
                  <p className="text-xs text-white/50 leading-relaxed">
                    The AI analysis indicates high-risk indicators. Please contact your doctor or visit an emergency room immediately. Do not wait.
                  </p>
                  <a href="tel:911" className="mt-2 inline-flex items-center gap-1 text-xs text-red-400 font-semibold underline">
                    Call Emergency Services
                  </a>
                </div>
              </div>
            </motion.div>
          )}

          {/* Disclaimer */}
          <motion.div variants={item} className="glass rounded-2xl p-4 border-l-2 border-yellow-400/40">
            <p className="text-xs text-white/40 leading-relaxed">
              ⚕️ <strong className="text-white/60">Medical Disclaimer:</strong> This AI analysis is for screening purposes only and does not constitute a medical diagnosis. Always consult a licensed healthcare professional for proper evaluation and treatment.
            </p>
          </motion.div>

          {/* Actions */}
          <motion.div variants={item} className="grid grid-cols-2 gap-3">
            <button
              onClick={handleShare}
              className="flex items-center justify-center gap-2 py-3 rounded-xl glass border border-white/10 hover:border-cyan-500/30 text-sm text-white/70 hover:text-white transition-all"
            >
              <Share2 className="w-4 h-4 text-cyan-400" />
              Share Report
            </button>
            <button
              onClick={() => navigate("/history")}
              className="flex items-center justify-center gap-2 py-3 rounded-xl glass border border-white/10 hover:border-cyan-500/30 text-sm text-white/70 hover:text-white transition-all"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              View History
            </button>
          </motion.div>

          <motion.div variants={item}>
            <button
              onClick={() => { resetSession(); navigate("/symptoms"); }}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-semibold text-sm hover:opacity-90 transition-all glow-cyan flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Start New Analysis
            </button>
          </motion.div>

        </motion.div>
      </div>
    </Layout>
  );
}
