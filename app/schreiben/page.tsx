import type { Metadata } from "next";
import { SchreibenTrainer } from "@/components/SchreibenTrainer";

export const metadata: Metadata = { title: "Schreiben trainer" };

export default function SchreibenPage() {
  return <SchreibenTrainer />;
}
