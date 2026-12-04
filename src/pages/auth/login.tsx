import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod'
import { loginSchema as schema, type LoginFormValues as FormValues, LoginFormValueEmptyValue as FormValueEmptyValue } from '../../models/shemas/login.shema';
import { Alert, InputForm } from '../../components';
import { useNavigate } from 'react-router-dom';
import { useLogin } from '../../core/auth/hooks/useLogin';
import { useRef, useState } from 'react';
import type { AxiosError } from 'axios';
import { useMutation } from '@tanstack/react-query';
import { verifyTwoFactorCode } from '../../core/auth/services/authApi';
import { useAuth } from '../../core/auth/context/useAuth';
import { isAdminToken, isMobileDevice } from '../../utils';
import { AppRoutes } from '../../models/AppRoutes';
import { useI18n } from '../../core/i18n/useI18n';
import { loginWithPasskey, PasskeyLoginError } from '../../core/auth/services/passkeyApi';
import { Fingerprint, KeyRound, LoaderCircle, ShieldCheck } from 'lucide-react';

const TWO_FACTOR_CODE_LENGTH = 6;

export const Login = () => {
    const navigate = useNavigate()
    const { t } = useI18n()
    const isMobile = isMobileDevice()
    const [errorMsg, setErrorMsg] = useState('')
    const [isTwoFactorStep, setIsTwoFactorStep] = useState(false)
    const { mutate: loginMutate, isPending: isLoginPending } = useLogin()
    const { login: saveTokens } = useAuth()

    const getRedirectPathByRole = (accessToken: string) => {
        if (isAdminToken(accessToken)) {
            return `${AppRoutes.private.root}/${AppRoutes.private.admin.root}/${AppRoutes.private.admin.dashboard}`;
        }

        return `${AppRoutes.private.root}/${AppRoutes.private.dashboard}`;
    };

    const { mutate: verifyCodeMutate, isPending: isVerifyCodePending } = useMutation({
        mutationFn: verifyTwoFactorCode,
        onSuccess: (tokens) => {
            saveTokens({
                accessToken: tokens.accessToken,
                refreshToken: tokens.refreshToken,
                requiresTwoFactor: false,
                message: null,
            });
            navigate(getRedirectPathByRole(tokens.accessToken), { replace: true });
        },
        onError: (error) => {
            const axiosError = error as AxiosError;
            if (axiosError.response?.status === 401 || axiosError.response?.status === 400) {
                setErrorMsg(t('login_error_invalid_code'));
            } else {
                setErrorMsg(t('login_error_verify'));
            }
        }
    });

    const { mutate: passkeyLoginMutate, isPending: isPasskeyLoginPending } = useMutation({
        mutationFn: loginWithPasskey,
        onSuccess: (response) => {
            setErrorMsg('');
            if (response.accessToken && response.refreshToken) {
                saveTokens({
                    accessToken: response.accessToken,
                    refreshToken: response.refreshToken,
                    requiresTwoFactor: false,
                    message: response.message,
                });
                navigate(getRedirectPathByRole(response.accessToken), { replace: true });
                return;
            }

            setErrorMsg(t('passkey_error'));
        },
        onError: (error) => {
            if (error instanceof PasskeyLoginError) {
                const stageMessage = error.stage === 'options'
                    ? t('passkey_error_options')
                    : error.stage === 'verification'
                        ? t('passkey_error_verification')
                        : t('passkey_error_device');
                const detail = error.httpStatus
                    ? ` (HTTP ${error.httpStatus})`
                    : error.hasNoHttpResponse
                        ? ` (${t('passkey_error_no_response')})`
                        : error.errorName
                            ? ` (${error.errorName})`
                            : '';
                setErrorMsg(`${stageMessage}${detail}`);
                return;
            }

            const axiosError = error as AxiosError;
            setErrorMsg(axiosError.response?.status === 429 ? t('passkey_rate_limited') : t('passkey_error'));
        },
    });

    const isPending = isLoginPending || isVerifyCodePending || isPasskeyLoginPending;

    const { control, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(schema),
        defaultValues: FormValueEmptyValue
    })
    const codeValue = watch('code') ?? '';
    const enteredCode = codeValue.replace(/\s/g, '');
    const codeInputRefs = useRef<Array<HTMLInputElement | null>>([]);

    const onSubmit: SubmitHandler<FormValues> = (formData) => {
        if (isPending) {
            return;
        }

        if (isTwoFactorStep) {
            const verificationCode = formData.code?.replace(/\s/g, '') ?? '';
            if (verificationCode.length !== TWO_FACTOR_CODE_LENGTH) {
                setErrorMsg(t('login_2fa_required_code'));
                codeInputRefs.current[0]?.focus();
                return;
            }

            verifyCodeMutate({
                email: formData.email,
                password: formData.password,
                code: verificationCode
            });
            return;
        }

        loginMutate({
            email: formData.email,
            password: formData.password,
        }, {
            onSuccess: (response) => {
                if (response.requiresTwoFactor) {
                    setValue('code', '');
                    setErrorMsg('');
                    setIsTwoFactorStep(true);
                    return;
                }

                if (response.accessToken && response.refreshToken) {
                    navigate(getRedirectPathByRole(response.accessToken), { replace: true });
                }
            },
            onError: (error) => {
                const axiosError = error as AxiosError;
                if (axiosError.response?.status === 401) {
                    setErrorMsg(t('login_error_credentials'));
                } else {
                    setErrorMsg(t('login_error_unexpected'));
                }
            }
        });
    }

    const handleRegister = () => {
        navigate('/register', { replace: true });  
    }

    const handleForgotPassword = () => {
        navigate('/forgot-password', { replace: true });
    }

    const handleBackToLogin = () => {
        setIsTwoFactorStep(false);
        setErrorMsg('');
        setValue('code', '');
    }

    return (
        <>
            <div className="auth-shell fade-in-up">
                <div className={`auth-card ${isTwoFactorStep ? 'auth-card-2fa' : ''}`}>
                    <div className="mb-8 text-center">
                        <h1 className="page-title">Pulse Ledger</h1>
                        <p className="page-subtitle">
                            {isTwoFactorStep ? t('login_2fa_title') : t('login_subtitle')}
                        </p>
                    </div>

                    {isTwoFactorStep && (
                        <p className="two-factor-description">
                            {t('login_2fa_instruction')}{' '}
                            <strong>{watch('email')}</strong>.{' '}
                            {t('login_2fa_instruction_end')}
                        </p>
                    )}

                    <form onSubmit={handleSubmit(onSubmit)}>
                        {!isTwoFactorStep && (
                            <>
                                <div className="mb-4">
                                    <InputForm name='email' control={control} label={t('login_email')} type='string' error={errors.email} placeholder='your@email.com' />
                                </div>

                                <div className="mb-4">
                                    <InputForm name='password' control={control} label={t('login_password')} type='password' error={errors.password} placeholder='••••••••' />
                                </div>
                            </>
                        )}

                        {isTwoFactorStep && (
                            <div className="two-factor-code-section">
                                <div className="two-factor-code-inputs" role="group" aria-label={t('login_2fa_code')}>
                                    {Array.from({ length: TWO_FACTOR_CODE_LENGTH }, (_, index) => (
                                        <input
                                            key={index}
                                            ref={(element) => { codeInputRefs.current[index] = element; }}
                                            type="text"
                                            inputMode="numeric"
                                            autoComplete={index === 0 ? 'one-time-code' : 'off'}
                                            maxLength={1}
                                            value={codeValue[index]?.trim() ?? ''}
                                            aria-label={`${t('login_2fa_code')} ${index + 1}`}
                                            className={`two-factor-code-input ${errors.code || errorMsg ? 'is-invalid' : ''}`}
                                            onChange={(event) => {
                                                const inputValue = event.currentTarget.value;
                                                if (inputValue.length > 1) {
                                                    const pastedCode = inputValue
                                                        .replace(/\s/g, '')
                                                        .slice(0, TWO_FACTOR_CODE_LENGTH);
                                                    setValue('code', pastedCode, { shouldDirty: true, shouldValidate: true });
                                                    setErrorMsg('');
                                                    codeInputRefs.current[Math.min(pastedCode.length, TWO_FACTOR_CODE_LENGTH - 1)]?.focus();
                                                    return;
                                                }

                                                const digit = inputValue.slice(-1);
                                                const nextCode = codeValue.padEnd(TWO_FACTOR_CODE_LENGTH, ' ').split('');
                                                nextCode[index] = digit;
                                                setValue('code', nextCode.join(''), { shouldDirty: true, shouldValidate: true });
                                                setErrorMsg('');
                                                if (digit) {
                                                    codeInputRefs.current[index + 1]?.focus();
                                                }
                                            }}
                                            onKeyDown={(event) => {
                                                if (event.key === 'Backspace' && !codeValue[index]?.trim() && index > 0) {
                                                    codeInputRefs.current[index - 1]?.focus();
                                                } else if (event.key === 'ArrowLeft' && index > 0) {
                                                    codeInputRefs.current[index - 1]?.focus();
                                                } else if (event.key === 'ArrowRight' && index < TWO_FACTOR_CODE_LENGTH - 1) {
                                                    codeInputRefs.current[index + 1]?.focus();
                                                }
                                            }}
                                            onPaste={(event) => {
                                                event.preventDefault();
                                                const pastedCode = event.clipboardData
                                                    .getData('text')
                                                    .replace(/\s/g, '')
                                                    .slice(0, TWO_FACTOR_CODE_LENGTH);
                                                setValue('code', pastedCode, { shouldDirty: true, shouldValidate: true });
                                                setErrorMsg('');
                                                codeInputRefs.current[Math.min(pastedCode.length, TWO_FACTOR_CODE_LENGTH - 1)]?.focus();
                                            }}
                                        />
                                    ))}
                                </div>
                                {(errors.code || errorMsg) && (
                                    <p className="input-error mt-2">{errors.code?.message ?? errorMsg}</p>
                                )}
                            </div>
                        )}

                        {!isTwoFactorStep && (
                            <>
                                <div className="mb-6" />
                                <div className="mb-4 text-right">
                                    <a
                                        onClick={handleForgotPassword}
                                        className="cursor-pointer text-sm font-medium text-emerald-700 hover:text-emerald-600"
                                    >
                                        {t('login_forgot_password')}
                                    </a>
                                </div>
                            </>
                        )}

                        <button
                            type='submit'
                            disabled={isPending || (isTwoFactorStep && enteredCode.length !== TWO_FACTOR_CODE_LENGTH)}
                            className={`btn-modern btn-primary w-full py-3 ${isPending || (isTwoFactorStep && enteredCode.length !== TWO_FACTOR_CODE_LENGTH) ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                            {isPending ? t('login_processing') : isTwoFactorStep ? t('login_verify') : t('login_submit')}
                        </button>

                        {!isTwoFactorStep && !isMobile && (
                            <div className="mt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setErrorMsg('');
                                        passkeyLoginMutate();
                                    }}
                                    disabled={isPending}
                                    className="passkey-login-button group flex w-full items-center gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-white to-teal-50 p-3 text-left shadow-sm transition duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    <span className="passkey-login-button__icon flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm transition">
                                        {isPasskeyLoginPending
                                            ? <LoaderCircle size={21} className="animate-spin" aria-hidden="true" />
                                            : <Fingerprint size={22} strokeWidth={2} aria-hidden="true" />}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block font-semibold text-gray-800">
                                            {isPasskeyLoginPending ? t('login_processing') : t('passkey_login')}
                                        </span>
                                        <span className="mt-0.5 block text-xs text-gray-500">{t('passkey_login_hint')}</span>
                                    </span>
                                    <span className="hidden items-center gap-1 rounded-full bg-white/80 px-2.5 py-1 text-xs font-medium text-emerald-700 sm:inline-flex">
                                        <ShieldCheck size={14} aria-hidden="true" />
                                        {t('passkey_security_badge')}
                                    </span>
                                    <KeyRound size={17} className="mr-1 shrink-0 text-emerald-600 transition group-hover:translate-x-0.5" aria-hidden="true" />
                                </button>
                            </div>
                        )}

                        {errorMsg && !isTwoFactorStep && (
                            <Alert  type='error'  message={errorMsg} className='mt-2' onClose={() => setErrorMsg('')}/>
                        )}

                        {isTwoFactorStep && (
                            <button
                                type="button"
                                onClick={handleBackToLogin}
                                className="btn-modern btn-secondary two-factor-back-button"
                            >
                                <span aria-hidden="true">←</span>
                                {t('login_2fa_back')}
                            </button>
                        )}
                    </form>

                    {!isTwoFactorStep && <div className="mt-6 text-center">
                        <p className="text-sm text-gray-600">
                            {t('login_no_account')}
                            <a onClick={handleRegister} className="cursor-pointer font-medium text-emerald-700 hover:text-emerald-600"> {t('login_sign_up')}</a>
                        </p>
                    </div>}
                </div>
            </div>
        </>
    )
}