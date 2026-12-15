"use client";

import { ChevronDown, Globe2, Layers3, Map, Mountain, Satellite } from "lucide-react";
import { useState, type ComponentType } from "react";
import type { BaseMapLayer } from "@/types/baseMap";

const options: Array<{ id: BaseMapLayer; label: string; icon: ComponentType<{ className?: string }> }> = [
  { id: "default", label: "Liberty", icon: Map },
  { id: "topographic", label: "Topographic", icon: Layers3 },
  { id: "terrain", label: "Terrain", icon: Mountain },
  { id: "satellite", label: "Satellite", icon: Satellite },
  { id: "global", label: "Global", icon: Globe2 },
];

export default function BaseLayerPicker({ active, blend, onBlendChange, open, onOpenChange, onChange }: { active: BaseMapLayer; blend: number; onBlendChange: (blend: number) => void; open?: boolean; onOpenChange?: (open: boolean) => void; onChange: (layer: BaseMapLayer) => void }) {
  const [internalOpen, setInternalOpen] = useState(false);
  const expanded = open ?? internalOpen;
  const setExpanded = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const isNgiLayer = active === "topographic" || active === "satellite";
  const activeOption = options.find((option) => option.id === active) ?? options[0];
  const ActiveIcon = activeOption.icon;
  return (
    <div className="absolute right-3 top-3 z-30">
      <button onClick={() => setExpanded(!expanded)} aria-expanded={expanded} className="flex h-10 items-center gap-2 rounded-xl border border-white/[0.1] bg-[#041421]/92 px-3 text-[9px] font-semibold text-white shadow-xl backdrop-blur-xl">
        <ActiveIcon className="size-3.5 text-[#86b9b0]" /> {isNgiLayer && blend > 0 && blend < 100 ? `Topo + aerial · ${blend}%` : activeOption.label}<ChevronDown className={`size-3 text-[#d0d6d6]/45 transition ${expanded ? "rotate-180" : ""}`} />
      </button>
      {expanded && <div className="absolute right-0 top-12 grid w-44 gap-1 rounded-xl border border-white/[0.1] bg-[#041421]/96 p-1.5 shadow-2xl backdrop-blur-xl">
        {options.map(({ id, label, icon: Icon }) => {
          return <button key={id} onClick={() => { onChange(id); setExpanded(false); }} title={id === "satellite" ? "NGI aerial imagery" : label} className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-left text-[9px] font-semibold transition ${active === id ? "bg-[#86b9b0] text-[#041421]" : "text-[#d0d6d6]/55 hover:bg-white/[0.05] hover:text-white"}`}><Icon className="size-3.5" />{label}</button>;
        })}
        {isNgiLayer && <div className="mt-1 border-t border-white/[0.08] px-2 py-3">
          <div className="flex items-center justify-between text-[8px] font-semibold text-[#d0d6d6]/65"><span>Topo ↔ aerial</span><span>{blend}% aerial</span></div>
          <input type="range" min={0} max={100} step={1} value={blend} aria-label="Blend NGI topographic map with aerial imagery" aria-valuetext={`${100 - blend}% topographic, ${blend}% aerial`} onChange={(event) => onBlendChange(Number(event.target.value))} className="mt-3 h-1.5 w-full cursor-pointer accent-[#86b9b0]" />
          <div className="mt-1 flex justify-between text-[7px] text-[#d0d6d6]/35"><span>Topographic</span><span>Aerial</span></div>
        </div>}
      </div>}
    </div>
  );
}
