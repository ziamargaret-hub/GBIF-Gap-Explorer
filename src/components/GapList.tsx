import { ShieldAlert, AlertTriangle } from "lucide-react";
import { Language, translations } from "../lib/i18n";

interface GapListProps {
  gaps: string[];
  lang: Language;
}

export default function GapList({ gaps, lang }: GapListProps) {
  const t = translations[lang] || translations.id;

  return (
    <div className="bg-white rounded-xl border border-slate-100 p-6 shadow-sm flex flex-col gap-4" id="gap-list-box">
      <div>
        <h3 className="font-display font-semibold text-slate-800 text-sm uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-red-500" />
          {t.gapTitle}
        </h3>
        <p className="text-[11px] text-slate-400 mt-0.5 font-sans">
          {t.gapSubtitle}
        </p>
      </div>

      {gaps.length === 0 ? (
        <div className="border border-green-100 bg-green-50/50 rounded-lg p-4 flex items-center gap-3 text-xs text-green-700 font-sans">
          <span className="w-2 h-2 rounded-full bg-green-600 block flex-shrink-0 animate-pulse" />
          {t.noGapDesc}
        </div>
      ) : (
        <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
          {gaps.map((gap, index) => {
            const isZero = gap.includes("(0 ");

            return (
              <div
                key={`${gap}-${index}`}
                className={`flex items-center justify-between p-2 rounded-lg text-xs font-sans border ${
                  isZero
                    ? "bg-rose-50/50 border-rose-100/50 text-rose-800"
                    : "bg-amber-50/40 border-amber-100/40 text-amber-800"
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="flex-shrink-0">
                    {isZero ? (
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-500" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    )}
                  </span>
                  <span className="truncate font-semibold tracking-tight">{gap}</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[9px] uppercase tracking-wider font-mono font-bold ${
                  isZero ? "bg-rose-100 text-rose-700" : "bg-amber-100 text-amber-700"
                }`}>
                  {isZero ? t.notRecorded : t.lowDensity}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
