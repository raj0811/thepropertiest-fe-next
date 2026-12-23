import type { Metadata } from "next";
import Shell from "@/components/agent/Shell";
import ResetForm from "./ResetForm";

export const metadata: Metadata = { title: "Reset password", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Shell>
      <h1>Reset password</h1>
      <p className="muted">Enter your agent email and the password you want.</p>
      <ResetForm />
    </Shell>
  );
}
