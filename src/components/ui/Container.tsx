import type { ElementType, HTMLAttributes, ReactNode } from "react";

type ContainerSize = "default" | "narrow" | "compact";

interface ContainerProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  size?: ContainerSize;
  as?: ElementType;
}

const MAX_WIDTH_CLASS: Record<ContainerSize, string> = {
  default: "max-w-[1152px]",
  narrow: "max-w-[880px]",
  compact: "max-w-[720px]",
};

export function Container({
  children,
  size = "default",
  as: Component = "div",
  className = "",
  ...rest
}: ContainerProps) {
  return (
    <Component
      className={`mx-auto w-full px-6 ${MAX_WIDTH_CLASS[size]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </Component>
  );
}
