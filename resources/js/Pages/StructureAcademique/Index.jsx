import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CatalogItemModal from '@/Components/CatalogItemModal';
import { Head, Link, router } from '@inertiajs/react';
import { useMemo, useState } from 'react';
import { useFiliereFilter } from '@/Context/FiliereFilterContext';
import {
    FaBookOpen,
    FaCalendarAlt,
    FaCheckCircle,
    FaChevronDown,
    FaChevronRight,
    FaEdit,
    FaExclamationCircle,
    FaGraduationCap,
    FaLayerGroup,
    FaPlus,
    FaSearch,
    FaTrashAlt,
} from 'react-icons/fa';

const deleteTexts = {
    filiere: 'Supprimer cette filière détachera ses niveaux associés.',
    niveau: 'Supprimer ce niveau détachera ses semestres associés.',
    semestre: 'Supprimer ce semestre détachera ses modules associés.',
};

function SemestreRow({ semestre, onEdit, onDelete }) {
    return (
        <tr className="group bg-sky-50/25 transition-colors hover:bg-sky-50/70 dark:bg-sky-950/10 dark:hover:bg-sky-950/30">
            <td className="w-16 px-4 py-2.5">
                <div className="flex items-center justify-end pr-1">
                    <span className="h-5 w-4 rounded-bl-md border-b-2 border-l-2 border-sky-300 dark:border-sky-800" />
                </div>
            </td>
            <td className="px-4 py-2.5">
                <div className="flex items-center gap-2.5 pl-10">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300">
                        <FaCalendarAlt className="h-3 w-3" />
                    </span>
                    <div>
                        <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                            {semestre.nom_semestre}
                        </div>
                    </div>
                </div>
            </td>
            <td className="px-4 py-2.5">
                <span className="inline-flex items-center rounded-md bg-sky-100 px-2 py-0.5 font-mono text-xs font-bold text-sky-800 dark:bg-sky-950 dark:text-sky-300">
                    {semestre.code_semestre}
                </span>
            </td>
            <td className="px-4 py-2.5">
                <span className="inline-flex items-center rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-sky-200/70 dark:bg-sky-950/50 dark:text-sky-300 dark:ring-sky-800/60">
                    Semestre
                </span>
            </td>
            <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                {semestre.credits_requis != null ? (
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                        {semestre.credits_requis} ECTS
                    </span>
                ) : (
                    '—'
                )}
            </td>
            <td className="px-4 py-2.5 text-xs">
                <Link
                    href={route('modules-elements.index', { semestre: semestre.id_semestre })}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1 font-medium text-amber-800 transition hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
                    title="Voir les modules de ce semestre"
                >
                    <FaBookOpen className="h-3 w-3" />
                    <span>{semestre.modules_count ?? 0} module(s)</span>
                </Link>
            </td>
            <td className="px-4 py-2.5 text-right">
                <div className="inline-flex items-center gap-1 opacity-75 transition group-hover:opacity-100">
                    <button
                        type="button"
                        onClick={() => onEdit('semestre', semestre)}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        title="Modifier ce semestre"
                    >
                        <FaEdit className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete('semestre', semestre.id_semestre, semestre.nom_semestre)}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                        title="Supprimer ce semestre"
                    >
                        <FaTrashAlt className="h-3.5 w-3.5" />
                    </button>
                </div>
            </td>
        </tr>
    );
}

