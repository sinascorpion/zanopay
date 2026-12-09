"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { QRCodeSVG } from "qrcode.react";
import { ArrowLeft, Check, Copy, ExternalLink, ShieldCheck, Wallet } from "lucide-react";
import { ZanoPayLogo } from "@/components/ZanoPayLogo";
import { buildZanoUri, sendZanoTransfer } from "@/lib/zano";

function CheckoutContent() {
  const searchParams = useSearchParams();
  const to = searchParams.get("to") || "";
  const amount = searchParams.get("amount") || "0";
  const asset = searchParams.get("asset") || "ZANO";
  const memo = searchParams.get("memo") || "";
  const merchant = searchParams.get("merchant") || "Zano Merchant";

  const [copied, setCopied] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [txHash, setTxHash] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const zanoUri = useMemo(
    () => buildZanoUri({ address: to, amount, memo }),
    [to, amount, memo]
  );

  function copyAddress() {
    if (!to) return;
    navigator.clipboard.writeText(to);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  }

  async function handleCompanionPay() {
    if (!to) {
      setStatusMsg("No recipient address provided.");
      return;
    }
    setPaying(true);
    setStatusMsg(null);
    setTxHash(null);

    const res = await sendZanoTransfer({
      to,
      amount,
      assetTicker: asset,
      memo,
    });

    setPaying(false);
    if (res.txHash) {
      setTxHash(res.txHash);
      setStatusMsg("Payment confirmed and broadcast to the Zano network!");
    } else {
      setStatusMsg(res.error || "Could not complete transfer via Zano Companion.");
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10">
      <div className="mb-6 flex w-full max-w-md items-center justify-between">
        <ZanoPayLogo />
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Create Invoice
        </Link>
      </div>

      <div className="w-full max-w-md rounded-2xl border border-indigo-500/30 bg-[#0D1322]/95 p-6 shadow-2xl">
        <div className="mb-5 flex items-center justify-between border-b border-white/10 pb-4">
          <div>
            <p className="text-xs text-slate-400">Pay to</p>
            <h1 className="text-lg font-semibold text-white">{merchant}</h1>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" /> Private
          </span>
        </div>

        <div className="text-center">
          <p className="text-4xl font-bold text-white">
            {amount}{" "}
            <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
              {asset}
            </span>
          </p>
          {memo && <p className="mt-1.5 text-xs text-slate-400">Memo: {memo}</p>}

          <div className="my-6 inline-flex rounded-2xl bg-white p-3.5 shadow-lg">
            <QRCodeSVG value={zanoUri || "https://zano.org"} size={188} />
          </div>
        </div>

        <div className="mb-4 rounded-xl border border-white/10 bg-[#070B14] p-3">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[11px] text-slate-400">Recipient Address</span>
            <button
              onClick={copyAddress}
              className="inline-flex items-center gap-1 text-[11px] text-sky-400 hover:text-sky-300 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3 w-3" /> Copied
                </>
              ) : (
                <>
                  <Copy className="h-3 w-3" /> Copy
                </>
              )}
            </button>
          </div>
          <p className="break-all font-mono text-xs text-slate-200">{to || "No address provided"}</p>
        </div>

        <div className="space-y-2.5">
          <button
            onClick={handleCompanionPay}
            disabled={paying}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95 disabled:opacity-60 cursor-pointer"
          >
            <Wallet className="h-4 w-4" />
            {paying ? "Confirming in Zano Companion..." : "Pay with Zano Companion"}
          </button>

          {zanoUri && (
            <a
              href={zanoUri}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/10"
            >
              Open in Desktop / Mobile Wallet <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
        </div>

        {statusMsg && (
          <div
            className={`mt-4 rounded-xl border p-3 text-xs ${
              txHash
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                : "border-sky-500/30 bg-sky-500/10 text-sky-200"
            }`}
          >
            <p>{statusMsg}</p>
            {txHash && (
              <p className="mt-1 break-all font-mono text-[11px] text-emerald-300">
                TX: {txHash}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default function PayPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-sm text-slate-400">
          Loading checkout...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
