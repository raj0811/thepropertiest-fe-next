// Creates a listing for the signed-in agent.
import { forward } from "@/lib/agent";

export async function POST(request: Request) {
  return forward(request, "POST", "/properties/create");
}
