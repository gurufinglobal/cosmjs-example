"use client";

import { carouselSlides } from "@/lib/site-config";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function ShowcaseCarousel() {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-2xl font-semibold">Carousel Demo</h2>
        <p className="text-sm text-muted-foreground">
          Shared carousel component to reuse across marketing and product pages.
        </p>
      </div>
      <Carousel className="w-full">
        <CarouselContent>
          {carouselSlides.map((slide) => (
            <CarouselItem key={slide.title} className="md:basis-1/2 lg:basis-1/3">
              <Card className="h-full border-border/70 bg-card/70">
                <CardHeader>
                  <CardTitle>{slide.title}</CardTitle>
                  <CardDescription>{slide.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">
                  This is a generalized card format to host metrics, testimonials, or release notes.
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </section>
  );
}
