import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import Shell from "@/components/agent/Shell";
import { agentFetch, agentToken } from "@/lib/agent";
import SignOut from "../../SignOut";
import EditForm from "./EditForm";

export const metadata: Metadata = { title: "Edit listing", robots: { index: false, follow: false } };

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const token = await agentToken();
  if (!token) redirect("/agent/login");
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();

  const [me, one] = await Promise.all([agentFetch(token, "/agent"), agentFetch(token, `/properties/get/${id}`)]);
  if (me.status === 401) redirect("/agent/login");
  if (one.status === 400 || one.status === 404) notFound();
  if (!me.ok || !one.ok) throw new Error("The agent service returned an error");

  const agent = await me.json();
  const { data } = await one.json();
  // Another agent's listing is treated as missing.
  if (data.agentId?._id !== agent._id) notFound();

  return (
    <Shell action={<SignOut />}>
      <p>
        <a href="/agent">← My listings</a>
      </p>
      <h1>Edit listing</h1>
      <EditForm property={data} />
    </Shell>
  );
}
