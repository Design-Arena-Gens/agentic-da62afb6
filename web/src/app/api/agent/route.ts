import { NextRequest } from "next/server";
import { runDealAgent, AgentRequest } from "@/lib/agent";

export const runtime = "edge";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<AgentRequest>;

    const query = body.query ?? "";
    const focus = body.focus ?? "balanced";
    const filters = {
      category: body.filters?.category,
      maxPrice: body.filters?.maxPrice
        ? Number(body.filters.maxPrice)
        : undefined,
      conditions: body.filters?.conditions,
      maxDistance: body.filters?.maxDistance
        ? Number(body.filters.maxDistance)
        : undefined,
      minSellerRating: body.filters?.minSellerRating
        ? Number(body.filters.minSellerRating)
        : undefined,
    };

    const response = runDealAgent({
      query,
      focus,
      filters,
    });

    return new Response(JSON.stringify(response), {
      status: 200,
      headers: {
        "content-type": "application/json",
      },
    });
  } catch (error) {
    console.error("Agent route error", error);
    return new Response(
      JSON.stringify({ error: "Unable to process marketplace request." }),
      {
        status: 400,
        headers: {
          "content-type": "application/json",
        },
      }
    );
  }
}
