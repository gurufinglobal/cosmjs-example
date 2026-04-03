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

type BankBalancesApiResponse = {
  ok: boolean;
  result?: {
    rpcEndpoint: string;
    address: string;
    balances: { denom: string; amount: string }[];
  };
  error?: string;
};

type BankSendResponse = {
  ok: boolean;
  result?: {
    signerAddress: string;
    toAddress: string;
    amount: string;
    denom: string;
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

function JsonBlock({ value }: { value: unknown }) {
  return (
    <pre className="max-h-[480px] overflow-auto rounded-lg border border-border/80 bg-muted/40 p-4 font-mono text-xs leading-relaxed text-foreground">
      {JSON.stringify(value, null, 2)}
    </pre>
  );
}

export default function BankModulePage() {
  const [queryAddress, setQueryAddress] = useState("");
  const [queryLoading, setQueryLoading] = useState(false);
  const [queryError, setQueryError] = useState<string | null>(null);
  const [queryResult, setQueryResult] = useState<BankBalancesApiResponse["result"] | null>(null);

  const [toAddress, setToAddress] = useState("");
  const [amount, setAmount] = useState("");
  const [denom, setDenom] = useState("uguru");
  const [memo, setMemo] = useState("bank send from next.js");
  const [txLoading, setTxLoading] = useState(false);
  const [txError, setTxError] = useState<string | null>(null);
  const [txResult, setTxResult] = useState<BankSendResponse["result"] | null>(null);

  const onQuerySubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setQueryLoading(true);
    setQueryError(null);
    setQueryResult(null);

    try {
      const response = await fetch(`/api/bank/balance?address=${encodeURIComponent(queryAddress.trim())}`);
      const data = (await response.json()) as BankBalancesApiResponse;

      if (!response.ok || !data.ok || !data.result) {
        setQueryError(data.error ?? "balance query failed");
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
      const response = await fetch("/api/bank/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toAddress,
          amount,
          denom,
          memo,
        }),
      });

      const data = (await response.json()) as BankSendResponse;
      if (!response.ok || !data.ok || !data.result) {
        setTxError(data.error ?? "bank send failed");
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
        <h1 className="font-heading text-3xl font-semibold tracking-tight">Bank</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          <strong className="text-foreground">Query</strong>: 주소의 bank coin 잔액.{" "}
          <strong className="text-foreground">Tx</strong>: 서버 signer로 MsgSend (mnemonic 필요).
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Query — bank balances</CardTitle>
          <CardDescription>GET /api/bank/balance</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="grid max-w-xl gap-4" onSubmit={onQuerySubmit}>
            <div className="space-y-2">
              <Label htmlFor="queryAddress">Address</Label>
              <Input
                id="queryAddress"
                value={queryAddress}
                onChange={(event) => setQueryAddress(event.target.value)}
                placeholder="guru1..."
                required
              />
            </div>
            <Button type="submit" disabled={queryLoading}>
              {queryLoading ? "조회 중..." : "잔액 조회"}
            </Button>
          </form>
          {queryError ? <p className="text-sm text-destructive">Error: {queryError}</p> : null}
          {queryResult ? <JsonBlock value={queryResult} /> : null}
        </CardContent>
      </Card>

      <Separator />

      <Card>
        <CardHeader>
          <CardTitle>Tx — MsgSend</CardTitle>
          <CardDescription>POST /api/bank/send</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form className="grid max-w-xl gap-4" onSubmit={onTxSubmit}>
            <div className="space-y-2">
              <Label htmlFor="toAddress">To Address</Label>
              <Input
                id="toAddress"
                value={toAddress}
                onChange={(event) => setToAddress(event.target.value)}
                placeholder="guru1..."
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                placeholder="1000"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="denom">Denom</Label>
              <Input id="denom" value={denom} onChange={(event) => setDenom(event.target.value)} placeholder="uguru" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="memo">Memo (optional)</Label>
              <Input id="memo" value={memo} onChange={(event) => setMemo(event.target.value)} placeholder="optional memo" />
            </div>
            <Button type="submit" disabled={txLoading}>
              {txLoading ? "전송 중..." : "Bank Send 전송"}
            </Button>
          </form>
          {txError ? <p className="text-sm text-destructive">Error: {txError}</p> : null}
          {txResult ? <JsonBlock value={txResult} /> : null}
        </CardContent>
      </Card>
    </div>
  );
}
