import { ActionForm } from "@/components/ui/ActionForm";
import { Card } from "@/components/ui/Card";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PageHeader } from "@/components/ui/PageHeader";
import { Select } from "@/components/ui/Select";
import { updatePasswordAction, updateProfileAction } from "@/lib/actions/settings";
import { requireManager } from "@/lib/auth";
import { getDictionary, getLocale } from "@/lib/i18n";

export default async function SettingsPage() {
  const { profile } = await requireManager();
  const locale = await getLocale();
  const t = getDictionary(locale);

  return (
    <>
      <PageHeader title={t.settings.title} description={t.settings.description} />

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <h2 className="font-semibold text-foreground">{t.settings.profile}</h2>
          <p className="mt-1 text-sm text-muted">{t.settings.profileDescription}</p>
          <ActionForm
            action={updateProfileAction}
            submitLabel={t.common.save}
            pendingLabel={t.common.saving}
            className="mt-4 space-y-4"
          >
            <FormField label={t.auth.email} htmlFor="email">
              <Input id="email" value={profile.email} readOnly disabled />
            </FormField>
            <FormField label={t.auth.fullName} htmlFor="fullName">
              <Input
                id="fullName"
                name="fullName"
                defaultValue={profile.full_name}
                maxLength={120}
                required
              />
            </FormField>
            <FormField
              label={t.settings.language}
              htmlFor="locale"
              hint={t.settings.languageDescription}
            >
              <Select id="locale" name="locale" defaultValue={locale}>
                <option value="kk">Қазақша</option>
                <option value="ru">Русский</option>
              </Select>
            </FormField>
          </ActionForm>
        </Card>

        <Card>
          <h2 className="font-semibold text-foreground">{t.settings.password}</h2>
          <p className="mt-1 text-sm text-muted">{t.settings.passwordDescription}</p>
          <ActionForm
            action={updatePasswordAction}
            submitLabel={t.settings.updatePassword}
            pendingLabel={t.common.saving}
            className="mt-4 space-y-4"
          >
            <FormField label={t.settings.newPassword} htmlFor="password">
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </FormField>
            <FormField label={t.auth.confirmPassword} htmlFor="confirmPassword">
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={6}
                required
              />
            </FormField>
          </ActionForm>
        </Card>
      </div>
    </>
  );
}
