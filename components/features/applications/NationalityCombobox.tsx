"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { filterNationalities } from "@/lib/applications/nationalities";
import { applicationCopy } from "@/lib/copy/applications";

type Option = { code: string; label: string };

type Props = {
  name: string;
  label: string;
  options: readonly Option[];
  required?: boolean;
  error?: string;
  defaultValue?: string;
};

export function NationalityCombobox({ name, label, options, required, error, defaultValue = "" }: Props) {
  const listId = useId();
  const errorId = `${name}-error`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState(() => options.find((o) => o.code === defaultValue)?.label ?? "");
  const [selected, setSelected] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const matches = useMemo(() => filterNationalities(options, query), [options, query]);

  useEffect(() => {
    function onPointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  function choose(option: Option) {
    setSelected(option.code);
    setQuery(option.label);
    setOpen(false);
  }

  function syncExactOrRestore() {
    const exact = options.find((o) => o.label.toLowerCase() === query.trim().toLowerCase());
    if (exact) {
      setSelected(exact.code);
      setQuery(exact.label);
      return;
    }
    const current = options.find((o) => o.code === selected);
    if (current) setQuery(current.label);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActiveIndex((index) => Math.min(index + 1, Math.max(matches.length - 1, 0)));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((index) => Math.max(index - 1, 0));
      return;
    }
    if (event.key === "Enter" && open) {
      event.preventDefault();
      const option = matches[activeIndex];
      if (option) choose(option);
      return;
    }
    if (event.key === "Escape") setOpen(false);
  }

  return (
    <div className="grid gap-2" ref={rootRef}>
      <label htmlFor={name} className="text-sm font-medium">
        {label}
      </label>
      <input type="hidden" name={name} value={selected} />
      <input
        id={name}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={listId}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={`input input-bordered w-full ${error ? "input-error" : ""}`}
        placeholder={applicationCopy.form.nationalityPlaceholder}
        value={query}
        onChange={(event) => {
          setQuery(event.target.value);
          setSelected("");
          setOpen(true);
          setActiveIndex(0);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={onKeyDown}
        onBlur={syncExactOrRestore}
      />
      {open ? (
        <ul
          id={listId}
          role="listbox"
          className="menu max-h-60 overflow-auto rounded-box border border-base-300 bg-base-100 p-1 shadow"
        >
          {matches.length === 0 ? (
            <li className="px-3 py-2 text-sm text-base-content/70">{applicationCopy.form.nationalityEmpty}</li>
          ) : (
            matches.map((option, index) => (
              <li key={option.code} role="option" aria-selected={selected === option.code || index === activeIndex}>
                <button
                  type="button"
                  className={index === activeIndex ? "active" : ""}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => choose(option)}
                >
                  {option.label}
                </button>
              </li>
            ))
          )}
        </ul>
      ) : null}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : null}
    </div>
  );
}
