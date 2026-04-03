"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";

import { SignerWalletBar } from "@/components/common/signer-wallet-bar";
import { ThemeToggle } from "@/components/common/theme-toggle";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";

function navLinkClass(active: boolean) {
  return cn(
    "inline-flex h-8 items-center justify-center rounded-md px-3 text-sm transition-colors",
    active
      ? "bg-muted font-medium text-foreground"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  );
}

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-card/85 py-2.5 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <Link href="/" className="shrink-0 text-sm font-semibold tracking-wide text-foreground">
            {siteConfig.name}
          </Link>
          <nav className="hidden min-w-0 items-center gap-1 md:flex" aria-label="Main">
            {siteConfig.nav.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link key={item.href} href={item.href} className={navLinkClass(active)}>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-end gap-2 md:flex-none md:max-w-[min(100%,520px)]">
          <div className="hidden min-w-0 md:flex md:justify-end">
            <SignerWalletBar className="justify-end" />
          </div>
          <div className="hidden md:block">
            <ThemeToggle />
          </div>
          <Sheet>
            <SheetTrigger
              className="inline-flex h-8 items-center justify-center rounded-md border border-border/70 px-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-4 w-4" />
            </SheetTrigger>
            <SheetContent side="right" className="flex flex-col gap-4">
              <SheetHeader>
                <SheetTitle>{siteConfig.name}</SheetTitle>
                <SheetDescription>Navigation and signer</SheetDescription>
              </SheetHeader>
              <div className="flex flex-col gap-2 px-1">
                {siteConfig.nav.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  >
                    {item.label}
                  </Link>
                ))}
              </div>
              <div className="border-t border-border/70 pt-3">
                <p className="mb-2 text-xs font-medium text-muted-foreground">Signer</p>
                <SignerWalletBar />
              </div>
              <div className="mt-auto flex items-center justify-between rounded-md border border-border/70 px-3 py-2">
                <span className="text-sm text-muted-foreground">Theme</span>
                <ThemeToggle />
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
