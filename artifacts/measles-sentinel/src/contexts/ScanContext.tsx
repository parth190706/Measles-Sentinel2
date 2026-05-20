import React, { createContext, useContext, useState } from "react";
import type { AIResult } from "@/lib/aiService";

export interface SymptomData {
  fever: number;
  cough: boolean;
  fatigue: boolean;
  eyeRedness: boolean;
  rashDuration: string;
  rashSpread: string;
  vaccinated: string;
  bodyRegion: string[];
}

export interface ScanSession {
  symptoms: Partial<SymptomData>;
  symptomScore: number;
  imageFile: File | null;
  imagePreview: string | null;
  imageUrl: string | null;
  aiResult: AIResult | null;
  reportId: string | null;
}

const defaultSession: ScanSession = {
  symptoms: {},
  symptomScore: 0,
  imageFile: null,
  imagePreview: null,
  imageUrl: null,
  aiResult: null,
  reportId: null,
};

interface ScanContextType {
  session: ScanSession;
  updateSymptoms: (data: Partial<SymptomData>, score: number) => void;
  setImage: (file: File, preview: string) => void;
  setImageUrl: (url: string) => void;
  setAIResult: (result: AIResult) => void;
  setReportId: (id: string) => void;
  resetSession: () => void;
}

const ScanContext = createContext<ScanContextType | null>(null);

export function ScanProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<ScanSession>(defaultSession);

  const updateSymptoms = (data: Partial<SymptomData>, score: number) =>
    setSession((s) => ({ ...s, symptoms: { ...s.symptoms, ...data }, symptomScore: score }));

  const setImage = (file: File, preview: string) =>
    setSession((s) => ({ ...s, imageFile: file, imagePreview: preview }));

  const setImageUrl = (url: string) =>
    setSession((s) => ({ ...s, imageUrl: url }));

  const setAIResult = (result: AIResult) =>
    setSession((s) => ({ ...s, aiResult: result }));

  const setReportId = (id: string) =>
    setSession((s) => ({ ...s, reportId: id }));

  const resetSession = () => setSession(defaultSession);

  return (
    <ScanContext.Provider value={{ session, updateSymptoms, setImage, setImageUrl, setAIResult, setReportId, resetSession }}>
      {children}
    </ScanContext.Provider>
  );
}

export function useScan() {
  const ctx = useContext(ScanContext);
  if (!ctx) throw new Error("useScan must be used within ScanProvider");
  return ctx;
}
