import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Activity, Thermometer, Eye, Wind, Zap, Clock, MapPin, Syringe } from "lucide-react";
import { useNavigate } from "@/lib/router";
import { useScan } from "@/contexts/ScanContext";
import Layout from "@/components/Layout";

interface Step {
  id: string;
  question: string;
  icon: React.ReactNode;
  type: "slider" | "choice" | "multiselect";
  options?: { value: string; label: string; score: number }[];
  min?: number;
  max?: number;
}

const steps: Step[] = [
  {
    id: "fever",
    question: "How severe is your fever?",
    icon: <Thermometer className="w-6 h-6" />,
    type: "slider",
    min: 36,
    max: 41,
  },
  {
    id: "cough",
    question: "Do you have a cough?",
    icon: <Wind className="w-6 h-6" />,
    type: "choice",
    options: [
      { value: "yes", label: "Yes, persistent cough", score: 2 },
      { value: "mild", label: "Mild occasional cough", score: 1 },
      { value: "no", label: "No cough", score: 0 },
    ],
  },
  {
    id: "fatigue",
    question: "Are you experiencing fatigue?",
    icon: <Zap className="w-6 h-6" />,
    type: "choice",
    options: [
      { value: "severe", label: "Severe — hard to function", score: 2 },
      { value: "moderate", label: "Moderate tiredness", score: 1 },
      { value: "none", label: "No fatigue", score: 0 },
    ],
  },
  {
    id: "eyeRedness",
    question: "Do you have eye redness or irritation?",
    icon: <Eye className="w-6 h-6" />,
    type: "choice",
    options: [
      { value: "yes", label: "Yes, red and watery", score: 2 },
      { value: "mild", label: "Slightly irritated", score: 1 },
      { value: "no", label: "No eye symptoms", score: 0 },
    ],
  },
  {
    id: "rashDuration",
    question: "How long have you had the rash?",
    icon: <Clock className="w-6 h-6" />,
    type: "choice",
    options: [
      { value: "less1", label: "Less than 1 day", score: 1 },
      { value: "1to3", label: "1–3 days", score: 2 },
      { value: "more3", label: "More than 3 days", score: 2 },
      { value: "none", label: "No rash yet", score: 0 },
    ],
  },
  {
    id: "rashSpread",
    question: "How is the rash spreading?",
    icon: <MapPin className="w-6 h-6" />,
    type: "choice",
    options: [
      { value: "face_down", label: "Face downward to body", score: 3 },
      { value: "localized", label: "Localized to one area", score: 1 },
      { value: "random", label: "Scattered/random", score: 2 },
      { value: "no_rash", label: "No rash", score: 0 },
    ],
  },
  {
    id: "vaccinated",
    question: "Are you vaccinated against measles (MMR)?",
    icon: <Syringe className="w-6 h-6" />,
    type: "choice",
    options: [
      { value: "yes_both", label: "Yes, both doses", score: -2 },
      { value: "yes_one", label: "Yes, one dose", score: -1 },
      { value: "no", label: "Not vaccinated", score: 2 },
      { value: "unknown", label: "Not sure", score: 1 },
    ],
  },
];

