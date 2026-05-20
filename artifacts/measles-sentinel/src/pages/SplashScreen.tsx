import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Activity } from "lucide-react";

interface SplashScreenProps {
  onComplete: () => void;
}

const particles = Array.from({ length: 20 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  duration: 4 + Math.random() * 4,
  delay: Math.random() * 3,
  size: 2 + Math.random() * 3,
}));

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(timer);
          setTimeout(onComplete, 400);
          return 100;
        }
        return p + 2;
      });
    }, 50);
    return () => clearInterval(timer);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden bg-[hsl(222,47%,6%)] grid-bg">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full bg-cyan-400"
          style={{
            left: `${p.x}%`,
            width: p.size,
            height: p.size,
            bottom: "-20px",
          }}
          animate={{ y: [0, -window.innerHeight - 40], opacity: [0, 0.8, 0.8, 0] }}
          transition={{ duration: p.duration, delay: p.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}

      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="absolute w-64 h-64 rounded-full border border-cyan-500/20"
          animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.div
          className="absolute w-64 h-64 rounded-full border border-cyan-500/20"
          animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
          transition={{ duration: 2, delay: 0.7, repeat: Infinity, ease: "easeOut" }}
        />
        <motion.div
          className="absolute w-64 h-64 rounded-full border border-cyan-500/20"
          animate={{ scale: [1, 2.5], opacity: [0.6, 0] }}
          transition={{ duration: 2, delay: 1.4, repeat: Infinity, ease: "easeOut" }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative z-10 flex flex-col items-center gap-8 text-center px-8"
      >
        <motion.div
          animate={{ boxShadow: ["0 0 20px rgba(6,182,212,0.3)", "0 0 60px rgba(6,182,212,0.6)", "0 0 20px rgba(6,182,212,0.3)"] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-24 h-24 rounded-2xl glass-strong flex items-center justify-center"
        >
          <Activity className="w-12 h-12 text-cyan-400" strokeWidth={1.5} />
        </motion.div>

        <div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="text-4xl md:text-5xl font-bold tracking-[0.15em] text-glow"
            style={{ color: "hsl(190,95%,55%)" }}
          >
            MEASLES SENTINEL
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="mt-3 text-sm tracking-widest text-cyan-300/70 uppercase"
          >
            AI-Powered Early Rash Screening
          </motion.p>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="w-64"
        >
          <div className="flex justify-between text-xs text-cyan-400/50 mb-2">
            <span>Initializing AI Model</span>
            <span>{progress}%</span>
          </div>
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-cyan-500 to-purple-500 rounded-full"
              style={{ width: `${progress}%` }}
              transition={{ duration: 0.1 }}
            />
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
          className="text-xs text-white/30 max-w-xs"
        >
          AI-assisted screening only. Consult a healthcare professional for medical advice.
        </motion.p>
      </motion.div>
    </div>
  );
}
