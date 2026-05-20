import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Camera, X, CheckCircle, AlertCircle, Scan, Image } from "lucide-react";
import { useNavigate } from "@/lib/router";
import { useScan } from "@/contexts/ScanContext";
import Layout from "@/components/Layout";

const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
const MAX_SIZE = 10 * 1024 * 1024;

export default function ImageUpload() {
  const navigate = useNavigate();
  const { setImage } = useScan();
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [fileName, setFileName] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback((file: File) => {
    setError("");
    if (!ACCEPTED.includes(file.type)) {
      setError("Please upload a JPG, PNG, or WebP image.");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("File too large. Max size is 10MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);
      setFileName(file.name);
      setImage(file, result);
    };
    reader.readAsDataURL(file);
  }, [setImage]);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const clearImage = () => {
    setPreview(null);
    setFileName("");
    setError("");
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleAnalyze = () => {
    if (!preview) return;
    navigate("/scanning");
  };

  return (
    <Layout>
      <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-white">Upload Rash Image</h2>
          <p className="text-sm text-white/40 mt-1">Upload a clear photo of the affected skin area for AI analysis</p>
        </div>

        <div className="glass rounded-2xl p-4 border-l-2 border-yellow-400/40">
          <p className="text-xs text-yellow-300/80">
            📸 <strong>Photo tips:</strong> Good lighting, in-focus, 15–30cm distance. Avoid blurry or too-dark images.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {!preview ? (
            <motion.div key="upload" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={onDrop}
                onClick={() => fileRef.current?.click()}
                className={`relative rounded-2xl border-2 border-dashed p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 ${
                  dragOver
                    ? "border-cyan-400 bg-cyan-500/10 glow-cyan"
                    : "border-white/15 hover:border-cyan-500/40 hover:bg-white/3"
                }`}
              >
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center">
                    <Image className="w-10 h-10 text-cyan-400/60" strokeWidth={1} />
                  </div>
                  {dragOver && (
                    <>
                      <div className="absolute inset-0 rounded-2xl border-2 border-cyan-400 scan-ring" />
                      <div className="absolute inset-0 rounded-2xl border-2 border-cyan-400 scan-ring" style={{ animationDelay: "0.5s" }} />
                    </>
                  )}
                </div>
                <p className="text-sm font-medium text-white/70 text-center">
                  {dragOver ? "Drop your image here" : "Drag & drop or click to upload"}
                </p>
                <p className="text-xs text-white/30 mt-2">JPG, PNG, WebP · Max 10MB</p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <button
                  onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl glass border border-white/10 hover:border-cyan-500/30 text-sm text-white/70 hover:text-white transition-all"
                >
                  <Upload className="w-4 h-4 text-cyan-400" />
                  Browse Files
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); cameraRef.current?.click(); }}
                  className="flex items-center justify-center gap-2 py-3 rounded-xl glass border border-white/10 hover:border-cyan-500/30 text-sm text-white/70 hover:text-white transition-all"
                >
                  <Camera className="w-4 h-4 text-cyan-400" />
                  Take Photo
                </button>
              </div>

              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
              <input ref={cameraRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={onFileChange} />

              {error && (
                <div className="mt-4 flex items-center gap-2 text-sm text-red-400 bg-red-400/10 border border-red-400/20 rounded-xl px-4 py-3">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  {error}
                </div>
              )}
            </motion.div>
          ) : (
            <motion.div key="preview" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} className="space-y-4">
              <div className="relative rounded-2xl overflow-hidden glass border border-cyan-500/20">
                <img src={preview} alt="Rash preview" className="w-full max-h-80 object-contain bg-black/20" />
                <button
                  onClick={clearImage}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 flex items-center justify-center hover:bg-red-500/80 transition-colors"
                >
                  <X className="w-4 h-4 text-white" />
                </button>
                <div className="absolute bottom-3 left-3 flex items-center gap-2 bg-black/60 rounded-lg px-2 py-1">
                  <CheckCircle className="w-3 h-3 text-cyan-400" />
                  <span className="text-xs text-white/70 truncate max-w-[200px]">{fileName}</span>
                </div>
              </div>

              <button
                onClick={handleAnalyze}
                className="w-full py-4 rounded-xl bg-gradient-to-r from-cyan-500 to-cyan-400 text-black font-bold text-base hover:opacity-90 transition-all glow-cyan flex items-center justify-center gap-3"
              >
                <Scan className="w-5 h-5" />
                Analyze with AI
              </button>
              <button onClick={clearImage} className="w-full text-sm text-white/40 hover:text-white/60 transition-colors py-2">
                Upload a different image
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <p className="text-center text-xs text-white/20">
          AI-assisted screening only. Consult a healthcare professional for medical advice.
        </p>
      </div>
    </Layout>
  );
}
