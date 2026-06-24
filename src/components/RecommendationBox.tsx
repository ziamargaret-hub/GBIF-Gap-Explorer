import { Sprout, Compass, ArrowRight } from "lucide-react";
import { Language, translations } from "../lib/i18n";

interface RecommendationBoxProps {
  recommendations: string[];
  lang: Language;
}

export default function RecommendationBox({ recommendations, lang }: RecommendationBoxProps) {
  const t = translations[lang] || translations.id;

  return (
    <div className="bg-slate-900 text-slate-100 rounded-xl p-6 shadow-sm flex flex-col gap-4" id="recommendation-box">
      <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
        <Compass className="w-5 h-5 text-blue-400" />
        <div>
          <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-white">
            {t.recTitle}
          </h3>
          <p className="text-[10px] text-slate-400 font-sans">
            {t.recSubtitle}
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {recommendations.map((rec, index) => (
          <div
            key={index}
            className="flex gap-3 text-xs leading-relaxed font-sans text-slate-300 bg-slate-800/40 p-3 rounded-lg border border-slate-800/50"
          >
            <span className="flex-shrink-0 mt-0.5 bg-blue-500/20 text-blue-400 p-1 rounded-md h-fit">
              <Sprout className="w-3.5 h-3.5" />
            </span>
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-mono font-bold tracking-wide text-blue-400">
                {t.stepPrefix} {index + 1}
              </span>
              <p className="text-slate-200 font-normal">{rec}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-2 text-[11px] text-slate-500 text-center font-mono flex items-center justify-center gap-1">
        <span>{t.contributePrompt}</span>
        <ArrowRight className="w-3 h-3" />
      </div>
    </div>
  );
}
