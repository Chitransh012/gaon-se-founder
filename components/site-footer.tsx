import { CalmLink } from "@/components/states/calm-link";
import { useLocale, useTranslations } from "next-intl";
import { Logo } from "@/components/ui/app-header";
import { cn } from "@/lib/cn";

/** Footer for public pages: logo, links, copyright and a huge faded wordmark. */
export function SiteFooter() {
  const t = useTranslations("footer");
  const hindi = useLocale() === "hi";
  const columns = [
    { title: t("product"), links: [["/#how", t("how")], ["/#features", t("features")], ["/demo", t("demo")]] },
    { title: t("account"), links: [["/teacher/login", t("signIn")], ["/student/join", t("join")]] },
  ];
  return (
    <footer className="overflow-hidden border-t border-border">
      <div className="@container mx-auto max-w-6xl px-4 pt-10 sm:px-6 lg:px-8 lg:pt-14">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[2fr_1fr_1fr]">
          <div className="col-span-2 flex flex-col gap-3 md:col-span-1">
            <div className="w-fit"><Logo /></div>
            <p className="max-w-sm text-text-muted">{t("about")}</p>
          </div>
          {columns.map(({ title, links }) => (
            <nav key={title} aria-label={title} className="flex flex-col gap-2">
              <h2 className="text-xs font-semibold tracking-wider text-text-subtle uppercase">{title}</h2>
              <ul>
                {links.map(([href, label]) => (
                  <li key={href}>
                    <CalmLink href={href} className="-ml-2 inline-flex min-h-tap items-center rounded-control px-2 font-semibold transition-colors duration-150 hover:text-teal">{label}</CalmLink>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-8 border-t border-border py-5 text-sm text-text-muted">{t("copyright", { year: String(new Date().getFullYear()) })}</p>
        {/* Decorative. Two lines on phones, so it can be big; its size follows the page's width. */}
        <p
          aria-hidden="true"
          className={cn(
            "footer-wordmark text-center font-bold select-none sm:whitespace-nowrap *:leading-[inherit] max-sm:*:block",
            // Hindi letters are narrower, and need room above and below.
            hindi ? "text-[34cqw] leading-[1.3] [--cut:87%] sm:text-[17.5cqw] sm:[--cut:72%]" : "-mb-[0.16em] text-[25cqw] leading-[1.05] tracking-tight [--cut:84%] sm:text-[12.4cqw] sm:[--cut:66%]",
          )}
        >
          <span>{t("big1")}</span> <span>{t("big2")}</span>
        </p>
      </div>
    </footer>
  );
}
