import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Alert } from '../../../components';
import {
  deletePasskey,
  getPasskeys,
  registerPasskey,
  type Passkey,
} from '../../../core/auth/services/passkeyApi';
import { useI18n } from '../../../core/i18n/useI18n';
import { isAxiosError } from 'axios';
import {
  CalendarDays,
  Fingerprint,
  KeyRound,
  LoaderCircle,
  Plus,
  ShieldCheck,
  Smartphone,
  Trash2,
} from 'lucide-react';

const getPasskeyError = (error: unknown, fallback: string, rateLimited: string): string => {
  return isAxiosError(error) && error.response?.status === 429 ? rateLimited : fallback;
};

export const PasskeysManager = () => {
  const queryClient = useQueryClient();
  const { t, locale } = useI18n();
  const isPasskeyDebugEnabled = new URLSearchParams(window.location.search).get('debugPasskey') === '1';
  const [debugPayload, setDebugPayload] = useState<string | null>(null);
  const [name, setName] = useState(() => {
    if (typeof navigator === 'undefined') return t('passkey_default_name');

    const userAgent = navigator.userAgent;
    if (/iPhone/i.test(userAgent)) return t('passkey_device_iphone');
    if (/iPad/i.test(userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) {
      return t('passkey_device_ipad');
    }
    if (/Android/i.test(userAgent)) return t('passkey_device_android');
    if (/Macintosh|Mac OS X/i.test(userAgent) || /Mac/i.test(navigator.platform)) {
      return t('passkey_device_mac');
    }
    if (/Windows/i.test(userAgent) || /Win/i.test(navigator.platform)) return t('passkey_device_windows');
    if (/Linux/i.test(userAgent) || /Linux/i.test(navigator.platform)) return t('passkey_device_linux');
    return t('passkey_default_name');
  });
  const [errorMessage, setErrorMessage] = useState('');
  const { data: passkeys = [], isLoading, isError } = useQuery({
    queryKey: ['passkeys'],
    queryFn: getPasskeys,
  });

  const { mutate: createPasskey, isPending: isCreating } = useMutation({
    mutationFn: (passkeyName: string) => registerPasskey(
      passkeyName,
      isPasskeyDebugEnabled
        ? (requestBody) => setDebugPayload(JSON.stringify(requestBody, null, 2))
        : undefined,
    ),
    onSuccess: async () => {
      setErrorMessage('');
      await queryClient.invalidateQueries({ queryKey: ['passkeys'] });
    },
    onError: (error) => {
      setErrorMessage(getPasskeyError(error, t('passkey_error'), t('passkey_rate_limited')));
    },
  });

  const { mutate: removePasskey, isPending: isDeleting } = useMutation({
    mutationFn: deletePasskey,
    onSuccess: async () => {
      setErrorMessage('');
      await queryClient.invalidateQueries({ queryKey: ['passkeys'] });
    },
    onError: (error) => {
      setErrorMessage(getPasskeyError(error, t('passkey_error'), t('passkey_rate_limited')));
    },
  });

  const handleRegister = () => {
    const trimmedName = name.trim();
    if (trimmedName) {
      setDebugPayload(null);
      createPasskey(trimmedName);
    }
  };

  return (
    <div className="soft-card passkeys-card overflow-hidden rounded-2xl">
      <div className="border-b border-gray-200 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 shadow-sm">
            <KeyRound size={23} strokeWidth={2} aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-lg font-semibold text-gray-800">{t('passkey_title')}</h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-white/80 px-2.5 py-1 text-xs font-medium text-emerald-800">
                <ShieldCheck size={14} aria-hidden="true" />
                {t('passkey_security_badge')}
              </span>
            </div>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-600">{t('passkey_description')}</p>
          </div>
          <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-white/80 text-emerald-600 sm:flex">
            <Fingerprint size={22} strokeWidth={1.8} aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="space-y-5 p-6">
        {errorMessage && (
          <Alert type="error" className="mb-4" message={errorMessage} onClose={() => setErrorMessage('')} />
        )}
        {isError && <Alert type="error" className="mb-4" message={t('passkey_error')} />}
        {isPasskeyDebugEnabled && debugPayload && (
          <details className="rounded-xl border border-amber-300 bg-amber-50 p-4">
            <summary className="cursor-pointer text-sm font-semibold text-amber-900">
              {t('passkey_debug_payload_title')}
            </summary>
            <p className="mt-2 text-xs text-amber-900">{t('passkey_debug_payload_warning')}</p>
            <pre className="mt-3 max-h-80 overflow-auto whitespace-pre-wrap break-all rounded-lg bg-white p-3 text-xs text-gray-800">
              {debugPayload}
            </pre>
          </details>
        )}

        <div className="rounded-2xl border border-gray-200 bg-gray-50/70 p-4 sm:p-5">
          <div className="mb-4 flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-emerald-700 shadow-sm">
              <Plus size={19} aria-hidden="true" />
            </span>
            <div>
              <h3 className="text-sm font-semibold text-gray-800">{t('passkey_add')}</h3>
              <p className="text-xs text-gray-500">{t('passkey_add_hint')}</p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <label className="min-w-0 flex-1">
              <span className="sr-only">{t('passkey_name')}</span>
              <input
                aria-label={t('passkey_name')}
                className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm shadow-sm outline-none transition focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10"
                value={name}
                onChange={(event) => setName(event.currentTarget.value)}
              />
            </label>
            <button
              type="button"
              className="btn-modern btn-primary inline-flex w-full items-center justify-center gap-2"
              disabled={isCreating || !name.trim()}
              onClick={handleRegister}
            >
              {isCreating
                ? <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
                : <Plus size={17} aria-hidden="true" />}
              {isCreating ? t('passkey_registering') : t('passkey_add')}
            </button>
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-gray-800">{t('passkey_registered_title')}</h3>
            {!isLoading && !isError && (
              <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                {passkeys.length}
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center gap-2 rounded-xl border border-gray-200 p-4 text-sm text-gray-500">
              <LoaderCircle size={17} className="animate-spin" aria-hidden="true" />
              {t('passkey_loading')}
            </div>
          ) : passkeys.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-8 text-center">
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-gray-100 text-gray-500">
                <KeyRound size={22} aria-hidden="true" />
              </span>
              <p className="font-medium text-gray-700">{t('passkey_empty_title')}</p>
              <p className="mt-1 text-sm text-gray-500">{t('passkey_empty')}</p>
            </div>
          ) : (
            <ul className="space-y-3">
              {passkeys.map((passkey: Passkey) => (
                <li
                  key={passkey.credentialId}
                  className="flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm transition hover:border-emerald-200 hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                      <Smartphone size={20} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-gray-800">{passkey.name}</p>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-500">
                        <CalendarDays size={14} aria-hidden="true" />
                        {t('passkey_created')}: {new Date(passkey.createdAt).toLocaleDateString(locale)}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                    aria-label={`${t('passkey_delete')}: ${passkey.name}`}
                    disabled={isDeleting}
                    onClick={() => removePasskey(passkey.credentialId)}
                  >
                    {isDeleting
                      ? <LoaderCircle size={16} className="animate-spin" aria-hidden="true" />
                      : <Trash2 size={16} aria-hidden="true" />}
                    {isDeleting ? t('passkey_deleting') : t('passkey_delete')}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
