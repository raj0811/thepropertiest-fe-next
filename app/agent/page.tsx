import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Shell from "@/components/agent/Shell";
import { formatArea, formatPrice, typeLabel, type Property } from "@/lib/properties";
import { BACKEND } from "@/lib/server";
import SignOut from "./SignOut";

export const metadata: Metadata = { title: "My listings", robots: { index: false, follow: false } };

export default async function Page() {
  const token = (await cookies()).get("agent_token")?.value;
  if (!token) redirect("/agent/login");

  const get = (path: string) =>
    fetch(`${BACKEND}${path}`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
  const [me, mine] = await Promise.all([get("/agent"), get("/properties/agent-properties?page=1&limit=100")]);
  if (me.status === 401) redirect("/agent/login");
  if (!me.ok || !mine.ok) throw new Error("The agent service returned an error");

  const agent = await me.json();
  const { data } = (await mine.json()) as { data: Property[] };

  return (
    <Shell action={<SignOut />}>
      <h1>Hello, {agent.name}</h1>
      <p className="muted">
        {data.length} {data.length === 1 ? "listing" : "listings"}
      </p>
      <ul>
        {data.map((p) => (
          <li key={p._id}>
            <a href={`/properties/${p._id}`}>
              <h2>{p.name}</h2>
              <p className="muted">
                {typeLabel[p.listingType]} · {p.configuration} · {formatArea(p)}
              </p>
            </a>
            <strong>{formatPrice(p)}</strong>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
