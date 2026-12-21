// The S-00 form states shared by every form page.
import type { FormWords } from '../components/forms/useForm.tsx';
import { t } from '../i18n/index.ts';

export const formWords = (): FormWords => ({
  sending: t('forms.sending'), offline: t('forms.offline'), turnstile: t('forms.turnstile.fail'), ratelimited: t('forms.ratelimited'), server: t('forms.server'),
});