export default function SymptomAnalysis() {
  const navigate = useNavigate();
  const { updateSymptoms } = useScan();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string | number>>({});
  const [feverValue, setFeverValue] = useState(37);
  const [direction, setDirection] = useState(1);

  const step = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  const handleAnswer = (value: string, score: number) => {
    setAnswers((prev) => ({ ...prev, [step.id]: value }));
    if (currentStep < steps.length - 1) {
      setDirection(1);
      setTimeout(() => setCurrentStep((s) => s + 1), 200);
    } else {
      finish({ ...answers, [step.id]: value });
    }
  };

  const finish = (finalAnswers: Record<string, string | number>) => {
    let score = 0;
    const fever = feverValue;
    if (fever >= 38.5) score += 3;
    else if (fever >= 37.5) score += 1;

    steps.forEach((s) => {
      if (s.type === "choice" && finalAnswers[s.id]) {
        const opt = s.options?.find((o) => o.value === finalAnswers[s.id]);
        if (opt) score += opt.score;
      }
    });

    const clampedScore = Math.max(0, Math.min(100, Math.round((score / 16) * 100)));

    updateSymptoms(
      {
        fever: feverValue,
        cough: finalAnswers.cough === "yes" || finalAnswers.cough === "mild",
        fatigue: finalAnswers.fatigue !== "none",
        eyeRedness: finalAnswers.eyeRedness === "yes" || finalAnswers.eyeRedness === "mild",
        rashDuration: String(finalAnswers.rashDuration ?? "none"),
        rashSpread: String(finalAnswers.rashSpread ?? "no_rash"),
        vaccinated: String(finalAnswers.vaccinated ?? "unknown"),
        bodyRegion: [],
      },
      clampedScore
    );
    navigate("/upload");
  };

  const goBack = () => {
    if (currentStep === 0) { navigate("/dashboard"); return; }
    setDirection(-1);
    setCurrentStep((s) => s - 1);
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-6">
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-white/40">Step {currentStep + 1} of {steps.length}</span>
            <span className="text-xs text-cyan-400">{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentStep}
            custom={direction}
            initial={{ opacity: 0, x: direction * 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -direction * 40 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            <div className="glass rounded-2xl p-6 md:p-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  {step.icon}
                </div>
                <div>
                  <p className="text-xs text-white/30 uppercase tracking-wider">Question {currentStep + 1}</p>
                  <h2 className="text-lg font-semibold text-white mt-0.5">{step.question}</h2>
                </div>
              </div>

              {step.type === "slider" && (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className="text-5xl font-bold text-cyan-400 text-glow">{feverValue.toFixed(1)}°C</div>
                    <p className="text-xs text-white/30 mt-2">
                      {feverValue < 37.5 ? "Normal" : feverValue < 38.5 ? "Low-grade fever" : feverValue < 39.5 ? "Moderate fever" : "High fever"}
                    </p>
                  </div>
                  <div className="relative px-2">
                    <input
                      type="range"
                      min={36}
                      max={41}
                      step={0.1}
                      value={feverValue}
                      onChange={(e) => setFeverValue(Number(e.target.value))}
                      className="w-full accent-cyan-400"
                    />
                    <div className="flex justify-between text-xs text-white/30 mt-1">
                      <span>36°C</span>
                      <span>41°C</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setAnswers((prev) => ({ ...prev, fever: feverValue }));
                      if (currentStep < steps.length - 1) { setDirection(1); setCurrentStep((s) => s + 1); }
                      else finish({ ...answers, fever: feverValue });
                    }}
                    className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-semibold hover:opacity-90 transition-all glow-cyan"
                  >
                    Continue
                  </button>
                </div>
              )}

              {step.type === "choice" && (
                <div className="grid gap-3">
                  {step.options?.map((opt) => (
                    <button
                      key={opt.value}
                      onClick={() => handleAnswer(opt.value, opt.score)}
                      className={`w-full p-4 rounded-xl border text-left transition-all hover:border-cyan-500/50 hover:bg-cyan-500/5 ${
                        answers[step.id] === opt.value
                          ? "border-cyan-500/60 bg-cyan-500/10 text-white"
                          : "border-white/10 text-white/70"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        <button onClick={goBack} className="mt-6 flex items-center gap-2 text-sm text-white/40 hover:text-white/70 transition-colors">
          <ChevronLeft className="w-4 h-4" />
          {currentStep === 0 ? "Back to Dashboard" : "Previous"}
        </button>

        <p className="text-center text-xs text-white/20 mt-8">
          AI-assisted screening only. Consult a healthcare professional for medical advice.
        </p>
      </div>
    </Layout>
  );
}
