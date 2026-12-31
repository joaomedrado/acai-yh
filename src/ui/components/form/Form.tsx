import type { ComponentProps } from "react";

export const Form = ({ className, children, ...props }: ComponentProps<"form">) => {
  return (
    <form
      noValidate
      {...props}
      className={["flex flex-col gap-4 md:gap-5", className].filter(Boolean).join(" ")}
    >
      {children}
    </form>
  );
};
