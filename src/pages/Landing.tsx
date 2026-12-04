import {
    ArrowRight,
    BarChart3,
    CalendarDays,
    Check,
    ChevronDown,
    FileSpreadsheet,
    Fingerprint,
    LayoutDashboard,
    Landmark,
    LineChart,
    ReceiptText,
    ShieldCheck,
    SlidersHorizontal,
    Sparkles,
    WalletCards,
} from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../core/auth/context/useAuth'
import { useI18n } from '../core/i18n/useI18n'
import { AppRoutes } from '../models/AppRoutes'
import './Landing.css'

export const Landing = () => {
    const { locale, toggleLocale, t } = useI18n()
    const { accessToken, refreshToken } = useAuth()
    const isAuthenticated = Boolean(accessToken || refreshToken)
    const [languageOpen, setLanguageOpen] = useState(false)
    const languageMenuRef = useRef<HTMLDivElement>(null)

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (languageMenuRef.current && !languageMenuRef.current.contains(event.target as Node)) {
                setLanguageOpen(false)
            }
        }

        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [])

    const selectLanguage = (language: 'es' | 'en') => {
        if (locale !== language) {
            toggleLocale()
        }
        setLanguageOpen(false)
    }

    return (
        <>
        <main className="landing-page">
            <nav className="landing-nav" aria-label={t('landing_nav')}>
                <Link className="landing-brand" to="/" aria-label="Pulse Ledger">
                    <span className="landing-brand-mark"><Landmark size={20} strokeWidth={2.2} /></span>
                    <span>Pulse Ledger</span>
                </Link>
                <div className="landing-nav-actions">
                    <div className="landing-language-menu" ref={languageMenuRef}>
                        <button
                            className="landing-language"
                            type="button"
                            onClick={() => setLanguageOpen((isOpen) => !isOpen)}
                            aria-label={t('landing_select_language')}
                            aria-haspopup="menu"
                            aria-expanded={languageOpen}
                        >
                            <span>{locale === 'es' ? '🇪🇸' : '🇺🇸'}</span>
                            <ChevronDown size={14} aria-hidden="true" />
                        </button>
                        {languageOpen && (
                            <div className="landing-language-dropdown" role="menu" aria-label={t('landing_select_language')}>
                                <button
                                    type="button"
                                    role="menuitemradio"
                                    aria-checked={locale === 'es'}
                                    onClick={() => selectLanguage('es')}
                                    className={locale === 'es' ? 'is-selected' : ''}
                                >
                                    <span>🇪🇸</span>
                                    <span>{t('landing_language_spanish')}</span>
                                    {locale === 'es' && <Check size={14} aria-hidden="true" />}
                                </button>
                                <button
                                    type="button"
                                    role="menuitemradio"
                                    aria-checked={locale === 'en'}
                                    onClick={() => selectLanguage('en')}
                                    className={locale === 'en' ? 'is-selected' : ''}
                                >
                                    <span>🇺🇸</span>
                                    <span>{t('landing_language_english')}</span>
                                    {locale === 'en' && <Check size={14} aria-hidden="true" />}
                                </button>
                            </div>
                        )}
                    </div>
                    {isAuthenticated ? (
                        <Link className="landing-start landing-dashboard" to={`${AppRoutes.private.root}/${AppRoutes.private.dashboard}`}>
                            <LayoutDashboard size={16} /> {t('landing_dashboard')}
                        </Link>
                    ) : (
                        <>
                            <Link className="landing-login" to={AppRoutes.login}>{t('landing_sign_in')}</Link>
                            <Link className="landing-start" to={AppRoutes.register}>
                                {t('landing_create_account')} <ArrowRight size={15} />
                            </Link>
                        </>
                    )}
                </div>
            </nav>

            <section className="landing-hero">
                <div className="landing-copy">
                    <div className="landing-eyebrow">
                        <Sparkles size={14} />
                        {t('landing_eyebrow')}
                    </div>
                    <h1>
                        {t('landing_title_start')}
                        <span>{t('landing_title_end')}</span>
                    </h1>
                    <p className="landing-description">
                        {t('landing_description')}
                    </p>
                    {!isAuthenticated && (
                        <>
                            <div className="landing-cta">
                                <Link className="landing-cta-primary" to={AppRoutes.register}>
                                    {t('landing_start_free')} <ArrowRight size={17} />
                                </Link>
                                <Link className="landing-cta-secondary" to={AppRoutes.login}>
                                    {t('landing_has_account')}
                                </Link>
                            </div>
                            <div className="landing-proof">
                                <span><Check size={14} /> {t('landing_no_card')}</span>
                                <span><Check size={14} /> {t('landing_quick_setup')}</span>
                            </div>
                        </>
                    )}
                </div>

                <div className="landing-preview" aria-label={t('landing_preview_label')}>
                    <div className="preview-glow" />
                    <span className="preview-demo-badge">{t('landing_preview_badge')}</span>
                    <div className="preview-window">
                        <aside className="preview-sidebar">
                            <div className="preview-mini-brand"><Landmark size={14} /></div>
                            <span className="preview-nav-dot active" />
                            <span className="preview-nav-dot" />
                            <span className="preview-nav-dot" />
                            <span className="preview-nav-dot" />
                        </aside>
                        <div className="preview-content">
                            <header className="preview-header">
                                <div>
                                    <small>{t('landing_overview')}</small>
                                    <strong>{t('landing_greeting')}</strong>
                                </div>
                                <div className="preview-avatar">A</div>
                            </header>
                            <div className="preview-cards">
                                <article className="preview-card preview-card-main">
                                    <div className="preview-card-label"><WalletCards size={15} /> {t('landing_total_balance')}</div>
                                    <strong>$24,860.00</strong>
                                    <span className="preview-up">+12.8%</span>
                                </article>
                                <article className="preview-card">
                                    <div className="preview-card-label"><LineChart size={15} /> {t('landing_income')}</div>
                                    <strong>$8,420</strong>
                                    <span className="preview-trend positive"></span>
                                </article>
                                <article className="preview-card">
                                    <div className="preview-card-label"><BarChart3 size={15} /> {t('landing_expenses')}</div>
                                    <strong>$3,180</strong>
                                    <span className="preview-trend neutral"></span>
                                </article>
                            </div>
                            <div className="preview-panels">
                                <article className="preview-chart">
                                    <div className="preview-panel-heading">
                                        <strong>{t('landing_monthly_flow')}</strong>
                                        <span>{t('landing_last_months')}</span>
                                    </div>
                                    <div className="chart-bars" aria-hidden="true">
                                        <span style={{ height: '42%' }} /><span style={{ height: '58%' }} />
                                        <span style={{ height: '48%' }} /><span style={{ height: '72%' }} />
                                        <span style={{ height: '62%' }} /><span style={{ height: '88%' }} />
                                    </div>
                                </article>
                                <article className="preview-transactions">
                                    <div className="preview-panel-heading"><strong>{t('landing_activity')}</strong></div>
                                    <div className="preview-row"><i className="row-icon green">$</i><div><strong>Salary</strong><small>{t('landing_income')}</small></div><b>+$4,800</b></div>
                                    <div className="preview-row"><i className="row-icon purple">C</i><div><strong>Cloud</strong><small>{t('landing_subscription')}</small></div><b className="expense">-$42</b></div>
                                </article>
                            </div>
                        </div>
                    </div>
                    <div className="preview-float preview-float-security">
                        <ShieldCheck size={17} />
                        <span><strong>{t('landing_active_protection')}</strong><small>{t('landing_protection_detail')}</small></span>
                    </div>
                </div>
            </section>

            <section className="landing-features" aria-labelledby="landing-features-title">
                <div className="landing-features-inner">
                    <div className="landing-features-heading">
                        <div>
                            <span className="landing-features-eyebrow"><Sparkles size={13} />{t('landing_features_eyebrow')}</span>
                            <h2 id="landing-features-title">{t('landing_features_title')}</h2>
                        </div>
                        <p>{t('landing_features_description')}</p>
                    </div>

                    <div className="landing-feature-grid">
                        <article className="landing-feature-card">
                            <span className="landing-feature-icon"><WalletCards size={20} /></span>
                            <h3>{t('landing_feature_overview_title')}</h3>
                            <p>{t('landing_feature_overview_description')}</p>
                        </article>
                        <article className="landing-feature-card">
                            <span className="landing-feature-icon"><ReceiptText size={20} /></span>
                            <h3>{t('landing_feature_transactions_title')}</h3>
                            <p>{t('landing_feature_transactions_description')}</p>
                        </article>
                        <article className="landing-feature-card">
                            <span className="landing-feature-icon"><SlidersHorizontal size={20} /></span>
                            <h3>{t('landing_feature_filters_title')}</h3>
                            <p>{t('landing_feature_filters_description')}</p>
                        </article>
                        <article className="landing-feature-card landing-feature-card--ai">
                            <span className="landing-feature-icon"><FileSpreadsheet size={20} /></span>
                            <span className="landing-feature-tag">OPENAI</span>
                            <h3>{t('landing_feature_excel_title')}</h3>
                            <p>{t('landing_feature_excel_description')}</p>
                        </article>
                        <article className="landing-feature-card">
                            <span className="landing-feature-icon"><Fingerprint size={20} /></span>
                            <h3>{t('landing_feature_security_title')}</h3>
                            <p>{t('landing_feature_security_description')}</p>
                        </article>
                        <article className="landing-feature-card">
                            <span className="landing-feature-icon"><CalendarDays size={20} /></span>
                            <h3>{t('landing_feature_reports_title')}</h3>
                            <p>{t('landing_feature_reports_description')}</p>
                        </article>
                    </div>
                </div>
            </section>

            <section className="landing-final-cta">
                <div className="landing-final-cta-panel">
                    <span className="landing-final-cta-icon"><Landmark size={22} /></span>
                    <span className="landing-final-cta-eyebrow">{t('landing_final_eyebrow')}</span>
                    <h2>{t('landing_final_title')}</h2>
                    <p>{t('landing_final_description')}</p>
                    {!isAuthenticated && (
                        <Link className="landing-final-cta-button" to={AppRoutes.register}>
                            {t('landing_start_free')} <ArrowRight size={17} />
                        </Link>
                    )}
                    <span className="landing-final-decoration landing-final-decoration-one" />
                    <span className="landing-final-decoration landing-final-decoration-two" />
                </div>
            </section>
        </main>
        <footer className="landing-footer">
            <Link className="landing-brand" to="/" aria-label="Pulse Ledger">
                <span className="landing-brand-mark"><Landmark size={18} strokeWidth={2.2} /></span>
                <span>Pulse Ledger</span>
            </Link>
            <span className="landing-footer-rights">
                {t('landing_footer_rights', { year: new Date().getFullYear() })}
            </span>
            {!isAuthenticated && (
                <div className="landing-footer-links">
                    <Link to={AppRoutes.login}>{t('landing_sign_in')}</Link>
                    <Link to={AppRoutes.register}>{t('landing_create_account')}</Link>
                </div>
            )}
        </footer>
        </>
    )
}
