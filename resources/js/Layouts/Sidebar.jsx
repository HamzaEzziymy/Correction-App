import React from 'react'
import { Link, usePage } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';
import { FaBookOpen, FaGraduationCap, FaUser } from 'react-icons/fa';


function Sidebar({sidebarOpen, setSidebarOpen, mobileMenuOpen, setMobileMenuOpen}) {
    const pageUrl = usePage().url;
    const activeSection = new URLSearchParams(
        pageUrl.split('#')[0].split('?')[1] ?? '',
    ).get('section');

    // Navigation items
    const navigation = [
        {
            name: 'Filières & niveaux',
            icon: <FaGraduationCap size={20} />,
            href: route('academic-catalog.index', { section: 'filieres' }),
            current:
                route().current('academic-catalog.index') &&
                (activeSection === 'filieres' || activeSection === null),
        },
        {
            name: 'Modules & éléments',
            icon: <FaBookOpen size={20} />,
            href: route('academic-catalog.index', { section: 'modules' }),
            current:
                route().current('academic-catalog.index') &&
                activeSection === 'modules',
        },
        {
            name: 'Mon profil',
            icon: <FaUser size={20} />,
            href: route('profile.edit'),
            current: route().current('profile.edit'),
        },
    ];

  return (
    <>
        {/* Sidebar for mobile */}
        <div className={`fixed inset-y-0 left-0 z-50 w-64 transform bg-white dark:bg-slate-900 transition-transform duration-300 ease-in-out lg:hidden ${
            mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
            <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
                <ApplicationLogo showName className="text-slate-800 dark:text-slate-200" />
                <button
                    onClick={() => setMobileMenuOpen(false)}
                    className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            <nav className="mt-5 space-y-1 px-3">
                {navigation.map((item) => (
                    <Link
                        key={item.name}
                        href={item.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`group flex flex-col items-center justify-center gap-2 rounded-lg px-3 py-3 text-center text-xs font-medium transition-colors ${
                            item.current
                                ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                                : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                    >
                        {item.icon && <span>{item.icon}</span>}
                        <span className="leading-tight">{item.name}</span>
                    </Link>
                ))}
            </nav>
        </div>

        {/* Sidebar for desktop */}
        <div className={`hidden lg:fixed lg:inset-y-0 lg:z-50 lg:flex lg:flex-col transition-all duration-300 ${
            sidebarOpen ? 'lg:w-64' : 'lg:w-20'
        }`}>
            <div className="flex grow flex-col gap-y-5 overflow-y-auto border-r border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-800">
                    {sidebarOpen && (
                        <ApplicationLogo showName className="text-slate-800 dark:text-slate-200" />
                    )}
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="rounded-md p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                    >
                        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                                d={sidebarOpen ? "M11 19l-7-7 7-7m8 14l-7-7 7-7" : "M13 5l7 7-7 7M5 5l7 7-7 7"} />
                        </svg>
                    </button>
                </div>
                <nav className="flex flex-1 flex-col px-3">
                    <ul className="space-y-1">
                        {navigation.map((item) => (
                            <li key={item.name}>
                                <Link
                                    href={item.href}
                                    className={`group flex flex-col items-center justify-center gap-2 rounded-lg px-2 py-3 text-center text-xs font-medium transition-colors ${
                                        item.current
                                            ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                                            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                                    }`}
                                >
                                    <span>{item.icon}</span>
                                    <span className="leading-tight">{item.name}</span>
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
        </div>
    </>
  )
}

export default Sidebar
