import Link from "next/link";

import { siteConfig } from "@/lib/site-config";

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto w-full border-t border-border/70 bg-card py-6 text-sm text-muted-foreground">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <p>
          © {currentYear} {siteConfig.name}. {siteConfig.description}
        </p>
        <div className="flex flex-wrap gap-4">
          <Link href="/" className="hover:text-foreground">
            Home
          </Link>
          <Link href="/bex" className="hover:text-foreground">
            BEX
          </Link>
          <Link href="/bank" className="hover:text-foreground">
            Bank
          </Link>
        </div>
      </div>
    </footer>
  );
}
