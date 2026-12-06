import Link from "next/link";
import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variant = "primary" | "secondary" | "outline";

interface BaseProps {
  variant?: Variant;
  children: ReactNode;
  className?: string;
}

interface ButtonAsButton extends BaseProps, Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> {
  href?: undefined;
}

interface ButtonAsLink extends BaseProps {
  href: string;
}

type ButtonProps = ButtonAsButton | ButtonAsLink;

const variantClasses: Record<Variant, string> = {
  primary: "bg-ocean text-cream hover:bg-ocean-dark shadow-[0_10px_24px_-14px_rgba(13,110,168,0.7)]",
  secondary: "bg-djerba text-cream hover:bg-djerba-dark",
  outline: "border border-ocean/25 text-ocean hover:border-ocean/60 hover:bg-ocean/[0.04]",
};

const baseClasses =
  "inline-flex items-center justify-center gap-2 rounded-md px-6 py-3 text-[13px] font-semibold tracking-[0.01em] transition-all duration-300 ease-smooth active:translate-y-px disabled:cursor-not-allowed disabled:opacity-50";

export default function Button(props: ButtonProps) {
  const { variant = "primary", children, className = "" } = props;
  const classes = baseClasses + " " + variantClasses[variant] + " " + className;

  if ("href" in props && props.href) {
    return (
      <Link href={props.href} className={classes}>
        {children}
      </Link>
    );
  }

  const { href: _href, variant: _v, children: _c, className: _cn, ...buttonProps } = props as ButtonAsButton;

  return (
    <button className={classes} {...buttonProps}>
      {children}
    </button>
  );
}
