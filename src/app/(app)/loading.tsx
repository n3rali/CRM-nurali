import { LoadingBlock } from "@/components/ui/LoadingBlock";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function AppLoading() {
  const t = getDictionary(await getLocale());

  return (
    <div className="rounded-lg border border-border bg-surface">
      <LoadingBlock label={t.common.loading} />
    </div>
  );
}
