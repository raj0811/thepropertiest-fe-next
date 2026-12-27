import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Shell from "@/components/agent/Shell";
import { agentFetch, agentToken } from "@/lib/agent";
import EditForm from "../edit/[id]/EditForm";
import SignOut from "../SignOut";

export const metadata: Metadata = { title: "Add property", robots: { index: false, follow: false } };

export default async function Page() {
  const token = await agentToken();
  if (!token) redirect("/agent/login");
  const me = await agentFetch(token, "/agent");
  if (me.status === 401) redirect("/agent/login");
  if (!me.ok) throw new Error("The agent service returned an error");

  return (
    <Shell action={<SignOut />}>
      <p>
        <a href="/agent">← My listings</a>
      </p>
      <h1>Add property</h1>
      <EditForm />
    </Shell>
  );
}
