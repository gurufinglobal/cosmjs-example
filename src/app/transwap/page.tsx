"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-[480px] overflow-auto rounded-lg border border-border/80 bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export default function TranswapPage() {
  const [queryType, setQueryType] = useState("overview");
  const [hash, setHash] = useState("");
  const [trace, setTrace] = useState("");
  const [portId, setPortId] = useState("transfer");
  const [channelId, setChannelId] = useState("channel-0");
  const [denom, setDenom] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<unknown>(null);

  const runQuery = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const p = new URLSearchParams();
      p.set("type", queryType);
      if (queryType === "denom" && hash.trim()) p.set("hash", hash.trim());
      if (queryType === "denom_hash" && trace.trim()) p.set("trace", trace.trim());
      if (queryType === "escrow") {
        p.set("port_id", portId.trim());
        p.set("channel_id", channelId.trim());
      }
      if (queryType === "total_escrow" && denom.trim()) p.set("denom", denom.trim());

      const res = await fetch(`/api/transwap/query?${p.toString()}`);
      const data = (await res.json()) as { ok?: boolean; result?: unknown; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "query failed");
        return;
      }
      setResult(data.result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Transwap (IBC denom)</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          <code className="rounded bg-muted px-1 font-mono text-xs">guru.transwap.v1.Query</code> — IBC denom trace /
          escrow 조회 (Tx는 IBC transfer 흐름에서 처리).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Query</CardTitle>
          <CardDescription>GET /api/transwap/query?type=…</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid max-w-lg gap-4">
            <div className="space-y-2">
              <Label>type</Label>
              <Select value={queryType} onValueChange={(v) => v && setQueryType(v)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="overview">overview</SelectItem>
                  <SelectItem value="denoms">denoms</SelectItem>
                  <SelectItem value="denom">denom (hash)</SelectItem>
                  <SelectItem value="denom_hash">denom_hash (trace)</SelectItem>
                  <SelectItem value="escrow">escrow</SelectItem>
                  <SelectItem value="total_escrow">total_escrow</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {queryType === "denom" ? (
              <div className="space-y-2">
                <Label htmlFor="h">hash or full ibc denom</Label>
                <Input id="h" value={hash} onChange={(e) => setHash(e.target.value)} />
              </div>
            ) : null}
            {queryType === "denom_hash" ? (
              <div className="space-y-2">
                <Label htmlFor="tr">trace</Label>
                <Input id="tr" value={trace} onChange={(e) => setTrace(e.target.value)} />
              </div>
            ) : null}
            {queryType === "escrow" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="pid">port_id</Label>
                  <Input id="pid" value={portId} onChange={(e) => setPortId(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="cid">channel_id</Label>
                  <Input id="cid" value={channelId} onChange={(e) => setChannelId(e.target.value)} />
                </div>
              </>
            ) : null}
            {queryType === "total_escrow" ? (
              <div className="space-y-2">
                <Label htmlFor="den">denom</Label>
                <Input id="den" value={denom} onChange={(e) => setDenom(e.target.value)} />
              </div>
            ) : null}
          </div>
          <Button type="button" onClick={() => void runQuery()} disabled={loading}>
            {loading ? "조회 중..." : "Query 실행"}
          </Button>
          {error ? <p className="text-sm text-destructive">Error: {error}</p> : null}
          {result !== null ? <JsonBlock value={result} /> : null}
        </CardContent>
      </Card>
    </div>
  );
}
