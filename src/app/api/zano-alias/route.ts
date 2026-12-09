import { NextRequest, NextResponse } from "next/server";

const ZANO_RPC_URL = "https://node.zano.org/json_rpc";

async function callZanoRpc(method: string, params: unknown) {
  const res = await fetch(ZANO_RPC_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: "0",
      method,
      params,
    }),
    cache: "no-store",
  });
  if (!res.ok) {
    throw new Error(`RPC HTTP ${res.status}`);
  }
  return res.json();
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim() || "";
  if (!q) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  try {
    // If it looks like a Zano address (starts with Zx and is long)
    if (q.startsWith("Zx") && q.length > 40) {
      const rpcRes = await callZanoRpc("get_alias_by_address", q);
      const list = rpcRes?.result?.alias_info_list;
      if (Array.isArray(list) && list.length > 0 && list[0]?.alias) {
        return NextResponse.json({
          address: q,
          alias: String(list[0].alias),
        });
      }
      return NextResponse.json({ address: q, alias: null });
    }

    // Otherwise treat as alias (strip leading @ if present)
    const cleanAlias = q.replace(/^@/, "").toLowerCase();
    if (!cleanAlias) {
      return NextResponse.json({ address: null, alias: null });
    }

    const rpcRes = await callZanoRpc("get_alias_details", { alias: cleanAlias });
    const resolvedAddress = rpcRes?.result?.alias_details?.address;
    if (resolvedAddress && typeof resolvedAddress === "string") {
      return NextResponse.json({
        address: resolvedAddress,
        alias: cleanAlias,
      });
    }

    return NextResponse.json({ address: null, alias: null });
  } catch {
    return NextResponse.json(
      { address: null, alias: null, error: "Could not reach Zano RPC" },
      { status: 502 }
    );
  }
}
