import type { Metadata } from "next";
import Shell from "@/components/agent/Shell";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Agent login", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <Shell>
      <h1>Agent login</h1>
      <p className="muted">Sign in to see your listings.</p>
      <LoginForm />
    </Shell>
  );
}
