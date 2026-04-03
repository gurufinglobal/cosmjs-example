"use client";

import { FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";

type FeeTraceEntry = {
  index: number;
  step: string;
  data: Record<string, unknown>;
};

type BexQueryApiResponse = {
  ok: boolean;
  result?: {
    rpcEndpoint: string;
    checkedAddress: string;
    moderatorAddress: string;
    nextExchangeId: string;
    isAdmin: boolean;
  };
  error?: string;
};

type RegisterTxResponse = {
  ok: boolean;
  result?: {
    signerAddress: string;
    transactionHash: string;
    code: number;
    height: number;
    gasWanted: string;
    gasUsed: string;
    rawLog: string;
    feeTrace: FeeTraceEntry[];
  };
  error?: string;
};

type FormState = {
  exchangeId: string;
  adminAddress: string;
  reserveAddress: string;
  denomA: string;
  denomB: string;
  fee: string;
  limit: string;
  oracleRequestId: string;
  status: string;
  ibcDenomA: string;
  portA: string;
  channelA: string;
  ibcDenomB: string;
  portB: string;
  channelB: string;
};

const initialState: FormState = {
  exchangeId: "",
  adminAddress: "",
  reserveAddress: "",
  denomA: "",
  denomB: "",
  fee: "",
  limit: "",
  oracleRequestId: "0",
  status: "",
  ibcDenomA: "",
  portA: "",
  channelA: "",
  ibcDenomB: "",
  portB: "",
  channelB: "",
};

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-[480px] overflow-auto rounded-lg border border-border/80 bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export default function BexModulePage() {
  const [queryAddress, setQueryAddress] = useState("");
  const [queryLoading, setQueryLoading] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [queryResult, setQueryResult] = useState<BexQueryApiResponse["result"] | null>(null);

  const [form, setForm] = useState<FormState>(initialState);
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<RegisterTxResponse["result"] | null>(null);

  const updateField = (key: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const onQuerySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQueryLoading(true);
    setQueryError(null);
    setQueryResult(null);

    const params = new URLSearchParams();
    const trimmed = queryAddress.trim();
    if (trimmed) {
      params.set("address", trimmed);
    }

    try {
      const response = await fetch(`/api/bex?${params.toString()}`);
      const data = (await response.json()) as BexQueryApiResponse;

      if (!response.ok || !data.ok || !data.result) {
        setQueryError(data.error ?? "BEX query failed");
        return;
      }

      setQueryResult(data.result);
    } catch (unknownError) {
      const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
      setQueryError(message);
    } finally {
      setQueryLoading(false);
    }
  };

  const onTxSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTxLoading(true);
    setTxError(null);
    setTxResult(null);

    try {
      const response = await fetch("/api/bex/register-tx", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as RegisterTxResponse;

      if (!response.ok || !data.ok || !data.result) {
        setTxError(data.error ?? "tx failed");
        return;
      }

      setTxResult(data.result);
    } catch (unknownError) {
      const message = unknownError instanceof Error ? unknownError.message : "Unknown error";
      setTxError(message);
    } finally {
      setTxLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl font-semibold tracking-tight">BEX</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          <strong className="text-foreground">Query</strong>: moderator, next exchange id, isAdmin (주소 생략 시{" "}
          <code className="rounded bg-muted px-1 font-mono text-xs">BEX_ADMIN_ADDRESS</code>).{" "}
          <strong className="text-foreground">Tx</strong>: MsgRegisterExchange.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Query — BEX overview</CardTitle>
          <CardDescription>GET /api/bex</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="grid max-w-xl gap-4" onSubmit={onQuerySubmit}>
            <div className="space-y-2">
              <Label htmlFor="bexQueryAddress">Admin 확인 주소 (optional)</Label>
              <Input
                id="bexQueryAddress"
                type="text"
                placeholder="비우면 env BEX_ADMIN_ADDRESS 사용"
                value={queryAddress}
                onChange={(event) => setQueryAddress(event.target.value)}
              />
            </div>
            <Button type="submit" disabled={queryLoading}>
              {queryLoading ? "조회 중..." : "BEX Query 실행"}
            </Button>
          </form>
          {queryError ? <p className="text-sm text-destructive">Error: {queryError}</p> : null}
          {queryResult ? <JsonBlock value={queryResult} /> : null}
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Tx — MsgRegisterExchange</CardTitle>
          <CardDescription>POST /api/bex/register-tx</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="grid gap-4" onSubmit={onTxSubmit}>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="exchangeId">exchangeId (optional)</Label>
                <Input
                  id="exchangeId"
                  value={form.exchangeId}
                  onChange={(event) => updateField("exchangeId", event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="adminAddress">adminAddress *</Label>
                <Input
                  id="adminAddress"
                  value={form.adminAddress}
                  onChange={(event) => updateField("adminAddress", event.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="reserveAddress">reserveAddress *</Label>
                <Input
                  id="reserveAddress"
                  value={form.reserveAddress}
                  onChange={(event) => updateField("reserveAddress", event.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="denomA">denomA *</Label>
                <Input id="denomA" value={form.denomA} onChange={(event) => updateField("denomA", event.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="denomB">denomB *</Label>
                <Input id="denomB" value={form.denomB} onChange={(event) => updateField("denomB", event.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label htmlFor="fee">fee (optional)</Label>
                <Input id="fee" value={form.fee} onChange={(event) => updateField("fee", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="limit">limit (optional)</Label>
                <Input id="limit" value={form.limit} onChange={(event) => updateField("limit", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="oracleRequestId">oracleRequestId</Label>
                <Input
                  id="oracleRequestId"
                  value={form.oracleRequestId}
                  onChange={(event) => updateField("oracleRequestId", event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="status">status (optional)</Label>
                <Input id="status" value={form.status} onChange={(event) => updateField("status", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ibcDenomA">ibcDenomA (optional)</Label>
                <Input id="ibcDenomA" value={form.ibcDenomA} onChange={(event) => updateField("ibcDenomA", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="portA">portA (optional)</Label>
                <Input id="portA" value={form.portA} onChange={(event) => updateField("portA", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="channelA">channelA (optional)</Label>
                <Input id="channelA" value={form.channelA} onChange={(event) => updateField("channelA", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ibcDenomB">ibcDenomB (optional)</Label>
                <Input id="ibcDenomB" value={form.ibcDenomB} onChange={(event) => updateField("ibcDenomB", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="portB">portB (optional)</Label>
                <Input id="portB" value={form.portB} onChange={(event) => updateField("portB", event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="channelB">channelB (optional)</Label>
                <Input id="channelB" value={form.channelB} onChange={(event) => updateField("channelB", event.target.value)} />
              </div>
            </div>
            <Button type="submit" disabled={txLoading}>
              {txLoading ? "전송 중..." : "BEX 등록 Tx 전송"}
            </Button>
          </form>
          {txError ? <p className="text-sm text-destructive">Error: {txError}</p> : null}
          {txResult ? <JsonBlock value={txResult} /> : null}
        </CardContent>
      </Card>
    </div>
  );
}
