"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-[480px] overflow-auto rounded-lg border border-border/80 bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export default function FeemarketPage() {
  const [queryType, setQueryType] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<unknown>(null);

  const runQuery = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`/api/feemarket/query?type=${encodeURIComponent(queryType)}`);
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
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Fee market</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          <code className="rounded bg-muted px-1 font-mono text-xs">guru.feemarket.v1.Query</code> — params, base fee,
          block gas (Query only; governance MsgUpdateParams는 별도 도구 사용). JSON 필드명은{" "}
          <code className="rounded bg-muted px-1 font-mono text-xs">gurud q feemarket</code>와 동일한 snake_case(
          <code className="rounded bg-muted px-1 font-mono text-xs">base_fee</code>,{" "}
          <code className="rounded bg-muted px-1 font-mono text-xs">min_gas_price</code> 등)입니다.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Query</CardTitle>
          <CardDescription>GET /api/feemarket/query?type=…</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex max-w-md flex-col gap-2">
            <Label>type</Label>
            <Select value={queryType} onValueChange={(v) => v && setQueryType(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="overview">overview</SelectItem>
                <SelectItem value="params">params</SelectItem>
                <SelectItem value="base_fee">base_fee</SelectItem>
                <SelectItem value="block_gas">block_gas</SelectItem>
              </SelectContent>
            </Select>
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
