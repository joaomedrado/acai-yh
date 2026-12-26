"use client";

import { useId, useState, type ComponentProps } from "react";

const INPUT_CLASSES =
  "h-13 w-full rounded-md border-[1.5px] border-primary-ring bg-surface px-4.5 text-base font-medium text-text shadow-field outline-hidden transition-[border-color,box-shadow] duration-180 ease-out placeholder:font-normal placeholder:text-text-muted not-aria-invalid:enabled:hover:border-border focus-visible:border-primary not-aria-invalid:enabled:focus-visible:border-primary focus-visible:shadow-none focus-visible:ring-4 focus-visible:ring-primary-ring/45 aria-invalid:border-error aria-invalid:focus-visible:ring-error-border/55 disabled:cursor-not-allowed disabled:border-border-soft disabled:bg-primary-soft disabled:text-disabled-text disabled:shadow-none motion-reduce:transition-none";

interface IInputProps extends ComponentProps<"input"> {
  label: string;
  error?: string;
}

export const Input = ({ label, error, id, type, className, ...props }: IInputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const isPassword = type === "password";
  const [visible, setVisible] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <label className="text-label font-semibold" htmlFor={inputId}>
        {label}
      </label>

      <div className="relative">
        <input
          {...props}
          className={[INPUT_CLASSES, isPassword && "pr-14", className]
            .filter(Boolean)
            .join(" ")}
          id={inputId}
          type={isPassword && visible ? "text" : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : props["aria-describedby"]}
        />

        {isPassword && (
          <button
            className="absolute top-1 right-1 flex size-11 cursor-pointer items-center justify-center rounded-sm border-[1.5px] border-transparent text-text-muted outline-hidden focus-visible:border-primary focus-visible:ring-4 focus-visible:ring-primary-ring/45"
            type="button"
            aria-label={visible ? "Ocultar senha" : "Mostrar senha"}
            onClick={() => setVisible((current) => !current)}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              aria-hidden="true"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M3 3l18 18" />}
            </svg>
          </button>
        )}
      </div>

      {error && (
        <p
          className="flex items-start gap-1.5 self-start rounded-md bg-error-bg py-1.25 pr-3 pl-2.25 text-sm font-semibold text-error"
          id={errorId}
        >
          <svg
            className="mt-0.5 size-4 shrink-0"
            viewBox="0 0 16 16"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="8" cy="8" r="6.5" />
            <path d="M8 4.75v3.75M8 11.25h.01" />
          </svg>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};
