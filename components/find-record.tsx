"use client";

import { Input } from "@moritzbrantner/ui/components/stable/input";
import { useId, useState } from "react";

import { type Named, findNamed } from "../lib/find";
import { t } from "../lib/text";

/** A field that suggests names. It picks a suggestion at once, and what was typed on Enter. */
export function FindRecord({
  label,
  placeholder,
  records,
  value = "",
  onPick,
}: {
  label: string;
  placeholder: string;
  records: readonly Named[];
  /** The name to show until the visitor types. */
  value?: string;
  onPick: (id: string) => void;
}) {
  /** Null while the visitor is not typing, so a late answer to a choice cannot replace new text. */
  const [typed, setTyped] = useState<string | null>(null);
  const text = typed ?? value;
  const [missed, setMissed] = useState(false);
  const list = useId();
  function pick(record: Named) {
    setTyped(null);
    onPick(record.id);
  }
  return (
    <form
      className="control"
      role="search"
      onSubmit={(event) => {
        event.preventDefault();
        const found = findNamed(records, text);
        setMissed(!found && text.trim() !== "");
        if (found) pick(found);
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
        onBlur={() => {
          // The field names what is shown, so a name that led nowhere does not stay.
          setTyped(null);
          setMissed(false);
        }}
        onChange={(event) => {
          setTyped(event.target.value);
          setMissed(false);
          // Only a suggestion comes in one piece; typing "Uruk" must not stop at "Ur".
          const { inputType } = event.nativeEvent as InputEvent;
          if (inputType && inputType !== "insertReplacementText") return;
          const found = records.find(({ label }) => label === event.target.value);
          if (found) pick(found);
        }}
      />
      <span className="missed" role="status">
        {missed && t.find.none}
      </span>
      <datalist id={list}>
        {records.map(({ id, label }) => (
          <option key={id} value={label} />
        ))}
      </datalist>
    </form>
  );
}
