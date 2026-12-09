"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { QRCodeSVG } from "qrcode.react";
import {
  Check,
  Code2,
  Copy,
  ExternalLink,
  Lock,
  QrCode,
  ShieldCheck,
  Sparkles,
  Wallet,
  Zap,
} from "lucide-react";
import { ZanoPayLogo } from "@/components/ZanoPayLogo";
import {
  buildZanoUri,
  connectZanoCompanion,
  ConnectedWallet,
  ZANO_ASSETS,
} from "@/lib/zano";

export default function HomePage() {
  const [wallet, setWallet] = useState<ConnectedWallet | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [notInstalled, setNotInstalled] = useState(false);
  const [connecting, setConnecting] = useState(false);

  const [merchantName, setMerchantName] = useState("Zano Merch Store");
  const [addressInput, setAddressInput] = useState("");
  const [resolvedAddress, setResolvedAddress] = useState("");
  const [resolvedAlias, setResolvedAlias] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);

  const [amount, setAmount] = useState("25");
  const [assetTicker, setAssetTicker] = useState("ZANO");
  const [memo, setMemo] = useState("Order #1042");

  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const effectiveAddress = resolvedAddress || addressInput;

  useEffect(() => {
    const q = addressInput.trim();
    if (!q) {
      setResolvedAddress("");
      setResolvedAlias(null);
      return;
    }

    const timer = setTimeout(async () => {
      setResolving(true);
      try {
        const res = await fetch(`/api/zano-alias?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.address && !q.startsWith("Zx")) {
            setResolvedAddress(data.address);
          } else {
            setResolvedAddress("");
          }
          setResolvedAlias(data.alias || null);
        }
      } catch {
        // Ignore network errors during typing
      } finally {
        setResolving(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [addressInput]);

  const selectedAsset = useMemo(
    () => ZANO_ASSETS.find((a) => a.ticker === assetTicker) || ZANO_ASSETS[0],
    [assetTicker]
  );

  const zanoUri = useMemo(
    () => buildZanoUri({ address: effectiveAddress, amount, memo }),
    [effectiveAddress, amount, memo]
  );

  const checkoutPath = useMemo(() => {
    const params = new URLSearchParams();
    if (effectiveAddress) params.set("to", effectiveAddress);
    if (amount) params.set("amount", amount);
    if (assetTicker) params.set("asset", assetTicker);
    if (memo) params.set("memo", memo);
    if (merchantName) params.set("merchant", merchantName);
    return `/pay?${params.toString()}`;
  }, [effectiveAddress, amount, assetTicker, memo, merchantName]);

  const origin =
    typeof window !== "undefined" ? window.location.origin : "https://zanopay.vercel.app";
  const fullCheckoutUrl = `${origin}${checkoutPath}`;

  const embedSnippet = `<a href="${fullCheckoutUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-flex;align-items:center;gap:8px;padding:12px 20px;border-radius:12px;background:linear-gradient(135deg,#38bdf8,#6366f1);color:#fff;font-family:system-ui,sans-serif;font-weight:600;text-decoration:none;">
  Pay ${amount || "0"} ${assetTicker} with ZanoPay
</a>`;

  async function handleConnect() {
    setConnecting(true);
    setWalletError(null);
    setNotInstalled(false);
    const result = await connectZanoCompanion();
    setConnecting(false);
    if (result.wallet) {
      setWallet(result.wallet);
      if (result.wallet.address) {
        setAddressInput(result.wallet.address);
      }
      if (result.wallet.alias) {
        setResolvedAlias(result.wallet.alias);
      }
    } else {
      setWalletError(result.error || "Could not connect");
      setNotInstalled(Boolean(result.notInstalled));
    }
  }

  function copyText(key: string, text: string) {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  }

  return (
    <div className="min-h-screen flex flex-col">
      {/* Navbar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070B14]/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <ZanoPayLogo />
          <div className="flex items-center gap-2.5">
            <a
              href="https://github.com/sinascorpion/zanopay"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="ZanoPay GitHub"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
              </svg>
            </a>
            <a
              href="https://x.com/sina_133"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="X (Twitter)"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <button
              onClick={handleConnect}
              disabled={connecting}
              className="inline-flex items-center gap-2 rounded-xl border border-indigo-500/40 bg-indigo-500/15 px-4 py-2 text-sm font-medium text-indigo-200 transition hover:bg-indigo-500/25 disabled:opacity-60 cursor-pointer"
            >
              <Wallet className="h-4 w-4 text-sky-400" />
              {connecting
                ? "Connecting..."
                : wallet
                ? wallet.alias || `${wallet.address.slice(0, 6)}...${wallet.address.slice(-4)}`
                : "Connect Zano Companion"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        {/* Hero */}
        <section className="mb-10 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3.5 py-1 text-xs font-medium text-sky-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Privacy-First Merchant Checkout for Zano &amp; Confidential Assets
          </div>
          <h1 className="mx-auto max-w-3xl text-3xl font-bold tracking-tight text-white sm:text-5xl">
            Accept{" "}
            <span className="bg-gradient-to-r from-sky-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              ZANO &amp; fUSD
            </span>{" "}
            in seconds.
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm text-slate-400 sm:text-base">
            Generate untraceable payment links, QR codes, and embeddable checkout buttons for your
            store, powered by <span className="text-slate-200 font-medium">zano_web3</span> and{" "}
            <span className="text-slate-200 font-medium">Zano Companion</span>.
          </p>

          {walletError && (
            <div className="mx-auto mt-4 max-w-xl rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
              {walletError}{" "}
              {notInstalled && (
                <a
                  href="https://zano.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-semibold text-sky-300 ml-1"
                >
                  Get Zano Companion
                </a>
              )}
            </div>
          )}
        </section>

        {/* Main Builder Grid */}
        <section className="grid gap-6 lg:grid-cols-12">
          {/* Left: Invoice Form */}
          <div className="lg:col-span-7 rounded-2xl border border-white/10 bg-[#0D1322]/90 p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-sky-400" />
                Create Merchant Invoice
              </h2>
              <span className="rounded-lg bg-white/5 px-2.5 py-1 text-xs text-slate-400">
                Zero-Knowledge
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Merchant / Store Name
                </label>
                <input
                  type="text"
                  value={merchantName}
                  onChange={(e) => setMerchantName(e.target.value)}
                  placeholder="e.g. Acme Privacy Store"
                  className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="block text-xs font-medium text-slate-300">
                    Receiving Zano Address or @Alias
                  </label>
                  {resolving && (
                    <span className="text-[11px] text-sky-400">Resolving...</span>
                  )}
                  {!resolving && resolvedAlias && (
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                      Alias: @{resolvedAlias}
                    </span>
                  )}
                </div>
                <input
                  type="text"
                  value={addressInput}
                  onChange={(e) => setAddressInput(e.target.value)}
                  placeholder="Connect Zano Companion, paste Zx... or @alias"
                  className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 font-mono text-xs text-slate-200 placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
                {resolvedAddress && (
                  <p className="mt-1 break-all font-mono text-[11px] text-sky-300">
                    Resolved: {resolvedAddress}
                  </p>
                )}
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Asset
                  </label>
                  <select
                    value={assetTicker}
                    onChange={(e) => setAssetTicker(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-indigo-500 focus:outline-none"
                  >
                    {ZANO_ASSETS.map((asset) => (
                      <option key={asset.ticker} value={asset.ticker}>
                        {asset.ticker} ({asset.badge})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-medium text-slate-300">
                    Amount ({assetTicker})
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="25.00"
                    className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Order Memo / Reference (Optional)
                </label>
                <input
                  type="text"
                  value={memo}
                  onChange={(e) => setMemo(e.target.value)}
                  placeholder="Order #1042"
                  className="w-full rounded-xl border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none"
                />
              </div>

              {/* Embeddable HTML Snippet */}
              <div className="pt-2">
                <div className="mb-1.5 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <Code2 className="h-3.5 w-3.5 text-indigo-400" />
                    Embeddable Store Button (HTML)
                  </span>
                  <button
                    onClick={() => copyText("embed", embedSnippet)}
                    className="inline-flex items-center gap-1 text-xs text-sky-400 hover:text-sky-300 cursor-pointer"
                  >
                    {copiedKey === "embed" ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Copy HTML
                      </>
                    )}
                  </button>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#070B14] p-3 font-mono text-[11px] text-slate-300">
                  {embedSnippet}
                </pre>
              </div>
            </div>
          </div>

          {/* Right: Live Checkout Preview */}
          <div className="lg:col-span-5 rounded-2xl border border-indigo-500/25 bg-[#0D1322]/90 p-6 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <span className="text-xs font-medium uppercase tracking-wider text-indigo-300">
                  Live Checkout Preview
                </span>
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                  {selectedAsset.badge}
                </span>
              </div>

              <div className="rounded-xl border border-white/10 bg-[#070B14] p-5 text-center">
                <p className="text-xs text-slate-400">{merchantName || "Merchant"}</p>
                <p className="mt-1 text-3xl font-bold text-white">
                  {amount || "0"}{" "}
                  <span className="bg-gradient-to-r from-sky-400 to-indigo-400 bg-clip-text text-transparent">
                    {assetTicker}
                  </span>
                </p>
                {memo && <p className="mt-1 text-xs text-slate-500">{memo}</p>}

                <div className="my-5 inline-flex rounded-2xl bg-white p-3 shadow-lg">
                  <QRCodeSVG value={zanoUri || "https://zano.org"} size={164} />
                </div>

                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-400">
                  <QrCode className="h-3.5 w-3.5 text-sky-400" />
                  Scan with Zano Mobile or Desktop Wallet
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2.5">
              <Link
                href={checkoutPath}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-sky-500 via-indigo-500 to-purple-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/25 transition hover:opacity-95"
              >
                Open Checkout Page <ExternalLink className="h-4 w-4" />
              </Link>

              <button
                onClick={() => copyText("link", fullCheckoutUrl)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/10 cursor-pointer"
              >
                {copiedKey === "link" ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" /> Payment Link Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy Shareable Payment Link
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Feature Highlights */}
        <section className="mt-12 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#0D1322]/60 p-5">
            <Lock className="mb-3 h-5 w-5 text-sky-400" />
            <h3 className="text-sm font-semibold text-white">Untraceable by Default</h3>
            <p className="mt-1 text-xs text-slate-400">
              Built on Zano&apos;s ring signatures &amp; stealth addresses so merchant revenue and
              customer balances stay private.
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0D1322]/60 p-5">
            <Zap className="mb-3 h-5 w-5 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Confidential Assets</h3>
            <p className="mt-1 text-xs text-slate-400">
              Seamlessly accept native ZANO or privacy-preserving stablecoins like Freedom Dollar
              (fUSD).
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-[#0D1322]/60 p-5">
            <Wallet className="mb-3 h-5 w-5 text-purple-400" />
            <h3 className="text-sm font-semibold text-white">Zano Companion Ready</h3>
            <p className="mt-1 text-xs text-slate-400">
              Direct browser extension integration via official{" "}
              <code className="text-slate-200">zano_web3</code> SDK.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-6 text-center text-xs text-slate-500">
        ZanoPay | Open-Source Ecosystem Contribution for{" "}
        <a
          href="https://zano.org"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-300 hover:text-white underline"
        >
          Zano.org
        </a>
      </footer>
    </div>
  );
}
