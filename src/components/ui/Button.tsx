import type { ButtonHTMLAttributes } from "react";

export type ButtonVariant = "primary" | "outline" | "muted" | "accent-square";
export type ButtonSize = "sm" | "md" | "lg" | "square-sm" | "square-md";

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "border border-accent bg-accent text-surface hover:bg-accent-hover disabled:opacity-55",
  outline:
    "border border-rule bg-surface text-ink hover:bg-surface-muted disabled:cursor-not-allowed disabled:bg-surface-muted disabled:text-ink-secondary/75",
  muted:
    "border border-rule bg-surface-muted text-ink-secondary/75 cursor-not-allowed",
  "accent-square":
    "border border-accent bg-accent text-surface",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "h-10 px-3 sm:px-3.5 text-[13px]",
  md: "h-[42px] px-4 text-[13px]",
  lg: "h-11 px-6 text-[14px]",
  "square-sm": "h-10 w-10 text-[13px]",
  "square-md": "h-[42px] w-[42px] text-[13px]",
};

export function buttonStyles({
  variant = "outline",
  size = "md",
  fullWidth = false,
  className = "",
}: ButtonStyleOptions = {}): string {
  const hasDisplayClass =
    /(?:^|\s)(?:hidden|block|inline-block|flex|inline-flex|grid)(?:\s|$)/.test(
      className
    );

  return [
    "focus-ring cursor-pointer items-center justify-center gap-2 rounded-[4px] font-medium transition-colors",
    hasDisplayClass ? "" : "inline-flex",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? "w-full md:w-auto" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant = "outline",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, fullWidth, className })}
      {...props}
    />
  );
}
