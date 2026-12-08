import React from 'react';
import { Link } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import {
    FaBookOpen,
    FaGraduationCap,
    FaHome,
    FaUser,
    FaUserGraduate,
} from 'react-icons/fa';

function SidebarLink({ item, sidebarOpen, onClose }) {
    let active = false;
    try {
        active = route().current(item.routeName);
    } catch {
        active = false;
    }

    return (
        <li>
            <Link
                href={item.href()}
                onClick={onClose}
                title={!sidebarOpen ? item.label : undefined}
                className={`group flex items-center rounded-xl transition-all duration-150 ${
                    sidebarOpen ? 'gap-3 px-3.5 py-2.5' : 'justify-center p-3'
                } ${
                    active
                        ? 'bg-teal-50 text-teal-800 shadow-xs ring-1 ring-teal-200/80 dark:bg-teal-950/60 dark:text-teal-200 dark:ring-teal-800/60'
                        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/80 dark:hover:text-white'
                }`}
            >
                <span
                    className={`shrink-0 transition-colors ${
                        active
                            ? 'text-teal-700 dark:text-teal-300'
                            : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200'
                    }`}
                >
                    {item.icon}
                </span>
                {sidebarOpen && (
                    <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold leading-tight">
                            {item.label}
                        </span>
                        {item.subtitle && (
                            <span
                                className={`mt-0.5 block truncate text-[11px] ${
                                    active
                                        ? 'text-teal-600/90 dark:text-teal-300/80'
                                        : 'text-slate-400 dark:text-slate-500'
                                }`}
                            >
                                {item.subtitle}
                            </span>
                        )}
                    </span>
                )}
            </Link>
        </li>
    );
}

const navSections = [
    {
        heading: 'Général',
        items: [
            {
                label: 'Tableau de bord',
                icon: <FaHome size={18} />,
                routeName: 'dashboard',
                href: () => route('dashboard'),
            },
        ],
    },
    {
        heading: 'Catalogue Académique',
        items: [
            {
                label: 'Structure académique',
                subtitle: 'Filières · Niveaux · Semestres',
                icon: <FaGraduationCap size={18} />,
                routeName: 'structure.index',
                href: () => route('structure.index'),
            },
            {
                label: 'Modules & Éléments',
                subtitle: 'Modules · Éléments constitutifs',
                icon: <FaBookOpen size={18} />,
                routeName: 'modules-elements.index',
                href: () => route('modules-elements.index'),
            },
        ],
    },
    {
        heading: 'Notes',
        items: [
            {
                label: 'Examens des Modules',
                subtitle: 'Examens · Notes',
                icon: <FaUserGraduate size={18} />,
                routeName: 'etudiants.index',
                href: () => route('etudiants.index'),
            },
        ],
    },
    {
        heading: 'Compte',
        items: [
            {
                label: 'Mon profil',
                icon: <FaUser size={18} />,
                routeName: 'profile.edit',
                href: () => route('profile.edit'),
            },
        ],
    },
];

function SidebarInner({ sidebarOpen, setSidebarOpen, onClose, isMobile }) {
    const expanded = isMobile || sidebarOpen;

    return (
        <div className="flex grow flex-col overflow-y-auto border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
                {expanded && (
                    <ApplicationLogo showName className="text-slate-800 dark:text-slate-200" />
                )}
                {isMobile ? (
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Fermer le menu"
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                ) : (
                    <button
                        type="button"
                        onClick={() => setSidebarOpen((v) => !v)}
                        aria-label={sidebarOpen ? 'Réduire le menu' : 'Développer le menu'}
                        className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d={sidebarOpen ? 'M11 19l-7-7 7-7m8 14l-7-7 7-7' : 'M13 5l7 7-7 7M5 5l7 7-7 7'}
                            />
                        </svg>
                    </button>
                )}
            </div>

            <nav className="flex flex-1 flex-col gap-5 px-3 py-5">
                {navSections.map((section) => (
                    <div key={section.heading}>
                        {expanded && (
                            <p className="mb-1.5 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                                {section.heading}
                            </p>
                        )}
                        <ul className="space-y-1">
                            {section.items.map((item) => (
                                <SidebarLink
                                    key={item.routeName}
                                    item={item}
                                    sidebarOpen={expanded}
                                    onClose={onClose}
                                />
                            ))}
                        </ul>
                    </div>
                ))}
            </nav>
        </div>
    );
}

export default function Sidebar({ sidebarOpen, setSidebarOpen, mobileMenuOpen, setMobileMenuOpen }) {
    return (
        <>
            <div
                className={`fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-300 ease-in-out lg:hidden ${
                    mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <SidebarInner
                    sidebarOpen={true}
                    setSidebarOpen={setSidebarOpen}
                    onClose={() => setMobileMenuOpen(false)}
                    isMobile={true}
                />
            </div>

            <div
                className={`hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:flex-col transition-all duration-300 ${
                    sidebarOpen ? 'lg:w-64' : 'lg:w-20'
                }`}
            >
                <SidebarInner
                    sidebarOpen={sidebarOpen}
                    setSidebarOpen={setSidebarOpen}
                    onClose={null}
                    isMobile={false}
                />
            </div>
        </>
    );
}
