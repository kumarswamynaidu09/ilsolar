import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

export const buttonVariants = cva("button", {
  variants: { variant: { primary: "button-primary", secondary: "button-secondary", outline: "button-outline" } },
  defaultVariants: { variant: "primary" },
});

export function Button({ variant, className, ...props }: ComponentProps<"button"> & VariantProps<typeof buttonVariants>) {
  return <button className={buttonVariants({ variant, className })} {...props} />;
}
