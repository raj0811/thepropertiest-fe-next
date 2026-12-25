// Uploads one listing photo.
import { forward } from "@/lib/agent";

export async function POST(request: Request) {
  return forward(request, "POST", "/properties/property-image");
}
