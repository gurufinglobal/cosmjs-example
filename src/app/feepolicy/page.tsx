"use client";

import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-[480px] overflow-auto rounded-lg border border-border/80 bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export default function FeepolicyPage() {
  const [qType, setQType] = useState("overview");
  const [discountAddress, setDiscountAddress] = useState("");
  const [qLoading, setQLoading] = useState(false);
  const [qError, setQError] = useState<string | null>(null);
  const [qResult, setQResult] = useState<unknown>(null);

  const [txMsg, setTxMsg] = useState<
    "change_moderator" | "remove_discounts" | "register_discounts"
  >("change_moderator");
  const [mod, setMod] = useState("");
  const [newMod, setNewMod] = useState("");
  const [rmAddr, setRmAddr] = useState("");
  const [rmModule, setRmModule] = useState("");
  const [rmMsgType, setRmMsgType] = useState("");
  const [discountsJson, setDiscountsJson] = useState(
    '[{"address":"guru1...","modules":[{"module":"bank","discounts":[{"discountType":"percent","msgType":"/cosmos.bank.v1beta1.MsgSend","amount":"0.1"}]}]}]',
  );
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<unknown>(null);

  const runQuery = async () => {
    setQLoading(true);
    setQError(null);
    setQResult(null);
    try {
      let url = `/api/feepolicy/query?type=${encodeURIComponent(qType)}`;
      if (qType === "discount" && discountAddress.trim()) {
        url += `&address=${encodeURIComponent(discountAddress.trim())}`;
      }
      const res = await fetch(url);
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
      if (txMsg === "change_moderator") {
        body = { msgType: "change_moderator", moderatorAddress: mod, newModeratorAddress: newMod };
      } else if (txMsg === "remove_discounts") {
        body = {
          msgType: "remove_discounts",
          moderatorAddress: mod,
          address: rmAddr,
          module: rmModule,
          msgTypeField: rmMsgType,
        };
      } else {
        const parsed = JSON.parse(discountsJson) as unknown;
        body = {
          msgType: "register_discounts",
          moderatorAddress: mod,
          discounts: parsed,
        };
      }
      const res = await fetch("/api/feepolicy/tx", {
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
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Fee policy</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          <code className="rounded bg-muted px-1 font-mono text-xs">guru.feepolicy.v1</code> — moderator / discounts
          조회 및 moderator 전용 Tx.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Query</CardTitle>
          <CardDescription>GET /api/feepolicy/query</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid max-w-md gap-2">
            <Label>type</Label>
            <Select value={qType} onValueChange={(v) => v && setQType(v)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="overview">overview</SelectItem>
                <SelectItem value="moderator">moderator</SelectItem>
                <SelectItem value="discounts">discounts</SelectItem>
                <SelectItem value="discount">discount (needs address)</SelectItem>
              </SelectContent>
            </Select>
            {qType === "discount" ? (
              <>
                <Label htmlFor="daddr">address</Label>
                <Input
                  id="daddr"
                  value={discountAddress}
                  onChange={(e) => setDiscountAddress(e.target.value)}
                  placeholder="guru1..."
                />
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
          <CardDescription>POST /api/feepolicy/tx — moderator signer (TX_SIGNER_MNEMONIC)</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid max-w-2xl gap-4" onSubmit={(e) => void onTx(e)}>
            <div className="space-y-2">
              <Label>msgType</Label>
              <Select
                value={txMsg}
                onValueChange={(v) => setTxMsg(v as typeof txMsg)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="change_moderator">change_moderator</SelectItem>
                  <SelectItem value="remove_discounts">remove_discounts</SelectItem>
                  <SelectItem value="register_discounts">register_discounts (JSON)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="mod">moderatorAddress</Label>
              <Input id="mod" value={mod} onChange={(e) => setMod(e.target.value)} required />
            </div>
            {txMsg === "change_moderator" ? (
              <div className="space-y-2">
                <Label htmlFor="nmod">newModeratorAddress</Label>
                <Input id="nmod" value={newMod} onChange={(e) => setNewMod(e.target.value)} required />
              </div>
            ) : null}
            {txMsg === "remove_discounts" ? (
              <>
                <div className="space-y-2">
                  <Label htmlFor="rma">address (target)</Label>
                  <Input id="rma" value={rmAddr} onChange={(e) => setRmAddr(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rmm">module</Label>
                  <Input id="rmm" value={rmModule} onChange={(e) => setRmModule(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="rmt">msg_type</Label>
                  <Input id="rmt" value={rmMsgType} onChange={(e) => setRmMsgType(e.target.value)} required />
                </div>
              </>
            ) : null}
            {txMsg === "register_discounts" ? (
              <div className="space-y-2">
                <Label>discounts (JSON array: AccountDiscount[])</Label>
                <Textarea
                  value={discountsJson}
                  onChange={(e) => setDiscountsJson(e.target.value)}
                  rows={8}
                  className="font-mono text-xs"
                />
              </div>
            ) : null}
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
