import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/utils/cn";

const VARIANTS = {
  primary: "bg-flag text-white hover:bg-flag-deep",
  danger: "bg-sun-deep text-white hover:bg-[#a51024]",
  light: "bg-white text-flag-deep hover:bg-[#e6f0ea]",
  outline: "border border-ink/25 text-ink hover:bg-ink/5",
  ghostLight: "border border-white/45 text-white hover:bg-white/10",
};

export type ButtonVariant = keyof typeof VARIANTS;

export const buttonClass = (variant: ButtonVariant = "primary", className?: string) =>
  cn(
    "inline-flex min-h-12 items-center whitespace-nowrap justify-center gap-2 rounded-[10px] px-6 text-[17px] font-semibold",
    "transition-[background-color,transform,opacity] duration-150 ease-out active:scale-[0.98]",
    "disabled:pointer-events-none disabled:opacity-45",
    VARIANTS[variant],
    className,
  );

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant };

export function Button({ variant, className, type = "button", ...props }: Props) {
  return <button type={type} className={buttonClass(variant, className)} {...props} />;
}
