import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Activity, Mail, Lock, User, Eye, EyeOff, Chrome, AlertTriangle, ExternalLink, X } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

type Tab = "login" | "register" | "forgot";

function translateFirebaseError(raw: string): { message: string; fix?: string } {
  if (raw.includes("auth/configuration-not-found") || raw.includes("configuration-not-found")) {
    return {
      message: "Firebase Authentication is not set up yet.",
      fix: "In Firebase Console → Authentication → Sign-in method, enable Email/Password and Anonymous.",
    };
  }
  if (raw.includes("auth/operation-not-allowed") || raw.includes("operation-not-allowed")) {
    return {
      message: "This sign-in method is not enabled.",
      fix: "In Firebase Console → Authentication → Sign-in method, enable the required provider.",
    };
  }
  if (raw.includes("auth/invalid-api-key") || raw.includes("invalid-api-key")) {
    return {
      message: "Invalid Firebase API key.",
      fix: "Check your VITE_FIREBASE_API_KEY secret matches your Firebase project settings.",
    };
  }
  if (raw.includes("auth/user-not-found")) {
    return { message: "No account found with that email address." };
  }
  if (raw.includes("auth/wrong-password") || raw.includes("auth/invalid-credential")) {
    return { message: "Incorrect email or password. Please try again." };
  }
  if (raw.includes("auth/email-already-in-use")) {
    return { message: "An account already exists with this email. Try signing in instead." };
  }
  if (raw.includes("auth/weak-password")) {
    return { message: "Password must be at least 6 characters." };
  }
  if (raw.includes("auth/invalid-email")) {
    return { message: "Please enter a valid email address." };
  }
  if (raw.includes("auth/too-many-requests")) {
    return { message: "Too many failed attempts. Please wait a few minutes and try again." };
  }
  if (raw.includes("auth/popup-closed-by-user")) {
    return { message: "Sign-in popup was closed. Please try again." };
  }
  if (raw.includes("auth/network-request-failed")) {
    return { message: "Network error. Check your internet connection and try again." };
  }
  return {
    message: raw.replace("Firebase: ", "").replace(/\(auth\/[^)]+\)\.?/, "").trim() || "An error occurred. Please try again.",
  };
}

