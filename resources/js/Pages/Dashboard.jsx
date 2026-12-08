import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';
import {
    FaArrowRight,
    FaBookOpen,
    FaCalendarAlt,
    FaGraduationCap,
    FaLayerGroup,
    FaPuzzlePiece,
    FaUser,
    FaUserGraduate,
} from 'react-icons/fa';

function StatCard({ title, value, icon: Icon, iconClassName }) {
    return (
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-4">
                <div>
                    <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {title}
                    </p>
                    <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 dark:text-white">
                        {value}
                    </p>
                </div>
                <span
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${iconClassName}`}
                >
                    <Icon aria-hidden="true" className="h-5 w-5" />
                </span>
            </div>
            <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                Dans le catalogue académique
            </p>
        </article>
    );
}

export default function Dashboard({ stats }) {
    const user = usePage().props.auth.user;
    const statCards = [
        {
            title: 'Filières',
            value: stats.filieres,
            icon: FaGraduationCap,
            iconClassName:
                'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
        },
        {
            title: 'Niveaux',
            value: stats.niveaux,
            icon: FaLayerGroup,
            iconClassName:
                'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/50 dark:text-indigo-300',
        },
        {
            title: 'Semestres',
            value: stats.semestres ?? 0,
            icon: FaCalendarAlt,
            iconClassName:
                'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
        },
        {
            title: 'Modules',
            value: stats.modules,
            icon: FaBookOpen,
            iconClassName:
                'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
        },
        {
            title: 'Éléments',
            value: stats.elements,
            icon: FaPuzzlePiece,
            iconClassName:
                'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
        },
    ];

    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
                    Tableau de bord
                </h1>
            }
        >
            <Head title="Tableau de bord" />

            <div className="mx-auto max-w-7xl space-y-6">
                <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-sm font-medium text-teal-700 dark:text-teal-300">
                            Espace académique
                        </p>
                        <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                            Bonjour, {user.name}
                        </h2>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                            Voici un aperçu de votre structure académique.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2.5">
                        <Link
                            href={route('structure.index')}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:focus:ring-offset-slate-950"
                        >
                            <FaGraduationCap aria-hidden="true" className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                            Structure académique
                        </Link>
                        <Link
                            href={route('modules-elements.index')}
                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:bg-teal-600 dark:hover:bg-teal-500 dark:focus:ring-offset-slate-950"
                        >
                            Modules &amp; Éléments
                            <FaArrowRight aria-hidden="true" className="h-3 w-3" />
                        </Link>
                    </div>
                </section>

                <section
                    aria-label="Statistiques du catalogue académique"
                    className="grid gap-4 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
                >
                    {statCards.map((card) => (
                        <StatCard key={card.title} {...card} />
                    ))}
                </section>

                <section className="grid gap-6 lg:grid-cols-3">
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 lg:col-span-2 sm:p-6">
                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                            <div>
                                <h3 className="font-semibold text-slate-900 dark:text-white">
                                    Structure académique
                                </h3>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    Une vue centralisée des composantes du
                                    catalogue.
                                </p>
                            </div>
                            <Link
                                href={route('structure.index')}
                                className="inline-flex items-center gap-2 text-sm font-semibold text-teal-700 transition hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:text-teal-300 dark:hover:text-teal-200"
                            >
                                Parcourir
                                <FaArrowRight
                                    aria-hidden="true"
                                    className="h-3 w-3"
                                />
                            </Link>
                        </div>
                        <div className="mt-5 grid gap-3 sm:grid-cols-2">
                            {statCards.map(({ title, value, icon: Icon, iconClassName }) => (
                                <div
                                    key={title}
                                    className="flex items-center gap-3 rounded-xl border border-slate-100 p-3 dark:border-slate-800"
                                >
                                    <span
                                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${iconClassName}`}
                                    >
                                        <Icon
                                            aria-hidden="true"
                                            className="h-4 w-4"
                                        />
                                    </span>
                                    <span className="min-w-0 flex-1 text-sm font-medium text-slate-700 dark:text-slate-300">
                                        {title}
                                    </span>
                                    <span className="text-sm font-semibold text-slate-900 dark:text-white">
                                        {value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6">
                        <h3 className="font-semibold text-slate-900 dark:text-white">
                            Accès rapide
                        </h3>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Raccourcis vers vos espaces.
                        </p>
                        <div className="mt-4 space-y-2">
                            <Link
                                href={route('structure.index')}
                                className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:hover:bg-slate-800"
                            >
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                    <FaGraduationCap
                                        aria-hidden="true"
                                        className="h-4 w-4"
                                    />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                                        Structure académique
                                    </span>
                                    <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                                        Filières, niveaux &amp; semestres
                                    </span>
                                </span>
                                <FaArrowRight
                                    aria-hidden="true"
                                    className="h-3 w-3 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700 dark:group-hover:text-teal-300"
                                />
                            </Link>
                            <Link
                                href={route('modules-elements.index')}
                                className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:hover:bg-slate-800"
                            >
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                                    <FaBookOpen
                                        aria-hidden="true"
                                        className="h-4 w-4"
                                    />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                                        Modules &amp; Éléments
                                    </span>
                                    <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                                        Unités d'enseignement &amp; composantes
                                    </span>
                                </span>
                                <FaArrowRight
                                    aria-hidden="true"
                                    className="h-3 w-3 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700 dark:group-hover:text-teal-300"
                                />
                            </Link>
                            <Link
                                href={route('etudiants.index')}
                                className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:hover:bg-slate-800"
                            >
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                                    <FaUserGraduate
                                        aria-hidden="true"
                                        className="h-4 w-4"
                                    />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                                        Examens des Modules
                                    </span>
                                    <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                                        Créer des examens par module &amp; notes
                                    </span>
                                </span>
                                <FaArrowRight
                                    aria-hidden="true"
                                    className="h-3 w-3 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700 dark:group-hover:text-teal-300"
                                />
                            </Link>
                            <Link
                                href={route('profile.edit')}
                                className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:hover:bg-slate-800"
                            >
                                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    <FaUser
                                        aria-hidden="true"
                                        className="h-4 w-4"
                                    />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="block text-sm font-medium text-slate-800 dark:text-slate-200">
                                        Mon profil
                                    </span>
                                    <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                                        Gérer vos informations
                                    </span>
                                </span>
                                <FaArrowRight
                                    aria-hidden="true"
                                    className="h-3 w-3 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-teal-700 dark:group-hover:text-teal-300"
                                />
                            </Link>
                        </div>
                    </div>
                </section>
            </div>
        </AuthenticatedLayout>
    );
}
