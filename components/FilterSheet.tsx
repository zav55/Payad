"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { ListPicker, type ListOption } from "@/components/ui/InlinePicker";
import { ExpandRow } from "@/components/ui/Row";
import { Sheet, SheetBar } from "@/components/ui/Sheet";

export interface FilterGroup {
  key: string;
  label: string;
  icon: React.ReactNode;
  options: ListOption[];
  single?: boolean;
}

export type FilterValue = Record<string, string[]>;

export function activeFilterCount(v: FilterValue) {
  return Object.values(v).filter((x) => x.length).length;
}

/** Filters (inspiration 1): rows that expand inline pickers, "Reset all" + "Show N". */
export function FilterSheet({
  open,
  onClose,
  groups,
  value,
  onChange,
  count,
}: {
  open: boolean;
  onClose: () => void;
  groups: FilterGroup[];
  value: FilterValue;
  onChange: (v: FilterValue) => void;
  count: number;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const summary = (g: FilterGroup) => {
    const sel = value[g.key] ?? [];
    if (!sel.length) return <span className="text-mute">All</span>;
    if (sel.length === 1) return g.options.find((o) => o.value === sel[0])?.label;
    return `${sel.length} selected`;
  };
  const toggle = (g: FilterGroup, v: string) => {
    const sel = value[g.key] ?? [];
    const next = g.single ? (sel[0] === v ? [] : [v]) : sel.includes(v) ? sel.filter((x) => x !== v) : [...sel, v];
    onChange({ ...value, [g.key]: next });
  };
  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Filters"
      footer={
        <SheetBar
          left={
            <Button variant="ghost" onClick={() => onChange({})}>
              Reset all
            </Button>
          }
          right={
            <Button block onClick={onClose}>
              Show {count}
            </Button>
          }
        />
      }
    >
      <div className="space-y-2">
        {groups.map((g) => (
          <ExpandRow key={g.key} icon={g.icon} label={g.label} value={summary(g)} open={expanded === g.key} onToggle={() => setExpanded(expanded === g.key ? null : g.key)}>
            <ListPicker options={g.options} value={value[g.key] ?? []} multi={!g.single} searchable={g.options.length > 8} onChange={(v) => toggle(g, v)} />
          </ExpandRow>
        ))}
      </div>
    </Sheet>
  );
}
