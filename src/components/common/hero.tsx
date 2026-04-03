import Link from "next/link";

export function Hero() {
  return (
    <section className="linear-grid relative overflow-hidden border border-border/70 bg-card p-8 sm:p-12">
      <div className="absolute -top-14 right-10 h-48 w-48 rounded-full bg-primary/20 blur-3xl" />
      <div className="absolute -bottom-16 left-10 h-44 w-44 rounded-full bg-accent/60 blur-3xl" />
      <div className="relative space-y-5">
        <p className="text-xs uppercase tracking-[0.2em] text-primary">Next.js 16 Boilerplate</p>
        <h1 className="max-w-3xl text-3xl font-semibold tracking-tight sm:text-4xl">
          Reusable, centralized, and Linear-inspired UI foundation
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          App Router, TypeScript, Tailwind, shadcn/ui, Prisma(MySQL), and next-themes are wired for
          immediate feature development.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/components"
            className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            View Components
          </Link>
          <Link
            href="/login"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium transition hover:bg-muted"
          >
            Try Auth Pages
          </Link>
        </div>
      </div>
    </section>
  );
}
