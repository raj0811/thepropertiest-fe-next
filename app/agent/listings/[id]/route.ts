// Saves changes to one listing. The backend checks that the agent owns it.
import { NextResponse } from "next/server";
import { forward } from "@/lib/agent";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) return NextResponse.json({ error: "No such listing." }, { status: 404 });
  return forward(request, "PATCH", `/properties/edit/${id}`);
}
