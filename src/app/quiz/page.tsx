import type { Metadata } from "next";
import { QuizFlow } from "./components/QuizFlow";

export const metadata: Metadata = { title: "পরীক্ষা | বিজয় দিবস অলিম্পিয়াড ২০২৬" };

export default function QuizPage() {
  return <QuizFlow />;
}
