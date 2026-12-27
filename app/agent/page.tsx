import type { Metadata } from "next";
import { redirect } from "next/navigation";
import Shell from "@/components/agent/Shell";
import { agentFetch, agentToken } from "@/lib/agent";
import { formatArea, formatPrice, statusLabel, typeLabel, type Property } from "@/lib/properties";
import SignOut from "./SignOut";

export const metadata: Metadata = { title: "My listings", robots: { index: false, follow: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const token = await agentToken();
  if (!token) redirect("/agent/login");

  const page = Math.max(parseInt((await searchParams).page ?? "", 10) || 1, 1);
  const [me, mine] = await Promise.all([
    agentFetch(token, "/agent"),
    agentFetch(token, `/properties/agent-properties?page=${page}&limit=20`),
  ]);
  if (me.status === 401) redirect("/agent/login");
  if (!me.ok || !mine.ok) throw new Error("The agent service returned an error");

  const agent = await me.json();
  const { data, pagination } = (await mine.json()) as {
    data: Property[];
    pagination: { totalProperties: number; hasNextPage: boolean; hasPreviousPage: boolean };
  };
  const total = pagination.totalProperties;

  return (
    <Shell action={<SignOut />}>
      <h1>Hello, {agent.name}</h1>
      <p className="muted">
        {total} {total === 1 ? "listing" : "listings"}
      </p>
      <div className="actions">
        <a className="button" href="/agent/new">
          + Add property
        </a>
      </div>
      <ul>
        {data.map((p) => (
          <li key={p._id}>
            <div>
              <h2>{p.name}</h2>
              <p className="muted">
                {statusLabel[p.status ?? "AVAILABLE"]} · {typeLabel[p.listingType]} · {p.configuration} · {formatArea(p)}
              </p>
            </div>
            <div className="actions">
              <strong>{formatPrice(p)}</strong>
              <a href={`/properties/${p._id}`}>View</a>
              <a className="button" href={`/agent/edit/${p._id}`}>
                Edit
              </a>
            </div>
          </li>
        ))}
      </ul>
      <div className="actions">
        {pagination.hasPreviousPage && <a href={`/agent?page=${page - 1}`}>← Newer</a>}
        {pagination.hasNextPage && <a href={`/agent?page=${page + 1}`}>Older →</a>}
      </div>
    </Shell>
  );
}
