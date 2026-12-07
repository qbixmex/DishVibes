import type { ComponentProps, FC } from "react";
import { cn } from "cn";

type Props = Readonly<ComponentProps<"div">>;

export const Skeleton: FC<Props> = ({ className, ...props }) => {
  return (
    <div
      data-slot="skeleton"
      className={cn("animate-pulse rounded-md bg-muted", className)}
      {...props}
    />
  );
};
