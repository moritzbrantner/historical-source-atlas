import type { SourceRecord } from "../lib/records";
import { t } from "../lib/text";
import { External } from "./parts";

export function Citations({ citations }: Pick<SourceRecord, "citations">) {
  return (
    <details>
      <summary>
        {t.source.citations} ({citations.length})
      </summary>
      <ul>
        {citations.map((citation) => (
          <li key={citation.url + citation.title}>
            <External href={citation.url}>{citation.title}</External>, {citation.publisher}.{" "}
            <span className="quiet">{citation.supports}</span>
          </li>
        ))}
      </ul>
    </details>
  );
}
