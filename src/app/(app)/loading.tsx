import { LoadingBlock } from "@/components/ui/LoadingBlock";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function AppLoading() {
  const t = getDictionary(await getLocale());

  return (
    <div className="glass-panel rounded-card">
      <LoadingBlock label={t.common.loading} />
    </div>
  );
}
