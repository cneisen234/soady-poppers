"use client";

import { FilterBox } from "./form";

/** The bar of links to a page's parts, as a dropdown for phones. */
export default function JumpBox({ parts }: { parts: { id: string; label: string }[] }) {
  return <FilterBox label="Jump to a menu section" none="Jump to a section…" value="" options={parts.map((p) => ({ value: p.id, label: p.label }))} onChange={(id) => document.getElementById(id)?.scrollIntoView()} />;
}
