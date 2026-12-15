import type { Metadata } from "next";
import { AdminPanel } from "./components/AdminPanel";

export const metadata: Metadata = {
  title: "Admin | Our Narayanganj",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminPanel />;
}