function NiveauRow({ niveau, expanded, onToggle, onEdit, onDelete, onAdd, searchQ }) {
    const semestres = useMemo(() => {
        const list = niveau.semestres ?? [];
        if (!searchQ) return list;
        const niveauMatches =
            niveau.nom_niveau?.toLowerCase().includes(searchQ) ||
            niveau.code_niveau?.toLowerCase().includes(searchQ);
        if (niveauMatches) return list;
        return list.filter(
            (s) =>
                s.nom_semestre?.toLowerCase().includes(searchQ) ||
                s.code_semestre?.toLowerCase().includes(searchQ)
        );
    }, [niveau, searchQ]);

    return (
        <>
            <tr
                className={`group transition-colors ${
                    expanded
                        ? 'bg-indigo-50/40 dark:bg-indigo-950/20'
                        : 'bg-slate-50/40 hover:bg-indigo-50/30 dark:bg-slate-900/40 dark:hover:bg-indigo-950/15'
                }`}
            >
                <td className="w-16 px-4 py-3">
                    <div className="flex items-center gap-1.5 pl-3">
                        <span className="h-4 w-3 rounded-bl-sm border-b-2 border-l-2 border-indigo-300 dark:border-indigo-800" />
                        <button
                            type="button"
                            onClick={onToggle}
                            aria-expanded={expanded}
                            className="inline-flex items-center gap-1 rounded-lg px-1.5 py-1 text-slate-500 transition hover:bg-indigo-100/70 hover:text-indigo-700 dark:text-slate-400 dark:hover:bg-indigo-950/60"
                            title={expanded ? 'Réduire' : 'Voir les semestres'}
                        >
                            {expanded ? (
                                <FaChevronDown className="h-3 w-3" />
                            ) : (
                                <FaChevronRight className="h-3 w-3" />
                            )}
                            <span className="text-xs font-bold">{semestres.length}</span>
                        </button>
                    </div>
                </td>
                <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5 pl-4">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            <FaLayerGroup className="h-3.5 w-3.5" />
                        </span>
                        <div>
                            <div className="text-sm font-semibold text-slate-900 dark:text-white">
                                {niveau.nom_niveau}
                            </div>
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                                Cycle / Ordre {niveau.semestre}
                            </div>
                        </div>
                    </div>
                </td>
                <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-md bg-indigo-100 px-2 py-0.5 font-mono text-xs font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300">
                        {niveau.code_niveau}
                    </span>
                </td>
                <td className="px-4 py-3">
                    <span className="inline-flex items-center rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-200/70 dark:bg-indigo-950/50 dark:text-indigo-300 dark:ring-indigo-800/60">
                        Niveau
                    </span>
                </td>
                <td className="px-4 py-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {niveau.credits_requis} ECTS
                </td>
                <td className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                    {semestres.length} semestre(s)
                </td>
                <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1 opacity-75 transition group-hover:opacity-100">
                        <button
                            type="button"
                            onClick={() => onAdd('semestre', niveau.id_niveau)}
                            className="inline-flex items-center gap-1 rounded-lg bg-sky-50 px-2 py-1 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 dark:bg-sky-950/50 dark:text-sky-300 dark:hover:bg-sky-950"
                            title="Ajouter un semestre à ce niveau"
                        >
                            <FaPlus className="h-2.5 w-2.5" />
                            <span>Semestre</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => onEdit('niveau', niveau)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                            title="Modifier ce niveau"
                        >
                            <FaEdit className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => onDelete('niveau', niveau.id_niveau, niveau.nom_niveau)}
                            className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                            title="Supprimer ce niveau"
                        >
                            <FaTrashAlt className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </td>
            </tr>

            {expanded &&
                (semestres.length === 0 ? (
                    <tr className="bg-sky-50/15 dark:bg-sky-950/10">
                        <td colSpan={7} className="py-3 pl-24 pr-4 text-xs text-slate-400">
                            Aucun semestre dans ce niveau.{' '}
                            <button
                                type="button"
                                onClick={() => onAdd('semestre', niveau.id_niveau)}
                                className="font-semibold text-sky-600 hover:underline dark:text-sky-400"
                            >
                                + Ajouter un semestre
                            </button>
                        </td>
                    </tr>
                ) : (
                    semestres.map((semestre) => (
                        <SemestreRow
                            key={semestre.id_semestre}
                            semestre={semestre}
                            onEdit={onEdit}
                            onDelete={onDelete}
                        />
                    ))
                ))}
        </>
    );
}

