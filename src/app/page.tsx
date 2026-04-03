import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function HomePage() {
  return (
    <div className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl font-semibold tracking-tight text-foreground">Gurufin</h1>
        <p className="max-w-2xl text-muted-foreground">
          Cosmos RPC에 연결해 모듈별 <span className="text-foreground">Query</span>와 서버 signer 기반{" "}
          <span className="text-foreground">Tx</span>를 실행하고 JSON 결과를 확인합니다.{" "}
          <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">.env</code>에{" "}
          <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            COSMOS_RPC_ENDPOINT
          </code>
          ,{" "}
          <code className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-xs text-foreground">
            TX_SIGNER_MNEMONIC
          </code>{" "}
          등을 설정하세요.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <Link href="/bex" className="group block rounded-xl outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
          <Card className="h-full transition-shadow group-hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-lg">
                BEX
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardTitle>
              <CardDescription>
                Moderator / next exchange id / isAdmin 조회와 MsgRegisterExchange 전송.
              </CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/bank" className="group block rounded-xl outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
          <Card className="h-full transition-shadow group-hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-lg">
                Bank
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardTitle>
              <CardDescription>주소별 잔액 조회와 MsgSend 전송.</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/feemarket" className="group block rounded-xl outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
          <Card className="h-full transition-shadow group-hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-lg">
                Fee market
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardTitle>
              <CardDescription>guru.feemarket.v1 — params, base fee, block gas 조회.</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/feepolicy" className="group block rounded-xl outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
          <Card className="h-full transition-shadow group-hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-lg">
                Fee policy
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardTitle>
              <CardDescription>guru.feepolicy.v1 — 할인·moderator 조회 및 moderator Tx.</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/oracle" className="group block rounded-xl outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
          <Card className="h-full transition-shadow group-hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-lg">
                Oracle
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardTitle>
              <CardDescription>guru.oracle.v2 — 요청/리포트/결과 조회 및 oracle Tx.</CardDescription>
            </CardHeader>
          </Card>
        </Link>

        <Link href="/transwap" className="group block rounded-xl outline-none ring-offset-background focus-visible:ring-2 focus-visible:ring-ring">
          <Card className="h-full transition-shadow group-hover:shadow-md">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2 text-lg">
                Transwap
                <ArrowRight className="size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
              </CardTitle>
              <CardDescription>guru.transwap.v1 — IBC denom / escrow 조회.</CardDescription>
            </CardHeader>
          </Card>
        </Link>
      </div>
    </div>
  );
}
