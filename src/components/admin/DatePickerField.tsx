"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { DayPicker } from "react-day-picker";
import { format, isValid, parse } from "date-fns";
import "react-day-picker/style.css";

type DatePickerFieldProps = {
  id: string;
  name: string;
  defaultValue?: string; // YYYY-MM-DD
  required?: boolean;
  placeholder?: string;
};

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

function fromIso(value: string): Date | undefined {
  if (!ISO_DATE.test(value)) return undefined;
  const parsed = parse(value, "yyyy-MM-dd", new Date());
  return isValid(parsed) ? parsed : undefined;
}

const calendarColours = {
  "--rdp-accent-color": "#176b45",
  "--rdp-accent-background-color": "#e9f6ee",
} as CSSProperties;

export function DatePickerField({
  id,
  name,
  defaultValue = "",
  required = false,
  placeholder = "Select a date",
}: DatePickerFieldProps) {
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const selected = fromIso(value);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!wrapperRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const today = format(new Date(), "yyyy-MM-dd");

  return (
    <div ref={wrapperRef} className="relative">
      <input type="hidden" name={name} value={value} data-required={required ? "true" : undefined} />

      <button
        type="button"
        id={id}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="mt-2 flex w-full items-center justify-between gap-3 rounded-lg border border-border bg-white px-3.5 py-3 text-left text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
      >
        <span className={selected ? "text-ink" : "text-ink-muted"}>
          {selected ? format(selected, "d MMM yyyy") : placeholder}
        </span>
        <span aria-hidden="true" className="text-ink-muted">▾</span>
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Choose a date"
          style={calendarColours}
          className="absolute left-0 z-50 mt-2 rounded-xl border border-border bg-white p-3 shadow-xl"
        >
          <DayPicker
            mode="single"
            selected={selected}
            defaultMonth={selected ?? new Date()}
            onSelect={(date) => {
              if (!date) return;
              setValue(format(date, "yyyy-MM-dd"));
              setOpen(false);
            }}
            captionLayout="dropdown"
            startMonth={new Date(2020, 0)}
            endMonth={new Date(2040, 11)}
          />

          <div className="mt-2 flex items-center justify-between border-t border-border pt-2 text-sm">
            <button
              type="button"
              onClick={() => {
                setValue(today);
                setOpen(false);
              }}
              className="font-medium text-primary hover:underline"
            >
              Today
            </button>
            {!required ? (
              <button
                type="button"
                onClick={() => {
                  setValue("");
                  setOpen(false);
                }}
                className="font-medium text-ink-muted hover:underline"
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
