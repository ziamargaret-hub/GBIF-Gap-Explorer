import { motion } from "motion/react";
import { Language, translations } from "../lib/i18n";

interface CoverageCardProps {
  score: number; // 0 to 1
  diversityScore: number;
  densityScore: number;
  lang: Language;
}

export default function CoverageCard({ score, diversityScore, densityScore, lang }: CoverageCardProps) {
  const percentage = Math.round(score * 100);
  const t = translations[lang] || translations.id;
  
  // Rate the label
  let category: { label: string; color: string; bg: string; text: string; desc: string } = {
    label: t.lowCoverage,
    color: "bg-rose-500",
    bg: "bg-rose-50 border-rose-200",
    text: "text-rose-700",
    desc: t.lowCoverageDesc,
  };

  if (score > 0.65) {
    category = {
      label: t.highCoverage,
      color: "bg-emerald-500",
      bg: "bg-emerald-50 border-emerald-200",
      text: "text-emerald-700",
      desc: t.highCoverageDesc,
    };
  } else if (score > 0.35) {
    category = {
      label: t.midCoverage,
      color: "bg-amber-500",
      bg: "bg-amber-50 border-amber-200",
      text: "text-amber-700",
      desc: t.midCoverageDesc,
    };
  }

  // Circular gauge drawing parameters
  const radius = 50;
  const strokeWidth = 10;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score * circumference);

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm flex flex-col gap-6" id="coverage-box">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-semibold text-slate-800 text-sm uppercase tracking-wider">
          {t.coverageTitle}
        </h3>
        <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${category.bg} ${category.text}`}>
          {category.label}
        </span>
      </div>

      <div className="flex items-center gap-6">
        {/* SVG Circular Progress Gauge */}
        <div className="relative w-28 h-28 flex-shrink-0">
          <svg className="w-full h-full transform -rotate-90">
            {/* Background Circle */}
            <circle
              cx="56"
              cy="56"
              r={radius}
              className="stroke-slate-100"
              strokeWidth={strokeWidth}
              fill="transparent"
            />
            {/* Foreground Progress */}
            <motion.circle
              cx="56"
              cy="56"
              r={radius}
              className="stroke-blue-600"
              strokeWidth={strokeWidth}
              fill="transparent"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 1, ease: "easeOut" }}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-display text-2xl font-bold tracking-tight text-slate-900">
              {percentage}%
            </span>
            <span className="text-[10px] uppercase font-mono font-bold tracking-wide text-slate-400">
              {t.qualityLabel}
            </span>
          </div>
        </div>

        {/* Narrative Description */}
        <div className="flex flex-col justify-center min-w-0">
          <p className="text-xs text-slate-500 leading-relaxed font-sans font-normal">
            {category.desc}
          </p>
        </div>
      </div>

      {/* Underpinning metrics: Diversity and Density */}
      <div className="grid grid-cols-2 gap-4 border-t border-slate-50 pt-4 text-xs">
        <div>
          <div className="flex justify-between text-slate-500 mb-1 font-sans">
            <span>{t.diversityLabel}</span>
            <span className="font-semibold text-slate-700">{Math.round(diversityScore * 100)}%</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <motion.div
              className="bg-sky-500 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${Math.round(diversityScore * 100)}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between text-slate-500 mb-1 font-sans">
            <span>{t.densityLabel}</span>
            <span className="font-semibold text-slate-700">{Math.round(densityScore * 100)}%</span>
          </div>
          <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
            <motion.div
              className="bg-indigo-500 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${Math.round(densityScore * 100)}%` }}
              transition={{ duration: 0.8 }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
