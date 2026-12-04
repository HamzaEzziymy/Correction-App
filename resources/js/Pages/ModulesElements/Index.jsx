import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CatalogItemModal from '@/Components/CatalogItemModal';
import ExcelImportModal from '@/Components/ExcelImportModal';
import ExcelExportModal from '@/Components/ExcelExportModal';
import Pagination from '@/Components/Pagination';
import { Head, router } from '@inertiajs/react';
import { useMemo, useState, useEffect } from 'react';
import { useFiliereFilter } from '@/Context/FiliereFilterContext';
import {
    FaBookOpen,
    FaCheckCircle,
    FaChevronDown,
    FaChevronRight,
    FaDownload,
    FaEdit,
    FaExclamationCircle,
    FaFileExcel,
    FaFilter,
    FaPlus,
    FaPuzzlePiece,
    FaSearch,
    FaTrashAlt,
} from 'react-icons/fa';

const typeColors = {
    COURS: 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300',
    TD: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
    TP: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    STAGE: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    default: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
};

const deleteTexts = {
    module: 'Supprimer ce module supprimera tous ses éléments constitutifs.',
    element: 'Êtes-vous sûr de vouloir supprimer cet élément de module ?',
};

function ElementRow({ element, onEdit, onDelete }) {
    const typeClass = typeColors[element.type_element] ?? typeColors.default;

    return (
        <tr className="group bg-emerald-50/20 transition-colors hover:bg-emerald-50/60 dark:bg-emerald-950/10 dark:hover:bg-emerald-950/25">
            <td className="w-16 px-4 py-2.5">
                <div className="flex items-center justify-end pr-1">
                    <span className="h-5 w-4 rounded-bl-md border-b-2 border-l-2 border-emerald-300 dark:border-emerald-800" />
                </div>
            </td>
            <td className="px-4 py-2.5">
                <div className="flex items-center gap-2.5 pl-6">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        <FaPuzzlePiece className="h-3 w-3" />
                    </span>
                    <span className="text-sm font-medium text-slate-800 dark:text-slate-200">
                        {element.nom_element}
                    </span>
                    {element.est_obligatoire ? (
                        <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700 ring-1 ring-teal-200/70 dark:bg-teal-950/50 dark:text-teal-300 dark:ring-teal-800/60">
                            Obligatoire
                        </span>
                    ) : (
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                            Optionnel
                        </span>
                    )}
                </div>
            </td>
            <td className="px-4 py-2.5">
                <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-bold ${typeClass}`}>
                    {element.type_element ?? '—'}
                </span>
            </td>
            <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                <div>
                    Coeff:{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">
                        {element.coefficient_element}
                    </span>
                </div>
                <div className="text-slate-400">Seuil: {element.seuil_validation}/20</div>
            </td>
            <td className="px-4 py-2.5 text-xs text-slate-400">—</td>
            <td className="px-4 py-2.5 text-xs text-slate-400">—</td>
            <td className="px-4 py-2.5 text-right">
                <div className="inline-flex items-center gap-1 opacity-75 transition group-hover:opacity-100">
                    <button
                        type="button"
                        onClick={() => onEdit('element', element)}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                        title="Modifier cet élément"
                    >
                        <FaEdit className="h-3.5 w-3.5" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete('element', element.id_element, element.nom_element)}
                        className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                        title="Supprimer cet élément"
                    >
                        <FaTrashAlt className="h-3.5 w-3.5" />
                    </button>
                </div>
            </td>
        </tr>
    );
}

export default function ModulesElementsIndex({
    modules = [],
    semestres = [],
    filieres = [],
    initialSemestre = '',
    success,
}) {
    const { selectedFiliere } = useFiliereFilter();

    const [search, setSearch] = useState('');

    // Keep in sync when user changes the global filter from the topbar
    useEffect(() => {
        setNiveauFilter('');
        setSemestreFilter('');
        setCurrentPage(1); // Reset pagination when global filter changes
    }, [selectedFiliere]);

    const [niveauFilter, setNiveauFilter] = useState('');
    const [semestreFilter, setSemestreFilter] = useState(initialSemestre ? String(initialSemestre) : '');
    const [natureFilter, setNatureFilter] = useState('');
    const [openModules, setOpenModules] = useState(() => new Set());
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    const [modal, setModal] = useState({
        open: false,
        type: 'module',
        item: null,
        parentId: null,
    });
    const [delModal, setDelModal] = useState({ open: false, type: null, id: null, name: '' });
    const [showExcelImport, setShowExcelImport] = useState(false);
    const [showExcelExport, setShowExcelExport] = useState(false);

    const searchQ = search.toLowerCase().trim();

    const natures = useMemo(
        () => [...new Set(modules.map((m) => m.nature).filter(Boolean))],
        [modules]
    );

    // Filter niveaux based on global filière filter
    const availableNiveaux = useMemo(() => {
        if (!selectedFiliere) return [];
        const filiere = filieres.find(f => f.id_filiere === selectedFiliere);
        return filiere?.niveaux ?? [];
    }, [filieres, selectedFiliere]);

    // Filter semestres based on selected niveau (or all if only filière selected)
    const availableSemestres = useMemo(() => {
        if (niveauFilter) {
            const niveau = availableNiveaux.find(n => String(n.id_niveau) === niveauFilter);
            return niveau?.semestres ?? [];
        } else if (selectedFiliere) {
            // Show all semestres from all niveaux in the selected filière
            return availableNiveaux.flatMap(n => n.semestres ?? []);
        } else {
            // Show all semestres
            return semestres;
        }
    }, [niveauFilter, availableNiveaux, selectedFiliere, semestres]);

    const filteredModules = useMemo(() => {
        return modules.filter((m) => {
            // Filter by semestre (which also respects filière and niveau through hierarchy)
            if (semestreFilter && String(m.id_semestre ?? '') !== semestreFilter) {
                return false;
            }
            
            // Filter by niveau if no specific semestre selected
            if (!semestreFilter && niveauFilter) {
                const moduleNiveauId = m.semestre?.id_niveau;
                if (String(moduleNiveauId ?? '') !== niveauFilter) {
                    return false;
                }
            }
            
            // Filter by global filière if no specific niveau/semestre selected
            if (!semestreFilter && !niveauFilter && selectedFiliere) {
                const moduleFiliereId = m.semestre?.niveau?.id_filiere;
                if (moduleFiliereId !== selectedFiliere) {
                    return false;
                }
            }
            
            if (natureFilter && m.nature !== natureFilter) {
                return false;
            }
            if (!searchQ) return true;

            const modMatches =
                m.nom_module?.toLowerCase().includes(searchQ) ||
                m.code_module?.toLowerCase().includes(searchQ) ||
                m.abreviation_module?.toLowerCase().includes(searchQ) ||
                m.nature?.toLowerCase().includes(searchQ);

            const elMatches = (m.elements ?? []).some(
                (el) =>
                    el.nom_element?.toLowerCase().includes(searchQ) ||
                    el.type_element?.toLowerCase().includes(searchQ)
            );

            return modMatches || elMatches;
        });
    }, [modules, selectedFiliere, niveauFilter, semestreFilter, natureFilter, searchQ]);

    // Pagination logic
    const totalPages = Math.ceil(filteredModules.length / itemsPerPage);
    const paginatedModules = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return filteredModules.slice(startIndex, endIndex);
    }, [filteredModules, currentPage, itemsPerPage]);

    const totalElements = useMemo(
        () => filteredModules.reduce((sum, m) => sum + (m.elements?.length ?? 0), 0),
        [filteredModules]
    );

    const toggleModule = (id) => {
        setOpenModules((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    };

    const expandAll = () => setOpenModules(new Set(paginatedModules.map((m) => m.id_module)));
    const collapseAll = () => setOpenModules(new Set());

    // Cascading filter handler for niveau
    const handleNiveauChange = (value) => {
        setNiveauFilter(value);
        setSemestreFilter(''); // Reset semestre when niveau changes
        setCurrentPage(1); // Reset pagination
    };
    
    // Reset pagination when filters change
    const handleSearchChange = (value) => {
        setSearch(value);
        setCurrentPage(1);
    };
    
    const handleSemestreChange = (value) => {
        setSemestreFilter(value);
        setCurrentPage(1);
    };
    
    const handleNatureChange = (value) => {
        setNatureFilter(value);
        setCurrentPage(1);
    };
    const openCreate = (type, parentId = null) =>
        setModal({ open: true, type, item: null, parentId });
    const openEdit = (type, item) =>
        setModal({ open: true, type, item, parentId: null });
    const closeModal = () =>
        setModal({ open: false, type: 'module', item: null, parentId: null });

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
                            Modules &amp; Éléments
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Hiérarchie Modules → Éléments constitutifs
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setShowExcelExport(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-xs transition hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 dark:border-blue-800 dark:bg-slate-800 dark:text-blue-300 dark:hover:bg-blue-950/40"
                        >
                            <FaDownload className="h-3.5 w-3.5" />
                            <span>Exporter</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setShowExcelImport(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow-xs transition hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 dark:border-emerald-800 dark:bg-slate-800 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                        >
                            <FaFileExcel className="h-3.5 w-3.5" />
                            <span>Importer</span>
                        </button>
                        <button
                            type="button"
                            onClick={() => openCreate('module', semestreFilter || null)}
                            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:bg-teal-600 dark:hover:bg-teal-500"
                        >
                            <FaPlus className="h-3.5 w-3.5" />
                            <span>Nouveau module</span>
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Modules & Éléments" />

            <div className="mx-auto max-w-7xl space-y-5">
                {success && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <FaCheckCircle className="h-5 w-5 shrink-0" />
                        <p className="text-sm font-medium">{success}</p>
                    </div>
                )}

                {/* KPI Strip */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Modules
                            </p>
                            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                                {filteredModules.length}
                            </p>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                            <FaBookOpen className="h-5 w-5" />
                        </span>
                    </div>

                    <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                                Éléments constitutifs
                            </p>
                            <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                                {totalElements}
                            </p>
                        </div>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <FaPuzzlePiece className="h-5 w-5" />
                        </span>
                    </div>
                </div>

                {/* Tree Table Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    {/* Toolbar */}
                    <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
                        <div className="flex flex-1 flex-wrap items-center gap-2.5">
                            <div className="relative w-full sm:max-w-xs">
                                <FaSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    placeholder="Rechercher module, code, élément…"
                                    className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                />
                            </div>

                            {/* Hierarchical Filters: Niveau → Semestre */}
                            {selectedFiliere && availableNiveaux.length > 0 && (
                                <div className="relative flex items-center">
                                    <FaFilter className="pointer-events-none absolute left-3 h-3 w-3 text-slate-400" />
                                    <select
                                        value={niveauFilter}
                                        onChange={(e) => handleNiveauChange(e.target.value)}
                                        aria-label="Filtrer par niveau"
                                        className="rounded-xl border border-slate-300 bg-white py-2 pl-8 pr-8 text-xs font-medium text-slate-700 shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="">Tous les niveaux</option>
                                        {availableNiveaux.map((n) => (
                                            <option key={n.id_niveau} value={String(n.id_niveau)}>
                                                {n.nom_niveau}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {availableSemestres.length > 0 && (
                                <div className="relative flex items-center">
                                    <select
                                        value={semestreFilter}
                                        onChange={(e) => handleSemestreChange(e.target.value)}
                                        aria-label="Filtrer par semestre"
                                        className="rounded-xl border border-slate-300 bg-white py-2 pl-3 pr-8 text-xs font-medium text-slate-700 shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="">
                                            {selectedFiliere || niveauFilter ? 'Tous les semestres' : 'Tous les semestres'}
                                        </option>
                                        {availableSemestres.map((s) => (
                                            <option key={s.id_semestre} value={String(s.id_semestre)}>
                                                {s.code_semestre} — {s.nom_semestre}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            )}

                            {natures.length > 0 && (
                                <select
                                    value={natureFilter}
                                    onChange={(e) => handleNatureChange(e.target.value)}
                                    aria-label="Filtrer par nature"
                                    className="rounded-xl border border-slate-300 bg-white py-2 pl-3 pr-8 text-xs font-medium text-slate-700 shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                >
                                    <option value="">Toutes natures</option>
                                    {natures.map((n) => (
                                        <option key={n} value={n}>
                                            {n}
                                        </option>
                                    ))}
                                </select>
                            )}

                            {/* Clear filters button */}
                            {(selectedFiliere || niveauFilter || semestreFilter || natureFilter || search) && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setNiveauFilter('');
                                        setSemestreFilter('');
                                        setNatureFilter('');
                                        setSearch('');
                                        setCurrentPage(1);
                                    }}
                                    className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                                    title="Réinitialiser tous les filtres"
                                >
                                    Réinitialiser
                                </button>
                            )}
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
                                    <th className="px-4 py-3">Module / Élément</th>
                                    <th className="px-4 py-3">Nature / Type</th>
                                    <th className="px-4 py-3">Coeff &amp; Seuil</th>
                                    <th className="px-4 py-3">Crédits</th>
                                    <th className="px-4 py-3">Rattachement</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {filteredModules.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-14 text-center text-sm text-slate-400">
                                            <FaBookOpen className="mx-auto mb-3 h-9 w-9 opacity-30" />
                                            <p>
                                                {searchQ || selectedFiliere || niveauFilter || semestreFilter || natureFilter
                                                    ? 'Aucun module ne correspond à vos critères.'
                                                    : 'Aucun module enregistré pour le moment.'}
                                            </p>
                                            {!searchQ && !selectedFiliere && !niveauFilter && !semestreFilter && !natureFilter && (
                                                <button
                                                    type="button"
                                                    onClick={() => openCreate('module')}
                                                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300"
                                                >
                                                    <FaPlus className="h-3 w-3" />
                                                    Créer le premier module
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedModules.map((mod) => {
                                        const isOpen =
                                            Boolean(searchQ) || openModules.has(mod.id_module);
                                        const elements = mod.elements ?? [];
                                        const filiereName =
                                            mod.semestre?.niveau?.filiere?.nom_filiere ?? null;

                                        return (
                                            <FragmentGroup key={mod.id_module}>
                                                <tr
                                                    className={`group transition-colors ${
                                                        isOpen
                                                            ? 'bg-amber-50/40 dark:bg-amber-950/20'
                                                            : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                                                    }`}
                                                >
                                                    <td className="w-16 px-4 py-3.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => toggleModule(mod.id_module)}
                                                            aria-expanded={isOpen}
                                                            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-slate-500 transition hover:bg-amber-100/70 hover:text-amber-800 dark:text-slate-400 dark:hover:bg-amber-950/60"
                                                            title={isOpen ? 'Réduire' : 'Voir les éléments'}
                                                        >
                                                            {isOpen ? (
                                                                <FaChevronDown className="h-3 w-3" />
                                                            ) : (
                                                                <FaChevronRight className="h-3 w-3" />
                                                            )}
                                                            <span className="text-xs font-bold">{elements.length}</span>
                                                        </button>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex items-center gap-3">
                                                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
                                                                <FaBookOpen className="h-4 w-4" />
                                                            </span>
                                                            <div>
                                                                <div className="font-semibold text-slate-900 dark:text-white">
                                                                    {mod.nom_module}
                                                                </div>
                                                                <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                                                    <span className="font-mono font-semibold text-amber-700 dark:text-amber-400">
                                                                        {mod.code_module}
                                                                    </span>
                                                                    <span>·</span>
                                                                    <span>{mod.abreviation_module}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <span className="inline-flex items-center rounded-md bg-blue-50 px-2 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                                            {mod.nature}
                                                        </span>
                                                        <span className="ml-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
                                                            Q{mod.quadrimestre}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                                                        <div>
                                                            Coeff:{' '}
                                                            <span className="font-semibold text-slate-900 dark:text-white">
                                                                {mod.coefficient_module}
                                                            </span>
                                                        </div>
                                                        <div className="text-slate-400">
                                                            Seuil: {mod.seuil_validation}/20
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                        {mod.credits_requis != null ? `${mod.credits_requis} ECTS` : '—'}
                                                    </td>
                                                    <td className="px-4 py-3.5 text-xs">
                                                        {mod.semestre ? (
                                                            <div>
                                                                <span className="font-semibold text-sky-700 dark:text-sky-400">
                                                                    {mod.semestre.code_semestre}
                                                                </span>
                                                                {filiereName && (
                                                                    <div className="truncate max-w-[160px] text-slate-400">
                                                                        {filiereName}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ) : (
                                                            <span className="text-slate-400">Non rattaché</span>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5 text-right">
                                                        <div className="inline-flex items-center gap-1 opacity-75 transition group-hover:opacity-100">
                                                            <button
                                                                type="button"
                                                                onClick={() => openCreate('element', mod.id_module)}
                                                                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-950"
                                                                title="Ajouter un élément à ce module"
                                                            >
                                                                <FaPlus className="h-2.5 w-2.5" />
                                                                <span>Élément</span>
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() => openEdit('module', mod)}
                                                                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                                title="Modifier ce module"
                                                            >
                                                                <FaEdit className="h-3.5 w-3.5" />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    confirmDelete('module', mod.id_module, mod.nom_module)
                                                                }
                                                                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                                                                title="Supprimer ce module"
                                                            >
                                                                <FaTrashAlt className="h-3.5 w-3.5" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>

                                                {isOpen &&
                                                    (elements.length === 0 ? (
                                                        <tr className="bg-emerald-50/15 dark:bg-emerald-950/10">
                                                            <td colSpan={7} className="py-3 pl-16 pr-4 text-xs text-slate-400">
                                                                Aucun élément constitutif dans ce module.{' '}
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openCreate('element', mod.id_module)}
                                                                    className="font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
                                                                >
                                                                    + Ajouter un élément
                                                                </button>
                                                            </td>
                                                        </tr>
                                                    ) : (
                                                        elements.map((el) => (
                                                            <ElementRow
                                                                key={el.id_element}
                                                                element={el}
                                                                onEdit={openEdit}
                                                                onDelete={confirmDelete}
                                                            />
                                                        ))
                                                    ))}
                                            </FragmentGroup>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                        
                        {/* Pagination */}
                        <Pagination
                            currentPage={currentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            itemsPerPage={itemsPerPage}
                            totalItems={filteredModules.length}
                        />
                    </div>
                </div>
            </div>

            {modal.open && (
                <CatalogItemModal
                    type={modal.type}
                    item={modal.item}
                    parentId={modal.parentId}
                    parents={{ semestres, modules }}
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

            {showExcelImport && (
                <ExcelImportModal
                    filieres={filieres}
                    onClose={() => setShowExcelImport(false)}
                    onImported={() => {
                        setShowExcelImport(false);
                        router.reload({ only: ['modules', 'success'] });
                    }}
                />
            )}

            {showExcelExport && (
                <ExcelExportModal
                    modules={filteredModules}
                    onClose={() => setShowExcelExport(false)}
                />
            )}
        </AuthenticatedLayout>
    );
}

function FragmentGroup({ children }) {
    return <>{children}</>;
}
