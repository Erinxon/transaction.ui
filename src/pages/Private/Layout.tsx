import { useEffect, useRef, useState, type ReactNode } from "react"
import { useNavigate } from "react-router-dom";
import { AppRoutes } from "../../models/AppRoutes";
import { MenuLink } from "../../components";
import { useAuth } from "../../core/auth/context/useAuth";
import { isAdminToken } from "../../utils";
import { useTheme } from "../../core/theme/useTheme";
import { useI18n } from "../../core/i18n/useI18n";
import { useQuery } from "@tanstack/react-query";
import { getProfile } from "../../core/profile/services/profileApi";
import { Check, Palette, RotateCcw } from "lucide-react";
import type { FontFamily, FontSize, ThemeAccent } from "../../core/theme/ThemeContext";

interface Props {
    children: ReactNode
}

export const Layout = ({ children }: Props) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const isAdmin = isAdminToken(localStorage.getItem('accessToken'));
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobileView, setIsMobileView] = useState<boolean>(() => window.innerWidth < 1024);
    const {
        theme,
        toggleTheme,
        accent,
        setAccent,
        customAccentColor,
        setCustomAccentColor,
        fontSize,
        setFontSize,
        fontFamily,
        setFontFamily,
        resetAppearance,
    } = useTheme();
    const { t, toggleLocale, locale } = useI18n();
    const [langDropdownOpen, setLangDropdownOpen] = useState(false);
    const [appearanceOpen, setAppearanceOpen] = useState(false);
    const langDropdownRef = useRef<HTMLDivElement>(null);
    const appearanceMenuRef = useRef<HTMLDivElement>(null);
    const { data: profile } = useQuery({
        queryKey: ["getProfile"],
        queryFn: () => getProfile(),
        enabled: !isAdmin,
    });
    const profileName = profile ? `${profile.firstName} ${profile.lastName}`.trim() : '';
    const initials = profile
        ? `${profile.firstName.charAt(0)}${profile.lastName.charAt(0)}`.toLocaleUpperCase()
        : 'U';

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
                setLangDropdownOpen(false);
            }
            if (appearanceMenuRef.current && !appearanceMenuRef.current.contains(e.target as Node)) {
                setAppearanceOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(max-width: 1023px)");

        const updateViewport = () => {
            const mobile = mediaQuery.matches;
            setIsMobileView(mobile);

            if (!mobile) {
                setSidebarOpen(false);
            }
        };

        updateViewport();
        mediaQuery.addEventListener("change", updateViewport);

        return () => {
            mediaQuery.removeEventListener("change", updateViewport);
        };
    }, []);

    const closeSidebar = () => {
        setSidebarOpen(false);
    }

    const handleLogout = () => {
        logout();
        closeSidebar();
        navigate(AppRoutes.login, { replace: true });
    }

    const appearanceAccentOptions: { value: ThemeAccent; label: string; swatchClass: string }[] = [
        { value: 'forest', label: t('appearance_forest'), swatchClass: 'appearance-swatch-forest' },
        { value: 'ocean', label: t('appearance_ocean'), swatchClass: 'appearance-swatch-ocean' },
        { value: 'violet', label: t('appearance_violet'), swatchClass: 'appearance-swatch-violet' },
        { value: 'rose', label: t('appearance_rose'), swatchClass: 'appearance-swatch-rose' },
        { value: 'amber', label: t('appearance_amber'), swatchClass: 'appearance-swatch-amber' },
        { value: 'cyan', label: t('appearance_cyan'), swatchClass: 'appearance-swatch-cyan' },
        { value: 'ruby', label: t('appearance_ruby'), swatchClass: 'appearance-swatch-ruby' },
        { value: 'slate', label: t('appearance_slate'), swatchClass: 'appearance-swatch-slate' },
        { value: 'coral', label: t('appearance_coral'), swatchClass: 'appearance-swatch-coral' },
    ];
    const appearanceFontSizeOptions: { value: FontSize; label: string }[] = [
        { value: 'small', label: t('appearance_small') },
        { value: 'medium', label: t('appearance_medium') },
        { value: 'large', label: t('appearance_large') },
    ];
    const appearanceFontOptions: { value: FontFamily; label: string }[] = [
        { value: 'modern', label: t('appearance_font_modern') },
        { value: 'system', label: t('appearance_font_system') },
        { value: 'rounded', label: t('appearance_font_rounded') },
        { value: 'serif', label: t('appearance_font_serif') },
        { value: 'mono', label: t('appearance_font_mono') },
    ];

    return (
        <div className="app-shell">
            <aside className={`app-sidebar relative ${sidebarOpen ? "is-open" : ""}`}>
                <button
                    aria-label="Close navigation"
                    className="app-sidebar-close lg:hidden"
                    onClick={closeSidebar}
                >
                    <i className="fas fa-xmark" />
                </button>

                <div className="app-brand">
                    <div className="app-brand-mark">
                        <i className="fas fa-wave-square" />
                    </div>
                    <div>
                        <h1 className="app-brand-title">Pulse Ledger</h1>
                        <p className="app-brand-subtitle">{isAdmin ? 'Administration' : 'Finance cockpit'}</p>
                    </div>
                </div>

                <nav className="app-nav">
                    <p className="app-nav-section">{isAdmin ? 'Administración' : 'Navegación'}</p>
                    {!isAdmin && (
                        <>
                            <MenuLink
                                name={t('nav_dashboard')} 
                                icon="fas fa-chart-line" 
                                to={`${AppRoutes.private.root}/${AppRoutes.private.dashboard}`}
                                className="app-nav-link"
                                activeClassName="is-active"
                                onClick={closeSidebar}
                            />

                            <MenuLink
                                name={t('nav_transactions')} 
                                icon="fas fa-receipt" 
                                to={`${AppRoutes.private.root}/${AppRoutes.private.transactions}`}
                                className="app-nav-link"
                                activeClassName="is-active"
                                onClick={closeSidebar}
                            />
                        </>
                    )}

                    {isAdmin && (
                        <>
                            <MenuLink
                                name={t('nav_admin_dashboard')}
                                icon="fas fa-shield-halved"
                                to={`${AppRoutes.private.root}/${AppRoutes.private.admin.root}/${AppRoutes.private.admin.dashboard}`}
                                className="app-nav-link"
                                activeClassName="is-active"
                                onClick={closeSidebar}
                            />

                            <MenuLink
                                name={t('nav_admin_logs')}
                                icon="fas fa-scroll"
                                to={`${AppRoutes.private.root}/${AppRoutes.private.admin.root}/${AppRoutes.private.admin.logs}`}
                                className="app-nav-link"
                                activeClassName="is-active"
                                onClick={closeSidebar}
                            />

                            <MenuLink
                                name={t('nav_admin_audit')}
                                icon="fas fa-magnifying-glass-chart"
                                to={`${AppRoutes.private.root}/${AppRoutes.private.admin.root}/${AppRoutes.private.admin.audit}`}
                                className="app-nav-link"
                                activeClassName="is-active"
                                onClick={closeSidebar}
                            />

                            <MenuLink
                                name={t('nav_admin_users')}
                                icon="fas fa-users-gear"
                                to={`${AppRoutes.private.root}/${AppRoutes.private.admin.root}/${AppRoutes.private.admin.users}`}
                                className="app-nav-link"
                                activeClassName="is-active"
                                onClick={closeSidebar}
                            />

                            <MenuLink
                                name={t('nav_admin_categories')}
                                icon="fas fa-tags"
                                to={`${AppRoutes.private.root}/${AppRoutes.private.admin.root}/${AppRoutes.private.admin.categories}`}
                                className="app-nav-link"
                                activeClassName="is-active"
                                onClick={closeSidebar}
                            />
                        </>
                    )}

                </nav>

                <div className="app-sidebar-footer">
                    {!isAdmin && (
                        <button
                            type="button"
                            className="app-account-card"
                            onClick={() => { closeSidebar(); navigate(`${AppRoutes.private.root}/${AppRoutes.private.profile}`); }}
                        >
                            <span className="app-account-avatar">{initials}</span>
                            <span className="app-account-copy">
                                <strong>{profileName || 'Mi cuenta'}</strong>
                                <small>{profile?.email || 'Ver perfil'}</small>
                            </span>
                            <i className="fas fa-chevron-right" aria-hidden="true" />
                        </button>
                    )}
                    <button type="button" className="app-sidebar-logout" onClick={handleLogout}>
                        <span className="app-sidebar-logout-icon">
                            <i className="fas fa-arrow-right-from-bracket" aria-hidden="true" />
                        </span>
                        <span>{t('nav_logout')}</span>
                    </button>
                </div>
            </aside>

            {sidebarOpen && (
                <button
                    aria-label="Close navigation"
                    className="fixed inset-0 bg-black/40 z-50 lg:hidden"
                    onClick={closeSidebar}
                />
            )}

            <div className="app-main flex flex-col">
                <header className="app-topbar-header">
                    {isMobileView && (
                        <button
                            className="topbar-icon-btn"
                            onClick={() => setSidebarOpen(true)}
                            aria-label="Open menu"
                        >
                            <i className="fas fa-bars" />
                        </button>
                    )}
                    <div className="ml-auto flex items-center gap-2">
                        <button
                            className="topbar-icon-btn"
                            onClick={toggleTheme}
                            aria-label="Toggle dark mode"
                        >
                            <i className={theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon'} />
                        </button>

                        <div className="appearance-menu-wrapper" ref={appearanceMenuRef}>
                            <button
                                className={`topbar-icon-btn ${appearanceOpen ? 'is-selected' : ''}`}
                                onClick={() => setAppearanceOpen((isOpen) => !isOpen)}
                                aria-label={t('appearance_title')}
                                aria-haspopup="dialog"
                                aria-expanded={appearanceOpen}
                                title={t('appearance_title')}
                            >
                                <Palette size={18} aria-hidden="true" />
                            </button>
                            {appearanceOpen && (
                                <section className="appearance-panel" role="dialog" aria-labelledby="appearance-panel-title">
                                    <header className="appearance-panel-header">
                                        <div>
                                            <h2 id="appearance-panel-title">{t('appearance_title')}</h2>
                                            <p>{t('appearance_description')}</p>
                                        </div>
                                        <button
                                            type="button"
                                            className="appearance-reset-button"
                                            onClick={resetAppearance}
                                        >
                                            <RotateCcw size={13} aria-hidden="true" />
                                            {t('appearance_reset')}
                                        </button>
                                    </header>

                                    <div className="appearance-panel-section">
                                        <h3>{t('appearance_accent')}</h3>
                                        <div className="appearance-accent-options">
                                            {appearanceAccentOptions.map((option) => (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    className={`appearance-accent-option ${accent === option.value ? 'is-selected' : ''}`}
                                                    onClick={() => setAccent(option.value)}
                                                    aria-pressed={accent === option.value}
                                                    title={option.label}
                                                >
                                                    <span className={`appearance-color-swatch ${option.swatchClass}`} />
                                                    <span>{option.label}</span>
                                                    {accent === option.value && <Check size={14} aria-hidden="true" />}
                                                </button>
                                            ))}
                                        </div>
                                        <label className={`appearance-custom-accent ${accent === 'custom' ? 'is-selected' : ''}`}>
                                            <span className="appearance-custom-accent-copy">
                                                <span
                                                    className="appearance-color-swatch"
                                                    style={{ backgroundColor: customAccentColor }}
                                                />
                                                <span>{t('appearance_custom_color')}</span>
                                                <code>{customAccentColor.toUpperCase()}</code>
                                                {accent === 'custom' && <Check size={14} aria-hidden="true" />}
                                            </span>
                                            <input
                                                type="color"
                                                value={customAccentColor}
                                                onChange={(event) => setCustomAccentColor(event.currentTarget.value)}
                                                aria-label={t('appearance_custom_color')}
                                            />
                                        </label>
                                    </div>

                                    <div className="appearance-panel-section">
                                        <h3>{t('appearance_text_size')}</h3>
                                        <div className="appearance-size-options">
                                            {appearanceFontSizeOptions.map((option) => (
                                                <button
                                                    key={option.value}
                                                    type="button"
                                                    className={`appearance-size-option ${fontSize === option.value ? 'is-selected' : ''}`}
                                                    onClick={() => setFontSize(option.value)}
                                                    aria-pressed={fontSize === option.value}
                                                >
                                                    <span className={`appearance-size-sample appearance-size-sample-${option.value}`}>A</span>
                                                    {option.label}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="appearance-panel-section">
                                        <label htmlFor="appearance-font-family">{t('appearance_font_family')}</label>
                                        <select
                                            id="appearance-font-family"
                                            className="appearance-font-select"
                                            value={fontFamily}
                                            onChange={(event) => {
                                                const value = event.currentTarget.value;
                                                const selectedFont = appearanceFontOptions.find((option) => option.value === value);
                                                if (selectedFont) {
                                                    setFontFamily(selectedFont.value);
                                                }
                                            }}
                                        >
                                            {appearanceFontOptions.map((option) => (
                                                <option key={option.value} value={option.value}>{option.label}</option>
                                            ))}
                                        </select>
                                    </div>
                                </section>
                            )}
                        </div>

                        <div className="relative" ref={langDropdownRef}>
                            <button
                                className="topbar-icon-btn flex items-center gap-1.5"
                                onClick={() => setLangDropdownOpen(prev => !prev)}
                                aria-label="Select language"
                            >
                                <span className="text-base leading-none">{locale === 'es' ? '🇪🇸' : '🇺🇸'}</span>
                                <i className="fas fa-chevron-down text-[10px] opacity-60" />
                            </button>
                            {langDropdownOpen && (
                                <div className="absolute right-0 top-full mt-2 w-36 rounded-xl border border-gray-200 bg-white py-1 shadow-lg dark:border-gray-700 dark:bg-gray-800 z-50">
                                    <button
                                        onClick={() => { if (locale !== 'es') toggleLocale(); setLangDropdownOpen(false); }}
                                        className={`flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-700 ${locale === 'es' ? 'font-semibold text-emerald-600' : 'text-gray-700 dark:text-gray-300'}`}
                                    >
                                        <span>🇪🇸</span>
                                        <span>Español</span>
                                        {locale === 'es' && <i className="fas fa-check ml-auto text-xs text-emerald-600" />}
                                    </button>
                                    <button
                                        onClick={() => { if (locale !== 'en') toggleLocale(); setLangDropdownOpen(false); }}
                                        className={`flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors hover:bg-gray-100 dark:hover:bg-gray-700 ${locale === 'en' ? 'font-semibold text-emerald-600' : 'text-gray-700 dark:text-gray-300'}`}
                                    >
                                        <span>🇺🇸</span>
                                        <span>English</span>
                                        {locale === 'en' && <i className="fas fa-check ml-auto text-xs text-emerald-600" />}
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="topbar-divider" />

                        <button
                            className="topbar-icon-btn topbar-logout-btn"
                            onClick={handleLogout}
                            aria-label={t('nav_logout')}
                            title={t('nav_logout')}
                        >
                            <i className="fas fa-arrow-right-from-bracket" />
                        </button>
                    </div>
                </header>
                <div className="app-main-content">
                    {children}
                </div>
            </div>
        </div>
    )
}