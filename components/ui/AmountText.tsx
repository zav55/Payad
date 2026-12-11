import { rs, wordsEn, wordsUr } from "@/lib/format";
import type { Lang } from "@/lib/types";
import { cx } from "./cx";

/** Figures plus words. Urdu words are shown right-to-left. */
export function AmountText({
  amount,
  lang = "en",
  size = "lg",
  className,
  showWords = true,
  both,
}: {
  amount: number;
  lang?: Lang;
  size?: "md" | "lg" | "xl";
  className?: string;
  showWords?: boolean;
  both?: boolean;
}) {
  const sizes = { md: "text-[28px]", lg: "text-[44px]", xl: "text-[52px]" };
  return (
    <div className={cx("text-center", className)}>
      <div className={cx("font-bold tracking-tight num leading-none", sizes[size])}>
        <span className="mr-1 align-top text-[0.45em] font-semibold text-mute">Rs</span>
        {rs(amount).slice(3)}
      </div>
      {showWords && (
        <div className="mt-2 space-y-0.5">
          {(lang === "en" || both) && <p className="text-[14px] text-mute">{wordsEn(amount)}</p>}
          {(lang === "ur" || both) && (
            <p lang="ur" className="text-[16px] text-mute">
              {wordsUr(amount)}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
