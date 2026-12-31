import type { ComponentProps } from "react";

export const Button = ({ className, ...props }: ComponentProps<"button">) => {
  return (
    <button
      {...props}
      className={[
        "h-13 w-full cursor-pointer rounded-full bg-primary text-base font-bold text-on-primary transition-[background-color] enabled:hover:bg-primary-hover focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-primary-ring disabled:cursor-not-allowed disabled:bg-disabled-bg disabled:text-disabled-text motion-reduce:transition-none",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
};