export default function StructureIndex({ filieres = [], success }) {
    const { selectedFiliere } = useFiliereFilter();
    const [search, setSearch] = useState('');
    const searchQ = search.toLowerCase().trim();

    const [openFilieres, setOpenFilieres] = useState(() => new Set());
    const [openNiveaux, setOpenNiveaux] = useState(() => new Set());

    const [modal, setModal] = useState({ open: false, type: 'filiere', item: null, parentId: null });
    const [delModal, setDelModal] = useState({ open: false, type: null, id: null, name: '' });

    // Apply global filière filter first
    const filteredByFiliere = useMemo(() => {
        if (selectedFiliere == null) return filieres;
        return filieres.filter((f) => f.id_filiere === selectedFiliere);
    }, [filieres, selectedFiliere]);

    const allNiveaux = useMemo(
        () => filteredByFiliere.flatMap((f) => f.niveaux ?? []),
        [filteredByFiliere]
    );

    const totalSemestres = useMemo(
        () => allNiveaux.reduce((sum, n) => sum + (n.semestres?.length ?? 0), 0),
        [allNiveaux]
    );

    const filteredFilieres = useMemo(() => {
        if (!searchQ) return filteredByFiliere;
        return filteredByFiliere.filter((f) => {
            const filiereMatches =
                f.nom_filiere?.toLowerCase().includes(searchQ) ||
                String(f.code_filiere ?? '').includes(searchQ);
            const niveauMatches = (f.niveaux ?? []).some(
                (n) =>
                    n.nom_niveau?.toLowerCase().includes(searchQ) ||
                    n.code_niveau?.toLowerCase().includes(searchQ) ||
                    (n.semestres ?? []).some(
                        (s) =>
                            s.nom_semestre?.toLowerCase().includes(searchQ) ||
                            s.code_semestre?.toLowerCase().includes(searchQ)
                    )
            );
            return filiereMatches || niveauMatches;
        });
    }, [filteredByFiliere, searchQ]);

    const toggleFiliere = (id) => {
        setOpenFilieres((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const toggleNiveau = (id) => {
        setOpenNiveaux((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const expandAll = () => {
        setOpenFilieres(new Set(filteredByFiliere.map((f) => f.id_filiere)));
        setOpenNiveaux(new Set(allNiveaux.map((n) => n.id_niveau)));
    };

    const collapseAll = () => {
        setOpenFilieres(new Set());
        setOpenNiveaux(new Set());
    };

    const openCreate = (type, parentId = null) =>
        setModal({ open: true, type, item: null, parentId });
    const openEdit = (type, item) =>
        setModal({ open: true, type, item, parentId: null });
    const closeModal = () =>
        setModal({ open: false, type: 'filiere', item: null, parentId: null });

    const confirmDelete = (type, id, name) =>
        setDelModal({ open: true, type, id, name });

    const executeDelete = () => {
        if (!delModal.type || !delModal.id) return;
        router.delete(route('academic-catalog.destroy', [delModal.type, delModal.id]), {
            preserveScroll: true,
            onSuccess: () => setDelModal({ open: false, type: null, id: null, name: '' }),
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                            Structure Académique
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Hiérarchie Filières → Niveaux → Semestres
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => openCreate('filiere')}
                        className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:bg-teal-600 dark:hover:bg-teal-500"
                    >
                        <FaPlus className="h-3.5 w-3.5" />
                        <span>Nouvelle filière</span>
                    </button>
                </div>
            }
        >
            <Head title="Structure Académique" />

            <div className="mx-auto max-w-7xl space-y-5">
                {success && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <FaCheckCircle className="h-5 w-5 shrink-0" />
                        <p className="text-sm font-medium">{success}</p>
                    </div>
                )}

                {/* KPI Strip */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {[
                        {
                            label: 'Filières',
                            value: filteredByFiliere.length,
                            Icon: FaGraduationCap,
                            badgeClass: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
                        },
                        {
                            label: 'Niveaux',
                            value: allNiveaux.length,
                            Icon: FaLayerGroup,
                            badgeClass: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300',
                        },
                        {
                            label: 'Semestres',
                            value: totalSemestres,
                            Icon: FaCalendarAlt,
                            badgeClass: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
                        },
                    ].map(({ label, value, Icon, badgeClass }) => (
                        <div
                            key={label}
                            className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div>
                                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                    {label}
                                </p>
                                <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                                    {value}
                                </p>
                            </div>
                            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${badgeClass}`}>
                                <Icon className="h-5 w-5" />
                            </span>
                        </div>
                    ))}
                </div>

                {/* Main Tree DataTable Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    {/* Toolbar */}
                    <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative w-full sm:max-w-xs">
                            <FaSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Rechercher filière, niveau, semestre…"
                                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            />
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={expandAll}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Tout développer
                            </button>
                            <button
                                type="button"
                                onClick={collapseAll}
                                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Tout réduire
                            </button>
                        </div>
                    </div>

                    {/* Tree Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                                <tr>
                                    <th className="w-16 px-4 py-3">Arbre</th>
                                    <th className="px-4 py-3">Désignation</th>
                                    <th className="px-4 py-3">Code</th>
                                    <th className="px-4 py-3">Entité</th>
                                    <th className="px-4 py-3">Crédits</th>
                                    <th className="px-4 py-3">Contenu</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredFilieres.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-14 text-center text-sm text-slate-400">
                                            <FaGraduationCap className="mx-auto mb-3 h-9 w-9 opacity-30" />
                                            <p>
                                                {searchQ
                                                    ? 'Aucun résultat pour cette recherche.'
                                                    : 'Aucune filière enregistrée pour le moment.'}
                                            </p>
                                            {!searchQ && (
                                                <button
                                                    type="button"
                                                    onClick={() => openCreate('filiere')}
                                                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300"
                                                >
                                                    <FaPlus className="h-3 w-3" />
                                                    Créer la première filière
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    filteredFilieres.map((filiere) => {
                                        const isFiliereOpen =
                                            Boolean(searchQ) || openFilieres.has(filiere.id_filiere);
                                        const niveaux = filiere.niveaux ?? [];

                                        return (
                                            <FragmentGroup key={filiere.id_filiere}>
                                                <tr
                                                    className={`group transition-colors ${
                                                        isFiliereOpen
                                                            ? 'bg-blue-50/40 dark:bg-blue-950/20'
                                                            : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                                                    }`}
                                                >
                                                    <td className="w-16 px-4 py-3.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleFiliere(filiere.id_filiere)}
                                                            aria-expanded={isFiliereOpen}
                                                            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-500 transition hover:bg-blue-100/70 hover:text-blue-700 dark:text-slate-400 dark:hover:bg-blue-950/60"
                                                            title={isFiliereOpen ? 'Réduire' : 'Voir les niveaux'}
                                                        >
                                                            {isFiliereOpen ? (
                                                                <FaChevronDown className="h-3 w-3" />
                                                            ) : (
                                                                <FaChevronRight className="h-3 w-3" />
                                                            )}
                                                            <span className="text-xs font-bold">{niveaux.length}</span>
                                                        </button>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex items-center gap-3">
                                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                                                <FaGraduationCap className="h-4 w-4" />
                                                            </span>
                                                            <div>
                                                                <div className="font-semibold text-slate-900 dark:text-white">
                                                                    {filiere.nom_filiere}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <span className="inline-flex items-center rounded-md bg-blue-100 px-2 py-0.5 font-mono text-xs font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                                                            {filiere.code_filiere != null
                                                                ? `#${filiere.code_filiere}`
                                                                : '—'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-[11px] font-semibold text-blue-700 ring-1 ring-blue-200/70 dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-800/60">
                                                            Filière
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs text-slate-400">—</td>
                                                    <td className="px-4 py-3.5 text-xs text-slate-500 dark:text-slate-400">
                                                        {niveaux.length} niveau(x)
                                                    </td>
                                                    <td className="px-4 py-3.5 text-right">
                                                        <div className="inline-flex items-center gap-1 opacity-75 transition group-hover:opacity-100">
                                                            <button
                                                                type="button"
                                                                onClick={() => openCreate('niveau', filiere.id_filiere)}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-indigo-50 px-2 py-1 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950/50 dark:text-indigo-300 dark:hover:bg-indigo-950"
                                                                title="Ajouter un niveau à cette filière"
                                                            >
                                                                <FaPlus className="h-2.5 w-2.5" />
                                                                <span>Niveau</span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => openEdit('filiere', filiere)}
                                                                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                                title="Modifier cette filière"
                                                            >
                                                                <FaEdit className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    confirmDelete('filiere', filiere.id_filiere, filiere.nom_filiere)
                                                                }
                                                                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                                                                title="Supprimer cette filière"
                                                            >
                                                                <FaTrashAlt className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>

                                                {isFiliereOpen &&
                                                    (niveaux.length === 0 ? (
                                                        <tr className="bg-indigo-50/15 dark:bg-indigo-950/10">
                                                            <td colSpan={7} className="py-3 pl-16 pr-4 text-xs text-slate-400">
                                                                Aucun niveau rattaché à cette filière.{' '}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openCreate('niveau', filiere.id_filiere)}
                                                                    className="font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                                                                >
                                                                    + Ajouter un niveau
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        niveaux.map((niveau) => (
                                                            <NiveauRow
                                                                key={niveau.id_niveau}
                                                                niveau={niveau}
                                                                expanded={
                                                                    Boolean(searchQ) ||
                                                                    openNiveaux.has(niveau.id_niveau)
                                                                }
                                                                onToggle={() => toggleNiveau(niveau.id_niveau)}
                                                                onEdit={openEdit}
                                                                onDelete={confirmDelete}
                                                                onAdd={openCreate}
                                                                searchQ={searchQ}
                                                            />
                                                        ))
                                                    ))}
                                            </FragmentGroup>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {modal.open && (
                <CatalogItemModal
                    type={modal.type}
                    item={modal.item}
                    parentId={modal.parentId}
                    parents={{ filieres, niveaux: allNiveaux }}
                    onClose={closeModal}
                    onSaved={closeModal}
                />
            )}

            {delModal.open && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
                    role="dialog"
                    aria-modal="true"
                >
                    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-center gap-3 text-rose-600 dark:text-rose-400">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 dark:bg-rose-950/60">
                                <FaExclamationCircle className="h-5 w-5" />
                            </span>
                            <div>
                                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                                    Confirmer la suppression
                                </h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                    Action irréversible
                                </p>
                            </div>
                        </div>
                        <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
                            Vous êtes sur le point de supprimer{' '}
                            <span className="font-bold text-slate-900 dark:text-white">
                                « {delModal.name} »
                            </span>
                            .
                        </p>
                        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                            {deleteTexts[delModal.type]}
                        </p>
                        <div className="mt-6 flex items-center justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setDelModal({ open: false, type: null, id: null, name: '' })}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                onClick={executeDelete}
                                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-500"
                            >
                                Supprimer
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}

function FragmentGroup({ children }) {
    return <>{children}</>;
}
