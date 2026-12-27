import type { Metadata } from "next";
import Shell from "@/components/agent/Shell";
import RegisterForm from "./RegisterForm";

export const metadata: Metadata = {
  title: "Agent registration",
  description: "Register as an agent on The Propertist and list your Mumbai property.",
  alternates: { canonical: "/agent/register" },
};

export default function Page() {
  return (
    <Shell>
      <h1>Agent registration</h1>
      <p className="muted">
        Create an account to list your properties. Already registered? <a href="/agent/login"><u>Sign in</u></a>
      </p>
      <RegisterForm />
    </Shell>
  );
}
