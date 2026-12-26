import type { SourceRecord } from "../lib/records";
import { External } from "./parts";

/** An open question with every position side by side. */
export function Dispute({ question, positions }: NonNullable<SourceRecord["dispute"]>) {
  return (
    <section className="band tint" aria-labelledby="dispute">
      <h2 id="dispute">{question}</h2>
      <ul className="records columns">
        {positions.map((position) => (
          <li key={position.claim}>
            <p>{position.claim}</p>
            <p className="quiet">
              {position.heldBy}. <External href={position.url} />
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
