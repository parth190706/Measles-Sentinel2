import {
  collection,
  addDoc,
  getDocs,
  query,
  where,
  orderBy,
  Timestamp,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "./firebase";

export interface ScanReport {
  id?: string;
  userId: string;
  userEmail: string;
  imageUrl: string;
  predictions: { className: string; probability: number }[];
  topPrediction: { className: string; probability: number };
  riskLevel: "low" | "moderate" | "high";
  canClassify: boolean;
  message: string;
  symptomScore: number;
  symptoms: Record<string, string | number | boolean>;
  createdAt: Timestamp;
}

export async function saveReport(
  report: Omit<ScanReport, "id" | "createdAt">
): Promise<string> {
  const docRef = await addDoc(collection(db, "reports"), {
    ...report,
    createdAt: Timestamp.now(),
  });
  return docRef.id;
}

export async function getUserReports(userId: string): Promise<ScanReport[]> {
  const q = query(
    collection(db, "reports"),
    where("userId", "==", userId),
    orderBy("createdAt", "desc")
  );
  const snapshot = await getDocs(q);
  return snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as ScanReport));
}

export async function getReport(reportId: string): Promise<ScanReport | null> {
  const docRef = doc(db, "reports", reportId);
  const snap = await getDoc(docRef);
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() } as ScanReport;
}
