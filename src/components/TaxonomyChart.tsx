import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  LayoutGrid, 
  List, 
  Percent, 
  Bird, 
  Bug, 
  PawPrint, 
  TreePine, 
  Flame, 
  Compass,
  PieChart,
  Layers
} from "lucide-react";
import { TaxonomyGroupCount } from "../types";
import { Language, translations } from "../lib/i18n";

interface TaxonomyChartProps {
  taxonomy: TaxonomyGroupCount;
  totalFiltered: number;
  lang: Language;
}

interface TreemapNode {
  name: string;
  count: number;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
}

export default function TaxonomyChart({ taxonomy, totalFiltered, lang }: TaxonomyChartProps) {
  const t = translations[lang] || translations.id;

  // Turn taxonomy grouping object into sorted list of key-value pairs
  const sortedGroups = Object.entries(taxonomy)
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count);

  const maxCount = sortedGroups.length > 0 ? sortedGroups[0].count : 1;

  // View state: 'bar' | 'donut' | 'treemap' | 'grid' | 'percentage'
  const [viewMode, setViewMode] = useState<"bar" | "donut" | "treemap" | "grid" | "percentage">("bar");

  // Selection/Hover index state for charts (e.g., donut or treemap)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Let's map beautiful taxonomic colors
  const getGroupColor = (name: string): string => {
    const n = name.toLowerCase();
    if (n.includes("aves") || n.includes("bird")) return "sky";
    if (n.includes("mammalia") || n.includes("mammal")) return "indigo";
    if (n.includes("insecta") || n.includes("insect")) return "amber";
    if (n.includes("plantae") || n.includes("magnoliopsida") || n.includes("liliopsida")) return "emerald";
    if (n.includes("fungi") || n.includes("agaricomycetes")) return "rose";
    if (n.includes("amphibia")) return "teal";
    if (n.includes("reptilia")) return "orange";
    return "slate";
  };

  // Helper color classes mapping
  const getColorClasses = (colorName: string) => {
    switch (colorName) {
      case "sky":
        return {
          bg: "bg-sky-500",
          bgLight: "bg-sky-50/70",
          text: "text-sky-700",
          border: "border-sky-200",
          solid: "#0ea5e9"
        };
      case "indigo":
        return {
          bg: "bg-indigo-500",
          bgLight: "bg-indigo-50/70",
          text: "text-indigo-700",
          border: "border-indigo-200",
          solid: "#6366f1"
        };
      case "amber":
        return {
          bg: "bg-amber-500",
          bgLight: "bg-amber-50/70",
          text: "text-amber-700",
          border: "border-amber-200",
          solid: "#f59e0b"
        };
      case "emerald":
        return {
          bg: "bg-emerald-500",
          bgLight: "bg-emerald-50/70",
          text: "text-emerald-700",
          border: "border-emerald-200",
          solid: "#10b981"
        };
      case "rose":
        return {
          bg: "bg-rose-500",
          bgLight: "bg-rose-50/70",
          text: "text-rose-700",
          border: "border-rose-200",
          solid: "#f43f5e"
        };
      case "teal":
        return {
          bg: "bg-teal-500",
          bgLight: "bg-teal-50/70",
          text: "text-teal-700",
          border: "border-teal-200",
          solid: "#14b8a6"
        };
      case "orange":
        return {
          bg: "bg-orange-500",
          bgLight: "bg-orange-50/70",
          text: "text-orange-700",
          border: "border-orange-200",
          solid: "#f97316"
        };
      default:
        return {
          bg: "bg-slate-500",
          bgLight: "bg-slate-50/70",
          text: "text-slate-700",
          border: "border-slate-200",
          solid: "#64748b"
        };
    }
  };

  // Icon selector based on taxonomy class name
  const renderClassIcon = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes("aves") || n.includes("bird")) return <Bird className="w-4 h-4 text-sky-600" />;
    if (n.includes("mammalia") || n.includes("mammal")) return <PawPrint className="w-4 h-4 text-indigo-600" />;
    if (n.includes("insecta") || n.includes("insect")) return <Bug className="w-4 h-4 text-amber-600" />;
    if (n.includes("plantae") || n.includes("magnoliopsida") || n.includes("liliopsida")) return <TreePine className="w-4 h-4 text-emerald-600" />;
    if (n.includes("fungi") || n.includes("agaricomycetes")) return <Flame className="w-4 h-4 text-rose-600" />;
    return <Compass className="w-4 h-4 text-slate-600" />;
  };

  // Binary-partitioning Tree Map Layout Algorithm (Outputs positions in 0-100% ranges)
  const generateTreemap = (
    data: { name: string; count: number }[],
    width: number,
    height: number
  ): TreemapNode[] => {
    const nodes: TreemapNode[] = [];
    const total = data.reduce((acc, d) => acc + d.count, 0);
    
    function partition(
      items: { name: string; count: number }[],
      x: number,
      y: number,
      w: number,
      h: number
    ) {
      if (items.length === 0) return;
      if (items.length === 1) {
        nodes.push({
          ...items[0],
          x,
          y,
          width: w,
          height: h,
          color: getGroupColor(items[0].name)
        });
        return;
      }
      
      let splitIdx = 1;
      let minDiff = Infinity;
      const subTotal = items.reduce((acc, d) => acc + d.count, 0);
      let leftSum = 0;
      
      for (let i = 0; i < items.length - 1; i++) {
        leftSum += items[i].count;
        const rightSum = subTotal - leftSum;
        const diff = Math.abs(leftSum - rightSum);
        if (diff < minDiff) {
          minDiff = diff;
          splitIdx = i + 1;
        }
      }
      
      const leftItems = items.slice(0, splitIdx);
      const rightItems = items.slice(splitIdx);
      
      const leftSumFinal = leftItems.reduce((acc, d) => acc + d.count, 0);
      const leftRatio = leftSumFinal / subTotal;
      
      if (w > h) {
        const wLeft = w * leftRatio;
        partition(leftItems, x, y, wLeft, h);
        partition(rightItems, x + wLeft, y, w - wLeft, h);
      } else {
        const hTop = h * leftRatio;
        partition(leftItems, x, y, w, hTop);
        partition(rightItems, x, y + hTop, w, h - hTop);
      }
    }
    
    partition(data, 0, 0, width, height);
    return nodes;
  };

  // Total records within the chart list
  const sumCount = sortedGroups.reduce((acc, d) => acc + d.count, 0);

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm flex flex-col gap-4" id="taxonomy-chart-box">
      
      {/* Chart Headers & Mode Switch Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-50 pb-3">
        <div>
          <h3 className="font-display font-semibold text-slate-800 text-sm uppercase tracking-wider">
            {t.taxTitle}
          </h3>
          <p className="text-[11px] text-slate-400 mt-0.5 font-sans">
            {t.taxSubtitle(sortedGroups.length)}
          </p>
        </div>

        {/* Dynamic & Varied Toggle Buttons */}
        <div className="flex items-center gap-1 bg-slate-50 p-1 rounded-lg border border-slate-100 self-start flex-wrap">
          <button
            onClick={() => setViewMode("bar")}
            className={`p-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1 text-[11px] font-semibold ${
              viewMode === "bar" 
                ? "bg-white text-blue-600 shadow-xs border border-slate-200/55" 
                : "text-slate-400 hover:text-slate-600"
            }`}
            title="Diagram Bar"
          >
            <List className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.barTab}</span>
          </button>

          <button
            onClick={() => setViewMode("donut")}
            className={`p-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1 text-[11px] font-semibold ${
              viewMode === "donut" 
                ? "bg-white text-blue-600 shadow-xs border border-slate-200/55" 
                : "text-slate-400 hover:text-slate-600"
            }`}
            title="Diagram Donut"
          >
            <PieChart className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.donutTab}</span>
          </button>

          <button
            onClick={() => setViewMode("treemap")}
            className={`p-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1 text-[11px] font-semibold ${
              viewMode === "treemap" 
                ? "bg-white text-blue-600 shadow-xs border border-slate-200/55" 
                : "text-slate-400 hover:text-slate-600"
            }`}
            title="Tree Map"
          >
            <Layers className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.treemapTab}</span>
          </button>

          <button
            onClick={() => setViewMode("grid")}
            className={`p-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1 text-[11px] font-semibold ${
              viewMode === "grid" 
                ? "bg-white text-blue-600 shadow-xs border border-slate-200/55" 
                : "text-slate-400 hover:text-slate-600"
            }`}
            title="Bento Grid"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.bentoTab}</span>
          </button>

          <button
            onClick={() => setViewMode("percentage")}
            className={`p-1.5 rounded-md transition-all cursor-pointer flex items-center gap-1 text-[11px] font-semibold ${
              viewMode === "percentage" 
                ? "bg-white text-blue-600 shadow-xs border border-slate-200/55" 
                : "text-slate-400 hover:text-slate-600"
            }`}
            title="Stat Proporsi"
          >
            <Percent className="w-3.5 h-3.5" />
            <span className="hidden md:inline">{t.propTab}</span>
          </button>
        </div>
      </div>

      {sortedGroups.length === 0 ? (
        <div className="h-40 border border-dashed border-slate-100 rounded-lg flex items-center justify-center text-xs text-slate-400 font-sans">
          {t.noTaxData}
        </div>
      ) : (
        <div className="overflow-visible">
          
          {/* MODE 1: BAR PROGRESSIVE CHART LIST */}
          {viewMode === "bar" && (
            <div className="flex flex-col gap-3.5 max-h-64 overflow-y-auto pr-1">
              {sortedGroups.map((group, idx) => {
                const widthPercentage = (group.count / maxCount) * 100;
                const pctOfTotal = totalFiltered > 0 ? ((group.count / totalFiltered) * 100).toFixed(1) : "0";
                const clrName = getGroupColor(group.name);

                // Build background class safely
                const bgDotColor = 
                  clrName === "sky" ? "bg-sky-500" :
                  clrName === "indigo" ? "bg-indigo-500" :
                  clrName === "amber" ? "bg-amber-500" :
                  clrName === "emerald" ? "bg-emerald-500" :
                  clrName === "rose" ? "bg-rose-500" :
                  clrName === "teal" ? "bg-teal-500" :
                  clrName === "orange" ? "bg-orange-500" : "bg-slate-400";

                return (
                  <div key={group.name} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-700 font-sans">
                      <div className="flex items-center gap-2 font-medium">
                        <span className={`w-2 h-2 rounded-full ${bgDotColor}`} />
                        <span className="truncate max-w-[170px] font-semibold text-slate-800 tracking-tight">{group.name}</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-slate-500 font-medium">
                        <span className="font-bold text-slate-700">{group.count}</span>
                        <span className="text-[10px] text-slate-400">({pctOfTotal}%)</span>
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="w-full bg-slate-50 h-2 rounded-full overflow-hidden border border-slate-100/50">
                      <motion.div
                        className={`h-full rounded-full ${bgDotColor}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${widthPercentage}%` }}
                        transition={{ duration: 0.5, delay: idx * 0.04 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* MODE 2: NEW DONUT CHART VISUALIZATION */}
          {viewMode === "donut" && (() => {
            const radius = 50;
            const strokeWidth = 16;
            const circumference = 2 * Math.PI * radius; // ~314.159
            let cumulativePercent = 0;

            const selectedItem = hoveredIndex !== null ? sortedGroups[hoveredIndex] : sortedGroups[0];
            const currentName = hoveredIndex !== null ? selectedItem.name : t.totalData;
            const currentCount = hoveredIndex !== null ? selectedItem.count : sumCount;
            const currentPct = sumCount > 0 ? ((currentCount / sumCount) * 100).toFixed(1) : "0";

            return (
              <div className="flex flex-col md:flex-row items-center justify-around gap-6 py-2">
                
                {/* Donut SVG Area */}
                <div className="relative w-48 h-48 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 120 120">
                    <circle
                      cx="60"
                      cy="60"
                      r={radius}
                      fill="transparent"
                      stroke="#f1f5f9"
                      strokeWidth={strokeWidth}
                    />

                    {sortedGroups.map((group, idx) => {
                      const fraction = group.count / sumCount;
                      const segmentLength = fraction * circumference;
                      const offset = circumference - (cumulativePercent * circumference);
                      cumulativePercent += fraction;

                      const clr = getGroupColor(group.name);
                      const hexColor = getColorClasses(clr).solid;

                      return (
                        <motion.circle
                          key={group.name}
                          cx="60"
                          cy="60"
                          r={radius}
                          fill="transparent"
                          stroke={hexColor}
                          strokeWidth={strokeWidth + (hoveredIndex === idx ? 3 : 0)}
                          strokeDasharray={`${segmentLength} ${circumference}`}
                          strokeDashoffset={offset}
                          strokeLinecap="butt"
                          className="cursor-pointer transition-all duration-200"
                          style={{ transformOrigin: "60px 60px" }}
                          onMouseEnter={() => setHoveredIndex(idx)}
                          onMouseLeave={() => setHoveredIndex(null)}
                          animate={{
                            strokeWidth: hoveredIndex === idx ? strokeWidth + 3.5 : strokeWidth
                          }}
                        />
                      );
                    })}
                  </svg>

                  {/* Absolute core metrics box inside the donut */}
                  <div className="absolute flex flex-col items-center justify-center text-center p-2 max-w-[110px] pointer-events-none">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 truncate w-24">
                      {currentName}
                    </span>
                    <span className="font-sans font-black text-lg text-slate-800 leading-none my-0.5">
                      {currentCount}
                    </span>
                    <span className="font-mono text-[9px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full mt-0.5">
                      {currentPct}%
                    </span>
                  </div>
                </div>

                {/* Donut Segment Legend */}
                <div className="flex flex-col gap-1.5 w-full max-h-56 overflow-y-auto pr-1">
                  {sortedGroups.map((group, idx) => {
                    const pctOfTotal = sumCount > 0 ? ((group.count / sumCount) * 100).toFixed(1) : "0";
                    const clr = getGroupColor(group.name);
                    const classInfo = getColorClasses(clr);

                    return (
                      <div
                        key={group.name}
                        className={`flex items-center justify-between p-1.5 rounded-md transition-all cursor-pointer border ${
                          hoveredIndex === idx 
                            ? "bg-slate-50 border-slate-200 shadow-2xs font-semibold" 
                            : "border-transparent hover:bg-slate-50/50"
                        }`}
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-xs`} style={{ backgroundColor: classInfo.solid }} />
                          <span className="text-xs text-slate-700 truncate max-w-[125px] font-medium">{group.name}</span>
                        </div>
                        <div className="flex items-center gap-1 font-mono text-[11px] text-slate-500 font-medium">
                          <span className="text-slate-800 font-bold">{group.count}</span>
                          <span>({pctOfTotal}%)</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            );
          })()}

          {/* MODE 3: NEW MAP TREE REPRESENTATION (SQUARIFIED TREEMAP BINARY PARTITION) */}
          {viewMode === "treemap" && (() => {
            const nodes = generateTreemap(sortedGroups, 100, 100);

            return (
              <div className="flex flex-col gap-3">
                {/* Treemap stage bounding scale box */}
                <div className="relative w-full h-64 bg-slate-50 border border-slate-100 rounded-xl overflow-hidden p-0.5 shadow-2xs">
                  {nodes.map((node, idx) => {
                    const clr = node.color;
                    const classInfo = getColorClasses(clr);
                    const isTooSmall = node.width < 12 || node.height < 12;

                    return (
                      <motion.div
                        key={node.name}
                        className={`absolute rounded-lg border p-2 flex flex-col justify-between overflow-hidden shadow-2xs hover:shadow-xs transition-shadow cursor-pointer ${classInfo.bgLight} ${classInfo.border}`}
                        style={{
                          left: `${node.x}%`,
                          top: `${node.y}%`,
                          width: `calc(${node.width}% - 3px)`,
                          height: `calc(${node.height}% - 3px)`,
                          margin: "1.5px"
                        }}
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.35, delay: idx * 0.02 }}
                        onMouseEnter={() => setHoveredIndex(idx)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      >
                        {/* Upper icon tag */}
                        <div className="flex items-center justify-between w-full">
                          {!isTooSmall && renderClassIcon(node.name)}
                          <span className="font-mono text-[9px] font-bold text-slate-400">
                            {sumCount > 0 ? ((node.count / sumCount) * 100).toFixed(0) : 0}%
                          </span>
                        </div>

                        {/* Text and stats label */}
                        <div className="flex flex-col overflow-hidden max-w-full">
                          {!isTooSmall && (
                            <span className="text-slate-800 font-sans font-bold text-[11px] leading-tight truncate">
                              {node.name}
                            </span>
                          )}
                          <span className="font-mono font-black text-xs text-slate-700">
                            {node.count}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>

                {/* Selected active item display panel */}
                <div className="bg-slate-50 rounded-lg p-2.5 border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono font-bold text-slate-400 uppercase">{t.highlightLabel}</span>
                    {hoveredIndex !== null ? (
                      <div className="flex items-center gap-2">
                        {renderClassIcon(sortedGroups[hoveredIndex].name)}
                        <span className="text-xs font-bold text-slate-700 font-sans">
                          {sortedGroups[hoveredIndex].name}
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-slate-500 font-sans">{t.highlightPrompt}</span>
                    )}
                  </div>
                  {hoveredIndex !== null && (
                    <div className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                      {sortedGroups[hoveredIndex].count} {t.recordsSuffix} ({sumCount > 0 ? ((sortedGroups[hoveredIndex].count / sumCount) * 100).toFixed(1) : 0}%)
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {/* MODE 4: BENTO GRID INTERACTIVE METRIC CARDS */}
          {viewMode === "grid" && (
            <div className="grid grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
              {sortedGroups.map((group, idx) => {
                const pctOfTotal = totalFiltered > 0 ? ((group.count / totalFiltered) * 100).toFixed(1) : "0";
                const clrName = getGroupColor(group.name);

                const cardBg = 
                  clrName === "sky" ? "bg-sky-50/50 border-sky-100 text-sky-900" :
                  clrName === "indigo" ? "bg-indigo-50/50 border-indigo-100 text-indigo-900" :
                  clrName === "amber" ? "bg-amber-50/50 border-amber-100 text-amber-900" :
                  clrName === "emerald" ? "bg-emerald-50/50 border-emerald-100 text-emerald-950" :
                  clrName === "rose" ? "bg-rose-50/50 border-rose-100 text-rose-900" :
                  clrName === "teal" ? "bg-teal-50/50 border-teal-100 text-teal-900" :
                  clrName === "orange" ? "bg-orange-50/50 border-orange-100 text-orange-900" : "bg-slate-50 border-slate-100 text-slate-900";

                return (
                  <motion.div
                    key={group.name}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, delay: idx * 0.03 }}
                    className={`p-3 rounded-xl border flex flex-col justify-between gap-1 shadow-2xs ${cardBg}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[9px] font-bold uppercase tracking-widest text-slate-400">Class</span>
                      <div className="p-1 bg-white rounded-md shadow-xs flex-shrink-0">
                        {renderClassIcon(group.name)}
                      </div>
                    </div>
                    <div>
                      <div className="font-sans font-bold text-xs truncate max-w-[130px] leading-tight text-slate-800" title={group.name}>
                        {group.name}
                      </div>
                      <div className="flex items-baseline gap-1.5 mt-1">
                        <span className="font-mono text-base font-black tracking-tight text-slate-800">{group.count}</span>
                        <span className="text-[10px] text-slate-400 font-mono tracking-tight font-medium">
                          ({pctOfTotal}%)
                        </span>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

          {/* MODE 5: STAT PROPORSI LIST CARDS */}
          {viewMode === "percentage" && (
            <div className="flex flex-col gap-2 max-h-68 overflow-y-auto pr-1">
              {sortedGroups.map((group, idx) => {
                const pctOfTotal = totalFiltered > 0 ? ((group.count / totalFiltered) * 100).toFixed(1) : "0";
                const clrName = getGroupColor(group.name);

                const ringBorder = 
                  clrName === "sky" ? "border-sky-500 text-sky-600 bg-sky-50/40" :
                  clrName === "indigo" ? "border-indigo-500 text-indigo-600 bg-indigo-50/40" :
                  clrName === "amber" ? "border-amber-500 text-amber-600 bg-amber-50/40" :
                  clrName === "emerald" ? "border-emerald-500 text-emerald-600 bg-emerald-50/40" :
                  clrName === "rose" ? "border-rose-500 text-rose-600 bg-rose-50/40" :
                  clrName === "teal" ? "border-teal-500 text-teal-600 bg-teal-50/40" :
                  clrName === "orange" ? "border-orange-500 text-orange-600 bg-orange-50/40" : "border-slate-400 text-slate-500 bg-slate-50/45";

                return (
                  <motion.div
                    key={group.name}
                    initial={{ x: -10, opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    transition={{ duration: 0.25, delay: idx * 0.02 }}
                    className="flex items-center justify-between p-2.5 rounded-lg border border-slate-100 hover:border-blue-100 hover:bg-blue-50/15 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      {/* Numeric Rank Badge */}
                      <span className="font-mono text-xs font-bold text-slate-300 w-4">
                        #{idx + 1}
                      </span>
                      {renderClassIcon(group.name)}
                      <span className="font-sans font-semibold text-xs text-slate-700 font-medium">
                        {group.name}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-400">
                        {group.count} {t.recordsSuffix}
                      </span>
                      <span className={`font-mono text-[10px] font-bold px-2 py-0.5 rounded-full border ${ringBorder}`}>
                        {pctOfTotal}%
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}

        </div>
      )}
    </div>
  );
}
