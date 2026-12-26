"use client";

import { Input } from "@moritzbrantner/ui/components/stable/input";
import { useEffect, useId, useState } from "react";

/** A field that suggests names. It picks on a full name, or on Enter the first name that fits. */
export function FindRecord({
  label,
  placeholder,
  records,
  value = "",
  onPick,
}: {
  label: string;
  placeholder: string;
  records: readonly { id: string; label: string }[];
  /** The name to show until the visitor types. */
  value?: string;
  onPick: (id: string) => void;
}) {
  const [text, setText] = useState(value);
  useEffect(() => setText(value), [value]);
  const list = useId();
  const wanted = text.trim().toLowerCase();
  return (
    <form
      className="control"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const found =
          wanted &&
          (records.find(({ label }) => label.toLowerCase().startsWith(wanted)) ??
            records.find(({ label }) => label.toLowerCase().includes(wanted)));
        if (!found) return;
        setText(value && found.label);
        onPick(found.id);
      }}
    >
      <label htmlFor={`${list}-input`}>{label}</label>
      <Input
        id={`${list}-input`}
        list={list}
        value={text}
        placeholder={placeholder}
        autoComplete="off"
        onFocus={(event) => event.target.select()}
        onChange={(event) => {
          setText(event.target.value);
          const exact = event.target.value.trim().toLowerCase();
          const found = records.find(({ label }) => label.toLowerCase() === exact);
          if (found) onPick(found.id);
        }}
      />
      <datalist id={list}>
        {records.map(({ id, label }) => (
          <option key={id} value={label} />
        ))}
      </datalist>
    </form>
  );
}
