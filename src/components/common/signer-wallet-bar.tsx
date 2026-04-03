"use client";

import { RefreshCw, Wallet } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type SignerApiResponse = {
  ok: boolean;
  result?: {
    address: string;
    balances: { denom: string; amount: string }[];
  };
  error?: string;
};

function truncateMiddle(s: string, left = 8, right = 6) {
  if (s.length <= left + right + 3) return s;
  return `${s.slice(0, left)}…${s.slice(-right)}`;
}

export function SignerWalletBar({ className }: { className?: string }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [address, setAddress] = useState<string | null>(null);
  const [balances, setBalances] = useState<{ denom: string; amount: string }[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/signer", { cache: "no-store" });
      const data = (await res.json()) as SignerApiResponse;
      if (!res.ok || !data.ok || !data.result) {
        setError(data.error ?? "Failed to load signer");
        setAddress(null);
        setBalances([]);
        return;
      }
      setAddress(data.result.address);
      setBalances(data.result.balances);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unknown error");
      setAddress(null);
      setBalances([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading) {
    return (
      <div className={cn("flex flex-wrap items-center gap-2", className)}>
        <Skeleton className="h-7 w-[200px] rounded-md" />
        <Skeleton className="h-7 w-[120px] rounded-md" />
      </div>
    );
  }

  if (error || !address) {
    return (
      <div className={cn("flex flex-wrap items-center gap-2 text-xs text-muted-foreground", className)}>
        <span className="max-w-[220px] truncate" title={error ?? undefined}>
          Signer: {error ?? "unavailable"}
        </span>
        <Button type="button" variant="outline" size="icon-sm" onClick={() => void load()} aria-label="Refresh signer">
          <RefreshCw className="size-3.5" />
        </Button>
      </div>
    );
  }

  const summary =
    balances.length === 0
      ? "0 coins"
      : balances
          .slice(0, 2)
          .map((b) => `${b.amount} ${b.denom}`)
          .join(" · ") + (balances.length > 2 ? ` +${balances.length - 2}` : "");

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <Tooltip>
        <TooltipTrigger>
          <Badge variant="secondary" className="max-w-[min(100vw-8rem,280px)] cursor-default font-mono text-xs">
            <Wallet className="mr-1 size-3 shrink-0 opacity-70" />
            <span className="truncate">{truncateMiddle(address)}</span>
          </Badge>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="max-w-sm font-mono text-xs">
          {address}
        </TooltipContent>
      </Tooltip>

      <DropdownMenu>
        <DropdownMenuTrigger>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 max-w-[min(100vw-10rem,320px)] truncate text-xs"
          >
            {summary}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-80">
          <DropdownMenuLabel>Signer balances</DropdownMenuLabel>
          <DropdownMenuSeparator />
          {balances.length === 0 ? (
            <DropdownMenuItem disabled>No balances</DropdownMenuItem>
          ) : (
            balances.map((b) => (
              <DropdownMenuItem key={b.denom} className="font-mono text-xs">
                <span className="truncate">{b.amount}</span>
                <span className="ml-2 text-muted-foreground">{b.denom}</span>
              </DropdownMenuItem>
            ))
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <Button type="button" variant="ghost" size="icon-sm" onClick={() => void load()} aria-label="Refresh balances">
        <RefreshCw className="size-3.5" />
      </Button>
    </div>
  );
}
