import { feature } from "topojson-client";
import type { GeometryCollection, Topology } from "topojson-specification";

import data from "../data/land.json";

const topology = data as unknown as Topology<{ land: GeometryCollection }>;
/** Coastlines from Natural Earth. */
export const land = feature(topology, topology.objects.land);
