import ApplicationLogo from '@/Components/ApplicationLogo';
import ThemeToggle from '@/Components/ThemeToggle';

export default function GuestLayout({ children }) {
    return (
        <div className="min-h-screen bg-[#f4f7f6] text-slate-900 dark:bg-slate-950 dark:text-slate-100 lg:flex">
            <aside className="relative hidden min-h-screen overflow-hidden bg-[#123d46] text-white lg:flex lg:w-[52%] lg:flex-col lg:justify-between lg:px-14 lg:py-12 xl:px-20">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-32 -top-32 h-[28rem] w-[28rem] rounded-full border border-white/10"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-48 -left-40 h-[34rem] w-[34rem] rounded-full border border-white/10"
                />
                <div className="relative z-10">
                    <div className="flex items-center gap-4">
                        <img
                            src="/logo.png"
                            alt="Faculté de Médecine, de Pharmacie et de Médecine Dentaire de Fès — Université Sidi Mohamed Ben Abdellah"
                            className="h-auto w-full max-w-[34rem] rounded-lg bg-white p-2"
                        />
                    </div>
                </div>

                <div className="relative z-10 max-w-xl py-16">
                    <p className="mb-5 text-xs font-semibold uppercase tracking-[0.24em] text-teal-200">
                        Faculté de Médecine et de Pharmacie de Fès
                    </p>
                    <h1 className="text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">
                        La correction des examens,
                        <span className="mt-2 block text-teal-200">
                            avec rigueur et sérénité.
                        </span>
                    </h1>
                    <p className="mt-6 max-w-lg text-base leading-7 text-slate-200">
                        Une plateforme dédiée au suivi et à la correction des
                        examens de la faculté.
                    </p>

                    <div className="mt-12 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-5 backdrop-blur-sm">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-300/15 text-teal-200">
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 24 24"
                                fill="none"
                                className="h-5 w-5"
                            >
                                <path
                                    d="M7 3.75h7l4 4V20a.75.75 0 0 1-.75.75h-10.5A.75.75 0 0 1 6 20V4.5a.75.75 0 0 1 .75-.75Z"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinejoin="round"
                                />
                                <path
                                    d="M14 4v4h4m-9 4h6m-6 3h6m-6 3h3"
                                    stroke="currentColor"
                                    strokeWidth="1.7"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </span>
                        <div>
                            <p className="text-sm font-semibold">
                                Un espace académique sécurisé
                            </p>
                            <p className="mt-1 text-xs text-slate-300">
                                Réservé aux équipes pédagogiques autorisées
                            </p>
                        </div>
                    </div>
                </div>

                <p className="relative z-10 text-xs text-slate-300">
                    Université Sidi Mohamed Ben Abdellah · Fès
                </p>
            </aside>

            <main className="relative flex min-h-screen w-full items-center justify-center px-5 py-10 sm:px-8 lg:w-[48%] lg:px-12">
                <div className="absolute right-5 top-5 sm:right-8 lg:right-10 lg:top-8">
                    <ThemeToggle />
                </div>
                <div className="w-full max-w-[27rem]">
                    <div className="mb-10 flex items-center justify-between lg:hidden">
                        <ApplicationLogo
                            showName
                            className="text-slate-900 dark:text-white"
                        />
                    </div>
                {children}
                </div>
            </main>
        </div>
    );
}


