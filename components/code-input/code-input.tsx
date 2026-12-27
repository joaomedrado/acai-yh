"use client";

import { useId, useState, type ChangeEvent, type SyntheticEvent } from "react";
import type { ICodeInputProps } from "@/interface/components/code-input/client/ICodeInputProps";

const CODE_LENGTH = 6;

export const CodeInput = ({ label, value, readOnly, onChange }: ICodeInputProps) => {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, CODE_LENGTH - 1);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    onChange(event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH));

  const handleSelect = (event: SyntheticEvent<HTMLInputElement>) => {
    const input = event.currentTarget;
    const end = input.value.length;

    if (input.selectionStart === input.selectionEnd && input.selectionEnd !== end) {
      input.setSelectionRange(end, end);
    }
  };

  return (
    <div className="relative mx-auto w-68">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>

      <div className="flex flex-wrap justify-center gap-4" aria-hidden="true">
        {Array.from({ length: CODE_LENGTH }, (_, index) => {
          const active = focused && index === activeIndex;

          return (
            <span
              className="flex size-14 items-center justify-center rounded-md border-[1.5px] border-primary-ring bg-primary-soft font-display text-2xl font-bold text-text transition-[border-color,box-shadow] duration-180 ease-out data-[filled=true]:bg-surface data-[active=true]:border-primary data-[active=true]:bg-surface data-[active=true]:ring-4 data-[active=true]:ring-primary-ring/45 motion-reduce:transition-none"
              data-filled={index < value.length}
              data-active={active}
              key={index}
            >
              {value[index] ??
                (active && (
                  <span className="h-6 w-0.5 animate-pulse rounded-full bg-primary motion-reduce:animate-none" />
                ))}
            </span>
          );
        })}
      </div>

      <input
        className="absolute inset-0 size-full cursor-text text-base opacity-0"
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="one-time-code"
        autoFocus
        value={value}
        readOnly={readOnly}
        onChange={handleChange}
        onSelect={handleSelect}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </div>
  );
};
