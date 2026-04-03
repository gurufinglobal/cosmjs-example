import Image from "next/image";
import { cardExamples } from "@/lib/site-config";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ImageCardGrid() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">Card Demo (With Image)</h2>
        <p className="text-sm text-muted-foreground">
          Reusable card style for feature, post, and dashboard previews.
        </p>
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {cardExamples.map((item) => (
          <Card key={item.title} className="overflow-hidden border-border/70 bg-card/70">
            <div className="relative h-40 w-full">
              <Image
                src={item.image}
                alt={item.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                loading="eager"
              />
            </div>
            <CardHeader>
              <CardTitle>{item.title}</CardTitle>
              <CardDescription>{item.description}</CardDescription>
            </CardHeader>
            <CardContent className="text-xs text-muted-foreground">
              Keep this component centralized to avoid style drift across pages.
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}
