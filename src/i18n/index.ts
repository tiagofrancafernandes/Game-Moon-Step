import ptBR from './pt-BR.json';
import en from './en.json';
import { useProfileStore } from '@/stores/profileStore';

export type Locale = 'pt-BR' | 'en';

const dictionaries: Record<Locale, Record<string, unknown>> = {
    'pt-BR': ptBR,
    en,
};

function resolveKey(obj: Record<string, unknown>, path: string): string | undefined {
    const parts = path.split('.');
    let current: unknown = obj;
    for (const part of parts) {
        if (current && typeof current === 'object' && part in (current as Record<string, unknown>)) {
            current = (current as Record<string, unknown>)[part];
        } else {
            return undefined;
        }
    }
    return typeof current === 'string' ? current : undefined;
}

export function useI18n() {
    const profileStore = useProfileStore();

    function t(key: string, params?: Record<string, string | number>): string {
        const locale = profileStore.preferences.locale;
        let text = resolveKey(dictionaries[locale], key) ?? resolveKey(dictionaries['pt-BR'], key) ?? key;
        if (params) {
            for (const [k, v] of Object.entries(params)) {
                text = text.replaceAll(`{${k}}`, String(v));
            }
        }
        return text;
    }

    return { t };
}
