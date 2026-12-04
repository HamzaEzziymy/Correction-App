import { usePage } from '@inertiajs/react';
import { useRef, useState, useEffect } from 'react';
import { FaChevronDown, FaGraduationCap, FaTimes } from 'react-icons/fa';
import { useFiliereFilter } from '@/Context/FiliereFilterContext';

export default function FiliereFilterBar() {
    const { filieres = [] } = usePage().props;
    const { selectedFiliere, setSelectedFiliere } = useFiliereFilter();
    const [open, setOpen] = useState(false);
    const ref = useRef(null);

    const selected = filieres.find((f) => f.id_filiere === selectedFiliere) ?? null;

    // Close on outside click
    useEffect(() => {
        const handler = (e) => {
            if (ref.current && !ref.current.contains(e.target)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    if (filieres.length === 0) return null;

    return (
        <div ref={ref} className="relative flex items-center">
            {/* Trigger button */}
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className={`group flex items-center gap-2 rounded-xl border px-3 py-1.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-1 ${
                    selected
                        ? 'border-teal-500 bg-teal-50 text-teal-800 dark:border-teal-700 dark:bg-teal-950/50 dark:text-teal-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
            >
                <FaGraduationCap className={`h-3.5 w-3.5 shrink-0 ${selected ? 'text-teal-600 dark:text-teal-400' : 'text-slate-400'}`} />

                <span className="hidden max-w-[140px] truncate sm:block">
                    {selected ? selected.nom_filiere : 'Toutes les filières'}
                </span>

                {selected ? (
                    <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => { e.stopPropagation(); setSelectedFiliere(null); setOpen(false); }}
                        onKeyDown={(e) => e.key === 'Enter' && (e.stopPropagation(), setSelectedFiliere(null))}
                        className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-teal-200 text-teal-700 hover:bg-teal-300 dark:bg-teal-800 dark:text-teal-200 dark:hover:bg-teal-700"
                        title="Effacer le filtre"
                    >
                        <FaTimes className="h-2.5 w-2.5" />
                    </span>
                ) : (
                    <FaChevronDown className={`h-3 w-3 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
                )}
            </button>

            {/* Dropdown */}
            {open && (
                <div className="absolute right-0 top-full z-50 mt-2 w-64 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    {/* Header */}
                    <div className="border-b border-slate-100 px-3 py-2 dark:border-slate-800">
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            Filtrer par filière
                        </p>
                    </div>

                    <div className="py-1">
                        {/* All option */}
                        <button
                            type="button"
                            onClick={() => { setSelectedFiliere(null); setOpen(false); }}
                            className={`flex w-full items-center gap-3 px-3 py-2.5 text-sm transition hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                !selected ? 'font-semibold text-teal-700 dark:text-teal-400' : 'text-slate-700 dark:text-slate-300'
                            }`}
                        >
                            <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                !selected ? 'bg-teal-100 dark:bg-teal-950/60' : 'bg-slate-100 dark:bg-slate-800'
                            }`}>
                                <FaGraduationCap className={`h-3.5 w-3.5 ${!selected ? 'text-teal-600 dark:text-teal-400' : 'text-slate-500'}`} />
                            </span>
                            <span className="flex-1 text-left">Toutes les filières</span>
                            {!selected && (
                                <span className="h-2 w-2 rounded-full bg-teal-500" />
                            )}
                        </button>

                        {/* Divider */}
                        <div className="mx-3 my-1 border-t border-slate-100 dark:border-slate-800" />

                        {/* Filière options */}
                        {filieres.map((f) => {
                            const isActive = selectedFiliere === f.id_filiere;
                            return (
                                <button
                                    key={f.id_filiere}
                                    type="button"
                                    onClick={() => { setSelectedFiliere(f.id_filiere); setOpen(false); }}
                                    className={`flex w-full items-center gap-3 px-3 py-2.5 text-sm transition hover:bg-slate-50 dark:hover:bg-slate-800 ${
                                        isActive ? 'bg-teal-50/60 dark:bg-teal-950/30' : ''
                                    }`}
                                >
                                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold ${
                                        isActive
                                            ? 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                                    }`}>
                                        {f.code_filiere ?? '—'}
                                    </span>
                                    <span className={`flex-1 truncate text-left ${isActive ? 'font-semibold text-teal-800 dark:text-teal-200' : 'text-slate-700 dark:text-slate-300'}`}>
                                        {f.nom_filiere}
                                    </span>
                                    {isActive && (
                                        <span className="h-2 w-2 shrink-0 rounded-full bg-teal-500" />
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
