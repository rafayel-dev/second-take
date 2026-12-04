"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  id: string;
  label: string;
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  className?: string;
}

export function Select({
  id,
  label,
  value,
  options,
  onChange,
  className = "",
}: SelectProps) {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const labelId = useId();
  const listboxId = useId();

  const selectedIndex = options.findIndex((opt) => opt.value === value);
  const selectedOption = options[selectedIndex] ?? options[0];

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, [open]);

  const openMenu = (initialIndex?: number) => {
    setHighlightedIndex(
      initialIndex ?? (selectedIndex >= 0 ? selectedIndex : 0)
    );
    setOpen(true);
  };

  const selectOption = (nextValue: string) => {
    setOpen(false);
    if (nextValue !== value) {
      onChange(nextValue);
    }
    triggerRef.current?.focus();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (!open) {
      if (
        event.key === "ArrowDown" ||
        event.key === "ArrowUp" ||
        event.key === "Enter" ||
        event.key === " "
      ) {
        event.preventDefault();
        openMenu();
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        setHighlightedIndex((prev) => (prev + 1) % options.length);
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        setHighlightedIndex(
          (prev) => (prev - 1 + options.length) % options.length
        );
        break;
      }
      case "Home": {
        event.preventDefault();
        setHighlightedIndex(0);
        break;
      }
      case "End": {
        event.preventDefault();
        setHighlightedIndex(options.length - 1);
        break;
      }
      case "Enter":
      case " ": {
        event.preventDefault();
        const target = options[highlightedIndex];
        if (target) {
          selectOption(target.value);
        }
        break;
      }
      case "Escape": {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
        break;
      }
      case "Tab": {
        setOpen(false);
        break;
      }
    }
  };

  return (
    <div ref={containerRef} className={`relative flex flex-col ${className}`}>
      <label
        id={labelId}
        htmlFor={id}
        onClick={() => triggerRef.current?.focus()}
        className="mb-1.5 cursor-pointer text-[12px] font-normal text-ink-secondary"
      >
        {label}
      </label>

      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-labelledby={`${labelId} ${id}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={
          open && highlightedIndex >= 0
            ? `${id}-option-${highlightedIndex}`
            : undefined
        }
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`focus-ring flex h-[42px] w-full cursor-pointer items-center justify-between gap-2 rounded-[4px] border bg-surface px-3.5 text-left text-[14px] text-ink transition-colors ${
          open
            ? "border-ink-secondary"
            : "border-rule hover:border-ink-secondary"
        }`}
      >
        <span className="truncate">{selectedOption?.label ?? ""}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-ink-secondary transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          id={listboxId}
          role="listbox"
          aria-labelledby={labelId}
          className="animate-dropdown-in absolute left-0 right-0 top-full z-30 mt-1.5 max-h-64 overflow-y-auto rounded-[4px] border border-rule bg-surface py-1 shadow-[0_12px_28px_-8px_rgba(36,33,31,0.14)]"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            const isHighlighted = index === highlightedIndex;

            return (
              <li
                key={option.value}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                onMouseEnter={() => setHighlightedIndex(index)}
                onMouseDown={(event) => {
                  event.preventDefault();
                  selectOption(option.value);
                }}
                className={`flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2 text-[14px] transition-colors ${
                  isHighlighted ? "bg-surface-muted" : ""
                } ${isSelected ? "font-medium text-accent" : "text-ink"}`}
              >
                <span className="truncate">{option.label}</span>
                {isSelected && (
                  <Check
                    className="h-3.5 w-3.5 shrink-0 text-accent"
                    aria-hidden="true"
                  />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
