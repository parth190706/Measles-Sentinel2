import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "@/lib/router";
import { useScan } from "@/contexts/ScanContext";
import { predictImage } from "@/lib/aiService";
import { uploadScanImage } from "@/lib/storageService";
import { saveReport } from "@/lib/firestoreService";
import { useAuth } from "@/contexts/AuthContext";

const loadingTexts = [
  "Initializing neural network...",
  "Preprocessing image data...",
  "Analyzing rash patterns...",
  "Checking symptom correlations...",
  "Running probability models...",
  "Generating risk assessment...",
  "Finalizing analysis report...",
];

const RING_COUNT = 4;

export default function ScanningScreen() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { session, setAIResult, setImageUrl, setReportId } = useScan();
  const [textIndex, setTextIndex] = useState(0);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const ran = useRef(false);

  useEffect(() => {
    const t = setInterval(() => {
      setTextIndex((i) => Math.min(i + 1, loadingTexts.length - 1));
      setProgress((p) => Math.min(p + 14, 95));
    }, 900);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    if (ran.current) return;
    ran.current = true;

    if (!session.imageFile || !session.imagePreview) {
      navigate("/upload");
      return;
    }

    const run = async () => {
      try {
        const img = new Image();
        img.src = session.imagePreview!;
        await new Promise<void>((res, rej) => {
          img.onload = () => res();
          img.onerror = () => rej(new Error("Failed to load image"));
        });

        const result = await predictImage(img);
        setAIResult(result);

        let imageUrl = session.imagePreview!;
        if (user && !user.isAnonymous && session.imageFile) {
          try {
            imageUrl = await uploadScanImage(session.imageFile, user.uid);
            setImageUrl(imageUrl);
          } catch {
            // non-critical
          }
        }

        if (user) {
          try {
            const reportId = await saveReport({
              userId: user.uid,
              userEmail: user.email ?? "guest",
              imageUrl,
              predictions: result.predictions,
              topPrediction: result.topPrediction,
              riskLevel: result.riskLevel,
              canClassify: result.canClassify,
              message: result.message,
              symptomScore: session.symptomScore,
              symptoms: session.symptoms as Record<string, string | number | boolean>,
            });
            setReportId(reportId);
          } catch {
            // non-critical
          }
        }

        setProgress(100);
        setTimeout(() => navigate("/report"), 600);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Analysis failed. Please try again.");
      }
    };

    run();
  }, []);

  return (
    <div className="fixed inset-0 bg-[hsl(222,47%,6%)] grid-bg flex items-center justify-center overflow-hidden">
      <div className="absolute inset-0">
        {Array.from({ length: RING_COUNT }, (_, i) => (
          <motion.div
            key={i}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-cyan-500/20"
            style={{ width: 120 + i * 100, height: 120 + i * 100 }}
            animate={{ opacity: [0.6, 0], scale: [1, 1.4] }}
            transition={{ duration: 2.5, delay: i * 0.6, repeat: Infinity, ease: "easeOut" }}
          />
        ))}
      </div>

      <div className="relative z-10 flex flex-col items-center gap-8 text-center px-8 max-w-sm">
        <div className="relative">
          <motion.div
            className="w-32 h-32 rounded-full border-2 border-cyan-500/40 flex items-center justify-center"
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: "linear" }}
          >
            {session.imagePreview && (
              <img src={session.imagePreview} className="w-24 h-24 rounded-full object-cover opacity-60" alt="" />
            )}
          </motion.div>
          <motion.div
            className="absolute inset-0 rounded-full border-t-2 border-cyan-400"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            className="absolute inset-3 rounded-full border-t border-purple-400/60"
            animate={{ rotate: -360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          />
        </div>

        {error ? (
          <div className="glass rounded-xl p-4 border border-red-400/30 max-w-xs">
            <p className="text-red-400 text-sm font-medium mb-1">Analysis Error</p>
            <p className="text-white/50 text-xs leading-relaxed">{error}</p>
            <button
              onClick={() => navigate("/upload")}
              className="mt-3 w-full py-2 rounded-lg bg-white/10 text-white/70 text-sm hover:bg-white/15 transition-colors"
            >
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={textIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-sm text-cyan-300 font-medium"
                >
                  {loadingTexts[textIndex]}
                </motion.p>
              </AnimatePresence>
              <p className="text-xs text-white/30 mt-2">Please wait while AI analyzes your image</p>
            </div>

            <div className="w-56">
              <div className="flex justify-between text-xs text-white/30 mb-2">
                <span>Analysis Progress</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.4 }}
                />
              </div>
            </div>
          </>
        )}

        <p className="text-xs text-white/20">
          AI-assisted screening only. Not a medical diagnosis.
        </p>
      </div>
    </div>
  );
}
