import type { HTMLInputTypeAttribute } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Field = {
  id: string;
  label: string;
  type?: HTMLInputTypeAttribute;
  placeholder?: string;
};

type FormPageProps = {
  title: string;
  description: string;
  fields: Field[];
  primaryActionLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
};

export function FormPage({
  title,
  description,
  fields,
  primaryActionLabel,
  secondaryHref,
  secondaryLabel,
}: FormPageProps) {
  return (
    <section className="mx-auto w-full max-w-md space-y-4">
      <Card className="border-border/70 bg-card/85">
        <CardHeader>
          <CardTitle>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4">
            {fields.map((field) => (
              <div key={field.id} className="space-y-2">
                <Label htmlFor={field.id}>{field.label}</Label>
                <Input
                  id={field.id}
                  name={field.id}
                  type={field.type ?? "text"}
                  placeholder={field.placeholder}
                />
              </div>
            ))}
            <Button type="submit" className="w-full">
              {primaryActionLabel}
            </Button>
          </form>
        </CardContent>
        {secondaryHref && secondaryLabel ? (
          <CardFooter className="justify-center text-sm text-muted-foreground">
            <Link href={secondaryHref} className="hover:text-foreground">
              {secondaryLabel}
            </Link>
          </CardFooter>
        ) : null}
      </Card>
    </section>
  );
}
