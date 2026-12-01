import type { Metadata } from "next";
import { PlanView } from "@/components/coach/PlanView";

export const metadata: Metadata = { title: "My plan", robots: { index: false } };

export default function PlanPage() {
  return <PlanView />;
}
