import { ZanoWallet, ZanoWebError } from "zano_web3/web";

export interface ZanoAsset {
  ticker: string;
  name: string;
  assetId: string;
  decimals: number;
  badge: string;
}

export const ZANO_ASSETS: ZanoAsset[] = [
  {
    ticker: "ZANO",
    name: "Zano Native Coin",
    assetId: "d6329b5b1f7c0805b5c345f4957554002a2f557845f64d7645dae0e051a6498a",
    decimals: 12,
    badge: "Native L1",
  },
  {
    ticker: "fUSD",
    name: "Freedom Dollar (Confidential Stablecoin)",
    assetId: "86143388bd056a8f0bab669f78f14873fac8e2dd8d57898cdb725a2d5e2e4f8f",
    decimals: 4,
    badge: "Confidential Asset",
  },
];

export interface ConnectedWallet {
  address: string;
  alias?: string;
  balance?: string;
}

export function buildZanoUri(params: {
  address: string;
  amount?: string;
  memo?: string;
}): string {
  const cleanAddress = params.address.trim();
  if (!cleanAddress) return "";
  const query = new URLSearchParams();
  if (params.amount && Number(params.amount) > 0) {
    query.set("amount", params.amount.trim());
  }
  if (params.memo && params.memo.trim()) {
    query.set("comment", params.memo.trim());
  }
  const qs = query.toString();
  return qs ? `zano:${cleanAddress}?${qs}` : `zano:${cleanAddress}`;
}

export async function connectZanoCompanion(): Promise<{
  wallet?: ConnectedWallet;
  error?: string;
  notInstalled?: boolean;
}> {
  try {
    const zanoWallet = new ZanoWallet();
    const res = await zanoWallet.getWallet();
    const anyRes = res as unknown as Record<string, unknown> | null | undefined;
    const data =
      (anyRes?.data as Record<string, unknown> | undefined) ||
      (anyRes?.result as Record<string, unknown> | undefined) ||
      anyRes;

    if (data && typeof data.address === "string" && data.address.length > 0) {
      return {
        wallet: {
          address: data.address,
          alias: data.alias ? String(data.alias) : undefined,
          balance: data.balance !== undefined ? String(data.balance) : undefined,
        },
      };
    }

    return { error: "Connection rejected or no wallet data returned." };
  } catch (err) {
    if (err instanceof ZanoWebError && err.code === "ZANO_WALLET_NOT_AVAILABLE") {
      return {
        notInstalled: true,
        error: "Zano Companion browser extension is not installed.",
      };
    }
    return {
      error: err instanceof Error ? err.message : "Failed to connect to Zano Companion.",
    };
  }
}

export async function sendZanoTransfer(params: {
  to: string;
  amount: string;
  assetTicker: string;
  memo?: string;
}): Promise<{
  txHash?: string;
  error?: string;
}> {
  try {
    const zanoWallet = new ZanoWallet();
    await zanoWallet.getWallet();

    const asset = ZANO_ASSETS.find((a) => a.ticker === params.assetTicker) || ZANO_ASSETS[0];
    const walletAny = zanoWallet as unknown as {
      transfer?: (args: {
        destination: string;
        amount: string;
        assetId?: string;
        comment?: string;
      }) => Promise<Record<string, unknown>>;
    };

    if (typeof walletAny.transfer !== "function") {
      return {
        error: "Direct transfer is not supported by this Zano Companion version. Please scan the QR code.",
      };
    }

    const txRes = await walletAny.transfer({
      destination: params.to,
      amount: params.amount,
      assetId: asset.assetId,
      comment: params.memo || undefined,
    });

    const data =
      (txRes?.data as Record<string, unknown> | undefined) ||
      (txRes?.result as Record<string, unknown> | undefined) ||
      txRes;

    const txHash =
      (data?.tx_hash as string | undefined) ||
      (data?.txHash as string | undefined) ||
      (data?.id as string | undefined);

    if (txHash) {
      return { txHash: String(txHash) };
    }

    return {
      error: "Transfer was cancelled or did not return a transaction hash.",
    };
  } catch (err) {
    if (err instanceof ZanoWebError && err.code === "ZANO_WALLET_NOT_AVAILABLE") {
      return { error: "Zano Companion browser extension is not installed." };
    }
    return {
      error: err instanceof Error ? err.message : "Transfer failed or was rejected.",
    };
  }
}