function SetupBanner({ onDismiss }: { onDismiss: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="fixed top-4 left-4 right-4 z-50 max-w-md mx-auto"
    >
      <div className="glass-strong rounded-2xl p-4 border border-yellow-500/30 bg-yellow-500/5">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-yellow-300">Firebase Setup Required</p>
            <p className="text-xs text-white/50 mt-1 leading-relaxed">
              Enable these in your Firebase Console:
            </p>
            <ol className="text-xs text-white/50 mt-2 space-y-1 list-none">
              <li className="flex items-start gap-1.5"><span className="text-yellow-400 font-bold">1.</span> Authentication → Sign-in method → <strong className="text-white/70">Email/Password</strong> → Enable</li>
              <li className="flex items-start gap-1.5"><span className="text-yellow-400 font-bold">2.</span> Authentication → Sign-in method → <strong className="text-white/70">Anonymous</strong> → Enable</li>
              <li className="flex items-start gap-1.5"><span className="text-yellow-400 font-bold">3.</span> Authentication → Sign-in method → <strong className="text-white/70">Google</strong> → Enable</li>
              <li className="flex items-start gap-1.5"><span className="text-yellow-400 font-bold">4.</span> Build → <strong className="text-white/70">Firestore Database</strong> → Create database</li>
              <li className="flex items-start gap-1.5"><span className="text-yellow-400 font-bold">5.</span> Build → <strong className="text-white/70">Storage</strong> → Get started</li>
            </ol>
            <a
              href="https://console.firebase.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-xs text-cyan-400 hover:text-cyan-300 font-medium transition-colors"
            >
              Open Firebase Console <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <button onClick={onDismiss} className="text-white/30 hover:text-white/60 transition-colors flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

function ErrorBox({ message, fix }: { message: string; fix?: string }) {
  return (
    <div className="text-xs bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3 space-y-1">
      <div className="flex items-start gap-2">
        <AlertTriangle className="w-3.5 h-3.5 text-red-400 flex-shrink-0 mt-0.5" />
        <span className="text-red-300 font-medium">{message}</span>
      </div>
      {fix && (
        <p className="text-white/40 pl-5 leading-relaxed">{fix}</p>
      )}
    </div>
  );
}

export default function AuthPage() {
  const { login, register, loginWithGoogle, loginAsGuest, resetPassword } = useAuth();
  const [tab, setTab] = useState<Tab>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [guestLoading, setGuestLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<{ message: string; fix?: string } | null>(null);
  const [success, setSuccess] = useState("");
  const [showSetupBanner, setShowSetupBanner] = useState(false);

  const handleError = (err: unknown) => {
    const raw = err instanceof Error ? err.message : String(err);
    const translated = translateFirebaseError(raw);
    setError(translated);
    if (raw.includes("configuration-not-found") || raw.includes("operation-not-allowed")) {
      setShowSetupBanner(true);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess("");
    setLoading(true);
    try {
      if (tab === "login") {
        await login(email, password);
      } else if (tab === "register") {
        await register(email, password, name);
      } else {
        await resetPassword(email);
        setSuccess("Password reset email sent! Check your inbox.");
      }
    } catch (err) {
      handleError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      handleError(err);
    } finally {
      setGoogleLoading(false);
    }
  };

  const handleGuest = async () => {
    setError(null);
    setGuestLoading(true);
    try {
      await loginAsGuest();
    } catch (err) {
      handleError(err);
    } finally {
      setGuestLoading(false);
    }
  };

  return (
    <div className="min-h-screen grid-bg flex items-center justify-center p-4">
      <AnimatePresence>
        {showSetupBanner && <SetupBanner onDismiss={() => setShowSetupBanner(false)} />}
      </AnimatePresence>

      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl glass-strong glow-cyan mb-4">
            <Activity className="w-8 h-8 text-cyan-400" strokeWidth={1.5} />
          </div>
          <h1 className="text-2xl font-bold tracking-wider text-cyan-400 text-glow">MEASLES SENTINEL</h1>
          <p className="text-xs text-white/40 mt-1 tracking-widest uppercase">AI-Powered Rash Screening</p>
        </div>

        <div className="glass-strong rounded-2xl p-8">
          <div className="flex gap-1 mb-6 bg-white/5 rounded-xl p-1">
            {(["login", "register"] as Tab[]).map((t) => (
              <button
                key={t}
                onClick={() => { setTab(t); setError(null); setSuccess(""); }}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-all duration-200 ${
                  tab === t ? "bg-cyan-500 text-black" : "text-white/50 hover:text-white"
                }`}
              >
                {t === "login" ? "Sign In" : "Register"}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.form
              key={tab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              {tab === "register" && (
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50 transition-all"
                  />
                </div>
              )}

              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                <input
                  type="email"
                  placeholder="Email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50 transition-all"
                />
              </div>

              {tab !== "forgot" && (
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-cyan-400/50" />
                  <input
                    type={showPass ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                    autoComplete={tab === "register" ? "new-password" : "current-password"}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-10 py-3 text-sm text-white placeholder-white/30 focus:outline-none focus:border-cyan-500/50 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              )}

              {tab === "login" && (
                <div className="text-right">
                  <button
                    type="button"
                    onClick={() => setTab("forgot")}
                    className="text-xs text-cyan-400/60 hover:text-cyan-400 transition-colors"
                  >
                    Forgot password?
                  </button>
                </div>
              )}

              <AnimatePresence>
                {error && (
                  <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                    <ErrorBox {...error} />
                  </motion.div>
                )}
                {success && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-xs text-cyan-400 bg-cyan-400/10 border border-cyan-400/20 rounded-xl px-4 py-3"
                  >
                    {success}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-semibold text-sm hover:opacity-90 transition-all glow-cyan disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading
                  ? "Please wait..."
                  : tab === "login"
                  ? "Sign In"
                  : tab === "register"
                  ? "Create Account"
                  : "Send Reset Email"}
              </button>

              {tab === "forgot" && (
                <button
                  type="button"
                  onClick={() => setTab("login")}
                  className="w-full text-sm text-white/40 hover:text-white/70 transition-colors"
                >
                  ← Back to Sign In
                </button>
              )}
            </motion.form>
          </AnimatePresence>

          {tab !== "forgot" && (
            <>
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-transparent px-3 text-xs text-white/30">or continue with</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  onClick={handleGoogle}
                  disabled={googleLoading}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-all disabled:opacity-50"
                >
                  <Chrome className="w-4 h-4" />
                  {googleLoading ? "..." : "Google"}
                </button>
                <button
                  onClick={handleGuest}
                  disabled={guestLoading}
                  className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 border border-white/10 text-sm text-white/70 hover:bg-white/10 hover:text-white transition-all disabled:opacity-50"
                >
                  {guestLoading ? "Entering..." : "Guest Mode"}
                </button>
              </div>

              <div className="mt-4 p-3 bg-white/3 border border-white/8 rounded-xl">
                <p className="text-xs text-white/30 leading-relaxed text-center">
                  <span className="text-yellow-400/70">⚙️ First time?</span> Make sure Firebase Auth is enabled in your{" "}
                  <a
                    href="https://console.firebase.google.com"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-cyan-400/70 hover:text-cyan-400 underline underline-offset-2 transition-colors"
                  >
                    Firebase Console
                  </a>
                </p>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-xs text-white/20 mt-6 px-4">
          AI-assisted screening only. Consult a healthcare professional for medical advice.
        </p>
      </motion.div>
    </div>
  );
}
