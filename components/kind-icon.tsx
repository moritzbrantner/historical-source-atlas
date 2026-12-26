import {
  CalendarDays,
  Landmark,
  type LucideIcon,
  MapPin,
  ScrollText,
  User,
  Users,
} from "lucide-react";

import type { RecordKind } from "../lib/relations";

const icons: Record<RecordKind, LucideIcon> = {
  source: ScrollText,
  person: User,
  people: Users,
  place: MapPin,
  building: Landmark,
  event: CalendarDays,
};

/** What kind of record a name belongs to. The name of the kind stands beside it or in a list head. */
export function KindIcon({ kind, ...place }: { kind: RecordKind; x?: number; y?: number }) {
  const Icon = icons[kind];
  return <Icon className="kind" size={16} strokeWidth={2} aria-hidden="true" {...place} />;
}
