"use client";

import { useId, useState, type ChangeEvent, type SyntheticEvent } from "react";
import type { ICodeInputProps } from "@/interface/components/code-input/client/ICodeInputProps";

const CODE_LENGTH = 6;

const BOX_CLASSES =
  "flex size-14 items-center justify-center rounded-md border-[1.5px] border-primary-ring bg-primary-soft font-display text-2xl font-bold text-text transition-[border-color,box-shadow] duration-180 ease-out data-[filled=true]:bg-surface data-[active=true]:border-primary data-[active=true]:bg-surface data-[active=true]:ring-4 data-[active=true]:ring-primary-ring/45 motion-reduce:transition-none";

// Um campo só, transparente, por cima das seis caixas: colar, apagar e o preenchimento automático
// funcionam como em qualquer campo, e o leitor de tela encontra um campo em vez de seis.
export const CodeInput = ({ label, value, readOnly, onChange }: ICodeInputProps) => {
  const id = useId();
  const [focused, setFocused] = useState(false);
  const activeIndex = Math.min(value.length, CODE_LENGTH - 1);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    onChange(event.target.value.replace(/\D/g, "").slice(0, CODE_LENGTH));

  // O cursor não aparece, então ele fica sempre no fim.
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

      {/* 272px de largura: cabem quatro caixas por linha, e as duas últimas ficam centralizadas. */}
      <div className="flex flex-wrap justify-center gap-4" aria-hidden="true">
        {Array.from({ length: CODE_LENGTH }, (_, index) => {
          const active = focused && index === activeIndex;

          return (
            <span
              className={BOX_CLASSES}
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
