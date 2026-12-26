"use client";

import { Button } from "@moritzbrantner/ui/components/stable/button";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";

import { host } from "../lib/site";

export function External({ href, children }: { href: string; children?: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children ?? host(href)}
    </a>
  );
}

export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <header className="intro">
      <h1>{title}</h1>
      <p>{children}</p>
    </header>
  );
}

/** A row of buttons of which one is on. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onPick,
}: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T | null;
  onPick: (value: T) => void;
}) {
  return (
    <div className="choice" role="group" aria-label={label}>
      {options.map((option) => (
        <Button
          key={option.value}
          type="button"
          variant={option.value === value ? "default" : "outline"}
          aria-pressed={option.value === value}
          onClick={() => onPick(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

export function Figures({
  items,
}: {
  items: readonly (readonly [value: string, label: string])[];
}) {
  return (
    <div className="figures" role="status">
      {items.map(([value, label]) => (
        <p key={label}>
          <b>{value}</b> {label}
        </p>
      ))}
    </div>
  );
}

export function Legend({ items }: { items: readonly (readonly [mark: string, label: string])[] }) {
  return (
    <ul className="legend">
      {items.map(([mark, label]) => (
        <li key={label}>
          <i className={mark} aria-hidden="true" />
          {label}
        </li>
      ))}
    </ul>
  );
}

/** Width of an element, or null before the first measurement. */
export function useWidth<T extends Element>() {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState<number | null>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setWidth(Math.round(entry!.contentRect.width)),
    );
    observer.observe(ref.current!);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Brings the answer to a choice into view if the chart has pushed it off the screen. */
export function reveal(answer: HTMLElement | null) {
  if (!answer) return;
  const { top, bottom } = answer.getBoundingClientRect();
  if (bottom < 80 || top > innerHeight - 80) answer.scrollIntoView();
}

/** The left and right arrow keys move along a row of marks that is one keyboard stop. */
export function moveAlong({ currentTarget, key }: KeyboardEvent<HTMLButtonElement>) {
  const next =
    key === "ArrowRight"
      ? currentTarget.nextElementSibling
      : key === "ArrowLeft"
        ? currentTarget.previousElementSibling
        : null;
  if (next instanceof HTMLButtonElement) next.focus();
}

/**
 * One tooltip for the whole site: any element with `data-tip` shows it under the pointer
 * or on keyboard focus. The charts have hundreds of marks, too many for a component each.
 */
export function TipLayer() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const tip = ref.current!;
    const hide = () => (tip.hidden = true);
    const show = (text: string, x: number, y: number) => {
      tip.textContent = text;
      tip.hidden = false;
      const box = tip.getBoundingClientRect();
      tip.style.left = `${Math.max(6, Math.min(innerWidth - box.width - 6, x + 14))}px`;
      tip.style.top = `${y + box.height + 24 > innerHeight ? y - box.height - 12 : y + 18}px`;
    };
    const target = (event: Event) =>
      event.target instanceof Element ? event.target.closest<HTMLElement>("[data-tip]") : null;
    const onPointer = (event: PointerEvent) => {
      const text = target(event)?.dataset.tip;
      if (text) show(text, event.clientX, event.clientY);
      else hide();
    };
    const onFocus = (event: FocusEvent) => {
      const element = target(event);
      if (!element?.matches(":focus-visible")) return hide();
      const box = element.getBoundingClientRect();
      show(element.dataset.tip!, box.left, box.bottom);
    };
    document.addEventListener("pointermove", onPointer);
    document.addEventListener("focusin", onFocus);
    document.addEventListener("scroll", hide, { passive: true, capture: true });
    return () => {
      document.removeEventListener("pointermove", onPointer);
      document.removeEventListener("focusin", onFocus);
      document.removeEventListener("scroll", hide, { capture: true });
    };
  }, []);
  // Every mark also has the text as its accessible name, so the tooltip itself stays silent.
  return <div ref={ref} className="tip" aria-hidden="true" hidden />;
}
