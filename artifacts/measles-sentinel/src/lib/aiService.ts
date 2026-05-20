import * as tmImage from "@teachablemachine/image";

export interface Prediction {
  className: string;
  probability: number;
}

export interface AIResult {
  predictions: Prediction[];
  topPrediction: Prediction;
  riskLevel: "low" | "moderate" | "high";
  canClassify: boolean;
  message: string;
}

let model: tmImage.CustomMobileNet | null = null;
let isLoading = false;

const MODEL_URL = "/model/";

export async function loadModel(): Promise<void> {
  if (model || isLoading) return;
  isLoading = true;
  try {
    const modelURL = MODEL_URL + "model.json";
    const metadataURL = MODEL_URL + "metadata.json";
    model = await tmImage.load(modelURL, metadataURL);
  } catch (err) {
    console.error("Failed to load AI model:", err);
    throw new Error(
      "AI model could not be loaded. Please ensure model files are placed in public/model/"
    );
  } finally {
    isLoading = false;
  }
}

export async function predictImage(imageElement: HTMLImageElement | HTMLCanvasElement): Promise<AIResult> {
  if (!model) {
    await loadModel();
  }

  if (!model) {
    throw new Error("Model not available");
  }

  const predictions = await model.predict(imageElement);

  const sorted = [...predictions].sort((a, b) => b.probability - a.probability);
  const top = sorted[0];

  const canClassify = top.probability >= 0.5;

  let riskLevel: "low" | "moderate" | "high" = "low";
  if (!canClassify) {
    riskLevel = "low";
  } else if (top.className === "normal") {
    riskLevel = top.probability > 0.7 ? "low" : "moderate";
  } else if (top.className === "measles") {
    riskLevel = top.probability > 0.7 ? "high" : "moderate";
  } else if (top.className === "monkeypox") {
    riskLevel = top.probability > 0.6 ? "high" : "moderate";
  }

  let message = "";
  if (!canClassify) {
    message =
      "Unable to confidently classify this image. Please consult a healthcare professional.";
  } else if (top.className === "normal") {
    message =
      "The image does not show strong indicators of measles or monkeypox. Continue monitoring symptoms.";
  } else {
    message = `AI analysis suggests possible ${top.className} indicators. Seek medical evaluation immediately.`;
  }

  return {
    predictions: sorted,
    topPrediction: top,
    riskLevel,
    canClassify,
    message,
  };
}

export function getConditionLabel(className: string): string {
  const labels: Record<string, string> = {
    measles: "Measles",
    monkeypox: "Monkeypox",
    normal: "Normal / Other",
  };
  return labels[className] ?? className;
}

export function getRiskColor(level: "low" | "moderate" | "high"): string {
  return {
    low: "#22d3ee",
    moderate: "#f59e0b",
    high: "#ef4444",
  }[level];
}
