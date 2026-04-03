"use client";

import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-[480px] overflow-auto rounded-lg border border-border/80 bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export default function OraclePage() {
  const [qType, setQType] = useState("overview");
  const [requestId, setRequestId] = useState("");
  const [nonce, setNonce] = useState("");
  const [provider, setProvider] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("");
  const [qLoading, setQLoading] = useState(false);
  const [qError, setQError] = useState<string | null>(null);
  const [qResult, setQResult] = useState<unknown>(null);

  const [txMsg, setTxMsg] = useState<
    | "update_moderator"
    | "register_oracle_request"
    | "update_oracle_request"
    | "submit_oracle_report"
    | "add_whitelist"
    | "remove_whitelist"
  >("register_oracle_request");
  const [mod, setMod] = useState("");
  const [newMod, setNewMod] = useState("");
  const [sym, setSym] = useState("BTC/USD");
  const [cat, setCat] = useState("2");
  const [cnt, setCnt] = useState("10");
  const [period, setPeriod] = useState("100");
  const [prov, setProv] = useState("");
  const [rawData, setRawData] = useState("{}");
  const [sigB64, setSigB64] = useState("");
  const [wlAddr, setWlAddr] = useState("");
  const [reportReqId, setReportReqId] = useState("");
  const [reportNonce, setReportNonce] = useState("0");
  const [updReqId, setUpdReqId] = useState("");
  const [updCnt, setUpdCnt] = useState("0");
  const [updPeriod, setUpdPeriod] = useState("0");
  const [updStatus, setUpdStatus] = useState("0");
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<unknown>(null);

  const runQuery = async () => {
    setQLoading(true);
    setQError(null);
    setQResult(null);
    try {
      const p = new URLSearchParams();
      p.set("type", qType);
      if (["request", "reports", "result", "results"].includes(qType) && requestId.trim()) {
        p.set("request_id", requestId.trim());
      }
      if (qType === "reports") {
        if (nonce.trim()) p.set("nonce", nonce.trim());
        if (provider.trim()) p.set("provider", provider.trim());
      }
      if (qType === "result") {
        p.set("nonce", nonce.trim() || "0");
      }
      if (qType === "requests") {
        if (category.trim()) p.set("category", category.trim());
        if (status.trim()) p.set("status", status.trim());
      }
      const res = await fetch(`/api/oracle/query?${p.toString()}`);
      const data = (await res.json()) as { ok?: boolean; result?: unknown; error?: string };
      if (!res.ok || !data.ok) {
        setQError(data.error ?? "query failed");
        return;
      }
      setQResult(data.result);
    } catch (e) {
      setQError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setQLoading(false);
    }
  };

  const onTx = async (event: FormEvent) => {
    event.preventDefault();
    setTxLoading(true);
    setTxError(null);
    setTxResult(null);
    try {
      let body: Record<string, unknown>;
      switch (txMsg) {
        case "update_moderator":
          body = { msgType: "update_moderator", moderatorAddress: mod, newModeratorAddress: newMod };
          break;
        case "register_oracle_request":
          body = {
            msgType: "register_oracle_request",
            moderatorAddress: mod,
            category: Number(cat),
            symbol: sym,
            count: cnt,
            period,
          };
          break;
        case "update_oracle_request":
          body = {
            msgType: "update_oracle_request",
            moderatorAddress: mod,
            requestId: updReqId,
            count: updCnt,
            period: updPeriod,
            status: Number(updStatus),
          };
          break;
        case "submit_oracle_report":
          body = {
            msgType: "submit_oracle_report",
            providerAddress: prov,
            requestId: reportReqId,
            rawData,
            nonce: reportNonce || "0",
            signatureBase64: sigB64,
          };
          break;
        case "add_whitelist":
          body = { msgType: "add_whitelist", moderatorAddress: mod, address: wlAddr };
          break;
        case "remove_whitelist":
          body = { msgType: "remove_whitelist", moderatorAddress: mod, address: wlAddr };
          break;
        default:
          body = {};
      }
      const res = await fetch("/api/oracle/tx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = (await res.json()) as { ok?: boolean; result?: unknown; error?: string };
      if (!res.ok || !data.ok) {
        setTxError(data.error ?? "tx failed");
        return;
      }
      setTxResult(data.result);
    } catch (e) {
      setTxError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setTxLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Oracle</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          <code className="rounded bg-muted px-1 font-mono text-xs">guru.oracle.v2</code> — 요청/리포트/결과 조회 및
          moderator·provider Tx.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Query</CardTitle>
          <CardDescription>GET /api/oracle/query</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid max-w-xl gap-3">
            <div className="space-y-2">
              <Label>type</Label>
              <Select value={qType} onValueChange={(v) => v && setQType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="overview">overview</SelectItem>
                  <SelectItem value="params">params</SelectItem>
                  <SelectItem value="moderator">moderator</SelectItem>
                  <SelectItem value="categories">categories</SelectItem>
                  <SelectItem value="whitelist">whitelist</SelectItem>
                  <SelectItem value="request">request</SelectItem>
                  <SelectItem value="requests">requests</SelectItem>
                  <SelectItem value="reports">reports</SelectItem>
                  <SelectItem value="result">result</SelectItem>
                  <SelectItem value="results">results</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {["request", "reports", "result", "results"].includes(qType) ? (
              <div className="space-y-2">
                <Label htmlFor="rid">request_id</Label>
                <Input id="rid" value={requestId} onChange={(e) => setRequestId(e.target.value)} />
              </div>
            ) : null}
            {qType === "reports" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="n">nonce (opt)</Label>
                  <Input id="n" value={nonce} onChange={(e) => setNonce(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pr">provider (opt)</Label>
                  <Input id="pr" value={provider} onChange={(e) => setProvider(e.target.value)} />
                </div>
              </>
            ) : null}
            {qType === "result" ? (
              <div className="space-y-2">
                <Label htmlFor="n2">nonce (0 = latest)</Label>
                <Input id="n2" value={nonce} onChange={(e) => setNonce(e.target.value)} placeholder="0" />
              </div>
            ) : null}
            {qType === "requests" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="qc">category (opt)</Label>
                  <Input id="qc" value={category} onChange={(e) => setCategory(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="qs">status (opt)</Label>
                  <Input id="qs" value={status} onChange={(e) => setStatus(e.target.value)} />
                </div>
              </>
            ) : null}
          </div>
          <Button type="button" onClick={() => void runQuery()} disabled={qLoading}>
            {qLoading ? "조회 중..." : "Query 실행"}
          </Button>
          {qError ? <p className="text-sm text-destructive">Error: {qError}</p> : null}
          {qResult !== null ? <JsonBlock value={qResult} /> : null}
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Tx</CardTitle>
          <CardDescription>POST /api/oracle/tx</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid max-w-xl gap-3" onSubmit={(e) => void onTx(e)}>
            <div className="space-y-2">
              <Label>msgType</Label>
              <Select value={txMsg} onValueChange={(v) => setTxMsg(v as typeof txMsg)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="update_moderator">update_moderator</SelectItem>
                  <SelectItem value="register_oracle_request">register_oracle_request</SelectItem>
                  <SelectItem value="update_oracle_request">update_oracle_request</SelectItem>
                  <SelectItem value="submit_oracle_report">submit_oracle_report</SelectItem>
                  <SelectItem value="add_whitelist">add_whitelist</SelectItem>
                  <SelectItem value="remove_whitelist">remove_whitelist</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(txMsg === "update_moderator" ||
              txMsg === "register_oracle_request" ||
              txMsg === "update_oracle_request" ||
              txMsg === "add_whitelist" ||
              txMsg === "remove_whitelist") && (
              <div className="space-y-2">
                <Label htmlFor="m">moderatorAddress</Label>
                <Input id="m" value={mod} onChange={(e) => setMod(e.target.value)} required />
              </div>
            )}

            {txMsg === "update_moderator" && (
              <div className="space-y-2">
                <Label htmlFor="nm">newModeratorAddress</Label>
                <Input id="nm" value={newMod} onChange={(e) => setNewMod(e.target.value)} required />
              </div>
            )}

            {txMsg === "register_oracle_request" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="c">category (0–3)</Label>
                  <Input id="c" value={cat} onChange={(e) => setCat(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="s">symbol</Label>
                  <Input id="s" value={sym} onChange={(e) => setSym(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cn">count</Label>
                  <Input id="cn" value={cnt} onChange={(e) => setCnt(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="pe">period (blocks)</Label>
                  <Input id="pe" value={period} onChange={(e) => setPeriod(e.target.value)} />
                </div>
              </>
            )}

            {txMsg === "update_oracle_request" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="ur">requestId</Label>
                  <Input id="ur" value={updReqId} onChange={(e) => setUpdReqId(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="uc">count (0 skip)</Label>
                  <Input id="uc" value={updCnt} onChange={(e) => setUpdCnt(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="up">period (0 skip)</Label>
                  <Input id="up" value={updPeriod} onChange={(e) => setUpdPeriod(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="us">status (0 skip)</Label>
                  <Input id="us" value={updStatus} onChange={(e) => setUpdStatus(e.target.value)} />
                </div>
              </>
            )}

            {txMsg === "submit_oracle_report" && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="pv">providerAddress</Label>
                  <Input id="pv" value={prov} onChange={(e) => setProv(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rq">requestId</Label>
                  <Input id="rq" value={reportReqId} onChange={(e) => setReportReqId(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rd">rawData</Label>
                  <Input id="rd" value={rawData} onChange={(e) => setRawData(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="nn">nonce</Label>
                  <Input id="nn" value={reportNonce} onChange={(e) => setReportNonce(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="sb">signatureBase64</Label>
                  <Input id="sb" value={sigB64} onChange={(e) => setSigB64(e.target.value)} required />
                </div>
              </>
            )}

            {(txMsg === "add_whitelist" || txMsg === "remove_whitelist") && (
              <div className="space-y-2">
                <Label htmlFor="wa">address</Label>
                <Input id="wa" value={wlAddr} onChange={(e) => setWlAddr(e.target.value)} required />
              </div>
            )}

            <Button type="submit" disabled={txLoading}>
              {txLoading ? "전송 중..." : "Tx 전송"}
            </Button>
          </form>
          {txError ? <p className="text-sm text-destructive">Error: {txError}</p> : null}
          {txResult !== null ? <JsonBlock value={txResult} /> : null}
        </CardContent>
      </Card>
    </div>
  );
}
