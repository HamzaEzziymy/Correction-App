import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';
import { useFiliereFilter } from '@/Context/FiliereFilterContext';
import {
    FaCheckCircle,
    FaEdit,
    FaFileExcel,
    FaFilter,
    FaPlus,
    FaSearch,
    FaTrashAlt,
    FaUserGraduate,
    FaTimes,
} from 'react-icons/fa';
import EtudiantModal from '@/Components/EtudiantModal';
import ImportEtudiantsModal from '@/Components/ImportEtudiantsModal';
import DeleteConfirmModal from '@/Components/DeleteConfirmModal';
import Pagination from '@/Components/Pagination';

export default function EtudiantsIndex({ etudiants = [], modules = [], filters = {} }) {
    const { success, error } = usePage().props;
    const { selectedFiliere } = useFiliereFilter();

    const [search, setSearch] = useState(filters.search || '');
    const [selectedModule, setSelectedModule] = useState(filters.module || '');
    const [selectedNiveau, setSelectedNiveau] = useState('');
    const [selectedSemestre, setSelectedSemestre] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [expandedModules, setExpandedModules] = useState(new Set());
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // Client-side filter: only show etudiants from selected filière
    const filteredByFiliere = useMemo(() => {
        if (!selectedFiliere) return etudiants;
        return etudiants.filter((e) => {
            const filiereId = e.module?.semestre?.niveau?.filiere?.id_filiere;
            return filiereId === selectedFiliere;
        });
    }, [etudiants, selectedFiliere]);

    // Get unique niveaux and semestres for filters
    const availableNiveaux = useMemo(() => {
        const niveaux = new Set();
        filteredByFiliere.forEach((e) => {
            const niveau = e.module?.semestre?.niveau;
            if (niveau) {
                niveaux.add(JSON.stringify({ id: niveau.id_niveau, nom: niveau.nom_niveau }));
            }
        });
        return Array.from(niveaux).map(n => JSON.parse(n)).sort((a, b) => a.nom.localeCompare(b.nom));
    }, [filteredByFiliere]);

    const availableSemestres = useMemo(() => {
        const semestres = new Set();
        filteredByFiliere.forEach((e) => {
            const semestre = e.module?.semestre;
            if (semestre && (!selectedNiveau || semestre.niveau?.id_niveau === selectedNiveau)) {
                semestres.add(JSON.stringify({ id: semestre.id_semestre, nom: semestre.nom_semestre }));
            }
        });
        return Array.from(semestres).map(s => JSON.parse(s)).sort((a, b) => a.nom.localeCompare(b.nom));
    }, [filteredByFiliere, selectedNiveau]);

    const [modal, setModal] = useState({ open: false, etudiant: null });
    const [importModal, setImportModal] = useState(false);
    const [deleteModal, setDeleteModal] = useState({ open: false, etudiant: null });

    // Group modules by filière › niveau › semestre for the filter dropdown
    const groupedModules = useMemo(() => {
        // First filter modules by global filière filter
        const filteredMods = selectedFiliere
            ? modules.filter((m) => m.semestre?.niveau?.filiere?.id_filiere === selectedFiliere)
            : modules;

        const groups = {};
        filteredMods.forEach((m) => {
            const filiere = m.semestre?.niveau?.filiere?.nom_filiere ?? 'Sans filière';
            const niveau  = m.semestre?.niveau?.nom_niveau ?? '';
            const sem     = m.semestre?.nom_semestre ?? '';
            const label   = [filiere, niveau, sem].filter(Boolean).join(' › ');
            if (!groups[label]) groups[label] = [];
            groups[label].push(m);
        });
        return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
    }, [modules, selectedFiliere]);

    // Client-side search filter
    const filteredEtudiants = useMemo(() => {
        let result = filteredByFiliere;

        // Filter by niveau
        if (selectedNiveau) {
            result = result.filter((e) => e.module?.semestre?.niveau?.id_niveau === selectedNiveau);
        }

        // Filter by semestre
        if (selectedSemestre) {
            result = result.filter((e) => e.module?.semestre?.id_semestre === selectedSemestre);
        }

        // Filter by search
        if (search) {
            const q = search.toLowerCase();
            result = result.filter((e) =>
                e.CNE?.toLowerCase().includes(q) ||
                e.nom?.toLowerCase().includes(q) ||
                e.prenom?.toLowerCase().includes(q) ||
                e.code_anonymat?.toLowerCase().includes(q) ||
                e.code_grille?.toLowerCase().includes(q)
            );
        }

        return result;
    }, [filteredByFiliere, selectedNiveau, selectedSemestre, search]);

    // Group students by module
    const groupedByModule = useMemo(() => {
        const groups = {};
        filteredEtudiants.forEach((etudiant) => {
            const moduleId = etudiant.id_module;
            if (!groups[moduleId]) {
                groups[moduleId] = {
                    module: etudiant.module,
                    students: []
                };
            }
            groups[moduleId].students.push(etudiant);
        });
        // Sort by module name
        return Object.entries(groups).sort(([, a], [, b]) => {
            const aName = a.module?.nom_module || '';
            const bName = b.module?.nom_module || '';
            return aName.localeCompare(bName);
        });
    }, [filteredEtudiants]);

    // Pagination logic - paginate groups, not individual students
    const totalPages = Math.ceil(groupedByModule.length / itemsPerPage);
    const paginatedGroups = useMemo(() => {
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        return groupedByModule.slice(startIndex, endIndex);
    }, [groupedByModule, currentPage, itemsPerPage]);

    // Reset to page 1 when filters change
    const resetPagination = () => setCurrentPage(1);

    // Toggle module expansion
    const toggleModule = (moduleId) => {
        setExpandedModules((prev) => {
            const newSet = new Set(prev);
            if (newSet.has(moduleId)) {
                newSet.delete(moduleId);
            } else {
                newSet.add(moduleId);
            }
            return newSet;
        });
    };

    // Expand/Collapse all visible modules
    const expandAll = () => {
        const allModuleIds = paginatedGroups.map(([moduleId]) => parseInt(moduleId));
        setExpandedModules(new Set(allModuleIds));
    };

    const collapseAll = () => {
        setExpandedModules(new Set());
    };

    const applyFilters = () => {
        resetPagination();
        router.get(
            route('etudiants.index'),
            { module: selectedModule || undefined, search: search || undefined },
            { preserveState: true, preserveScroll: true }
        );
    };

    const clearFilters = () => {
        setSearch('');
        setSelectedModule('');
        setSelectedNiveau('');
        setSelectedSemestre('');
        resetPagination();
        router.get(route('etudiants.index'), {}, { preserveState: true });
    };

    const openCreate  = ()          => setModal({ open: true, etudiant: null });
    const openEdit    = (etudiant)  => setModal({ open: true, etudiant });
    const closeModal  = ()          => setModal({ open: false, etudiant: null });

    const confirmDelete   = (etudiant) => setDeleteModal({ open: true, etudiant });
    const closeDeleteModal = ()         => setDeleteModal({ open: false, etudiant: null });

    const executeDelete = () => {
        if (!deleteModal.etudiant) return;
        router.delete(route('etudiants.destroy', deleteModal.etudiant.id_etudiant), {
            preserveScroll: true,
            onSuccess: closeDeleteModal,
        });
    };

    // Stats
    const stats = useMemo(() => {
        const total      = filteredEtudiants.length;
        const withNotes  = filteredEtudiants.filter((e) => e.note != null).length;
        const sum        = filteredEtudiants.reduce((s, e) => s + (parseFloat(e.note_over_20) || 0), 0);
        const avgNote    = withNotes > 0 ? (sum / withNotes).toFixed(2) : '—';
        const passed     = filteredEtudiants.filter((e) => parseFloat(e.note_over_20) >= 10).length;
        const totalDb    = etudiants.length; // Total in DB (before any filters)
        return { total, withNotes, avgNote, passed, totalDb };
    }, [filteredEtudiants, etudiants]);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                            Gestion des Étudiants
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Liste des étudiants inscrits avec leurs notes
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => setImportModal(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-xs transition hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70"
                        >
                            <FaFileExcel className="h-3.5 w-3.5" />
                            <span>Importer Excel</span>
                        </button>
                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
                        >
                            <FaPlus className="h-3.5 w-3.5" />
                            <span>Nouvel étudiant</span>
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Étudiants" />

            <div className="mx-auto max-w-7xl space-y-5">
                {success && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <FaCheckCircle className="h-5 w-5 shrink-0" />
                        <p className="text-sm font-medium">{success}</p>
                    </div>
                )}

                {error && (
                    <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                        <FaTimes className="h-5 w-5 shrink-0 mt-0.5" />
                        <div className="flex-1">
                            <p className="text-sm font-semibold">Erreur d'import</p>
                            <pre className="mt-2 whitespace-pre-wrap text-xs font-mono opacity-90">{error}</pre>
                        </div>
                    </div>
                )}

                {/* Filter info banner - shows when global filière filter is hiding students */}
                {selectedFiliere && stats.total < stats.totalDb && (
                    <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-800 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300">
                        <FaFilter className="h-5 w-5 shrink-0 mt-0.5" />
                        <div className="flex-1">
                            <p className="text-sm font-semibold">Filtre filière actif</p>
                            <p className="mt-1 text-xs opacity-90">
                                Affichage de <span className="font-bold">{stats.total}</span> étudiant(s) sur <span className="font-bold">{stats.totalDb}</span> total dans la base de données.
                                Effacez le filtre filière global pour voir tous les étudiants.
                            </p>
                        </div>
                    </div>
                )}

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                    {[
                        { label: 'Total', value: stats.total,     color: 'text-slate-900 dark:text-white' },
                        { label: 'Avec notes', value: stats.withNotes, color: 'text-blue-700 dark:text-blue-400' },
                        { label: 'Moyenne /20', value: stats.avgNote,  color: 'text-amber-700 dark:text-amber-400' },
                        { label: 'Admis ≥10', value: stats.passed,   color: 'text-emerald-700 dark:text-emerald-400' },
                    ].map(({ label, value, color }) => (
                        <div key={label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</p>
                            <p className={`mt-1 text-2xl font-bold ${color}`}>{value}</p>
                        </div>
                    ))}
                </div>

                {/* Table card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">

                    {/* Toolbar */}
                    <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-3.5 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
                        <div className="relative flex-1 sm:max-w-md">
                            <FaSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                placeholder="Rechercher CNE, nom, prénom, anonymat…"
                                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setShowFilters((v) => !v)}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                    showFilters || selectedNiveau || selectedSemestre
                                        ? 'border-teal-600 bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300'
                                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                                }`}
                            >
                                <FaFilter className="h-3 w-3" />
                                Filtres
                            </button>
                            {(search || selectedNiveau || selectedSemestre) && (
                                <button
                                    type="button"
                                    onClick={clearFilters}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                                >
                                    <FaTimes className="h-3 w-3" />
                                    Effacer
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Filter panel */}
                    {showFilters && (
                        <div className="border-b border-slate-200 bg-slate-50/50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/30">
                            <div className="grid gap-4 sm:grid-cols-3">
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Niveau
                                    </label>
                                    <select
                                        value={selectedNiveau}
                                        onChange={(e) => {
                                            setSelectedNiveau(e.target.value ? parseInt(e.target.value) : '');
                                            setSelectedSemestre(''); // Reset semestre when niveau changes
                                            resetPagination();
                                        }}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="">Tous les niveaux</option>
                                        {availableNiveaux.map((niveau) => (
                                            <option key={niveau.id} value={niveau.id}>
                                                {niveau.nom}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Semestre
                                    </label>
                                    <select
                                        value={selectedSemestre}
                                        onChange={(e) => {
                                            setSelectedSemestre(e.target.value ? parseInt(e.target.value) : '');
                                            resetPagination();
                                        }}
                                        disabled={!selectedNiveau && availableSemestres.length === 0}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="">Tous les semestres</option>
                                        {availableSemestres.map((semestre) => (
                                            <option key={semestre.id} value={semestre.id}>
                                                {semestre.nom}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex items-end gap-2">
                                    <button
                                        type="button"
                                        onClick={clearFilters}
                                        className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                                    >
                                        Effacer
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Table */}
                    <div className="overflow-x-auto">
                        {/* Expand/Collapse controls */}
                        {groupedByModule.length > 0 && (
                            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/50 px-5 py-2 dark:border-slate-800 dark:bg-slate-800/30">
                                <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                    {groupedByModule.length} module(s) • {filteredEtudiants.length} étudiant(s)
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={expandAll}
                                        className="text-xs font-medium text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300"
                                    >
                                        Tout ouvrir
                                    </button>
                                    <span className="text-slate-300 dark:text-slate-700">|</span>
                                    <button
                                        type="button"
                                        onClick={collapseAll}
                                        className="text-xs font-medium text-slate-600 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
                                    >
                                        Tout fermer
                                    </button>
                                </div>
                            </div>
                        )}

                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                                <tr>
                                    <th className="px-4 py-3 w-8"></th>
                                    <th className="px-4 py-3">CNE</th>
                                    <th className="px-4 py-3">Nom &amp; Prénom</th>
                                    <th className="px-4 py-3">Code Grille</th>
                                    <th className="px-4 py-3">Anonymat</th>
                                    <th className="px-4 py-3 text-center">Note</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {groupedByModule.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-6 py-14 text-center text-sm text-slate-400">
                                            <FaUserGraduate className="mx-auto mb-3 h-9 w-9 opacity-30" />
                                            <p>{search || selectedNiveau || selectedSemestre ? 'Aucun résultat.' : 'Aucun étudiant enregistré.'}</p>
                                            {!search && !selectedNiveau && !selectedSemestre && (
                                                <button
                                                    type="button"
                                                    onClick={openCreate}
                                                    className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300"
                                                >
                                                    <FaPlus className="h-3 w-3" />
                                                    Créer le premier étudiant
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedGroups.map(([moduleId, group]) => {
                                        const isExpanded = expandedModules.has(parseInt(moduleId));
                                        const module = group.module;
                                        const students = group.students;
                                        
                                        return (
                                            <React.Fragment key={moduleId}>
                                                {/* Module Header Row */}
                                                <tr 
                                                    className="cursor-pointer bg-slate-100 hover:bg-slate-150 dark:bg-slate-800/40 dark:hover:bg-slate-800/60"
                                                    onClick={() => toggleModule(parseInt(moduleId))}
                                                >
                                                    <td className="px-4 py-3" colSpan={7}>
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center gap-3">
                                                                <span className="text-slate-400 dark:text-slate-500">
                                                                    {isExpanded ? '▼' : '▶'}
                                                                </span>
                                                                <div>
                                                                    <div className="flex items-center gap-2">
                                                                        <span className="font-mono text-xs font-bold text-teal-700 dark:text-teal-400">
                                                                            {module?.code_module || 'N/A'}
                                                                        </span>
                                                                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                                                                            {module?.nom_module || 'Module inconnu'}
                                                                        </span>
                                                                    </div>
                                                                    {module?.semestre && (
                                                                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                                                            {module.semestre.niveau?.filiere?.nom_filiere} › {module.semestre.niveau?.nom_niveau} › {module.semestre.nom_semestre}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                                                                {students.length} étudiant{students.length > 1 ? 's' : ''}
                                                            </span>
                                                        </div>
                                                    </td>
                                                </tr>
                                                
                                                {/* Student Rows (only if expanded) */}
                                                {isExpanded && students.map((e) => (
                                                    <tr key={e.id_etudiant} className="group transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                                                        <td className="px-4 py-3"></td>
                                                        <td className="px-4 py-3">
                                                            <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                                {e.CNE || '—'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white">
                                                            {e.nom} {e.prenom}
                                                        </td>
                                                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                                                            {e.code_grille || '—'}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                                {e.code_anonymat || '—'}
                                                            </span>
                                                        </td>
                                                        <td className="px-4 py-3 text-center">
                                                            <NoteCell etudiant={e} />
                                                        </td>
                                                        <td className="px-4 py-3 text-right">
                                                            <div className="inline-flex items-center gap-1 opacity-0 transition group-hover:opacity-100">
                                                                <button
                                                                    type="button"
                                                                    onClick={() => openEdit(e)}
                                                                    className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                                    title="Modifier"
                                                                >
                                                                    <FaEdit className="h-3.5 w-3.5" />
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => confirmDelete(e)}
                                                                    className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                                                                    title="Supprimer"
                                                                >
                                                                    <FaTrashAlt className="h-3.5 w-3.5" />
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </React.Fragment>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                        
                        {/* Pagination */}
                        {groupedByModule.length > 0 && (
                            <Pagination
                                currentPage={currentPage}
                                totalPages={totalPages}
                                onPageChange={setCurrentPage}
                                itemsPerPage={itemsPerPage}
                                totalItems={groupedByModule.length}
                            />
                        )}
                    </div>
                </div>
            </div>

            {modal.open && (
                <EtudiantModal etudiant={modal.etudiant} modules={modules} onClose={closeModal} />
            )}
            {importModal && (
                <ImportEtudiantsModal modules={modules} onClose={() => setImportModal(false)} />
            )}
            {deleteModal.open && deleteModal.etudiant && (
                <DeleteConfirmModal
                    title="Supprimer l'étudiant"
                    message={`Supprimer ${deleteModal.etudiant.nom} ${deleteModal.etudiant.prenom} ? Cette action est irréversible.`}
                    onConfirm={executeDelete}
                    onCancel={closeDeleteModal}
                />
            )}
        </AuthenticatedLayout>
    );
}

/** Displays note/note_max with a /20 badge underneath */
function NoteCell({ etudiant: e }) {
    if (e.note == null) return <span className="text-slate-400">—</span>;

    const over20   = e.note_over_20 != null ? parseFloat(e.note_over_20) : null;
    const admitted = over20 != null && over20 >= 10;

    return (
        <div className="inline-flex flex-col items-center gap-0.5">
            {/* raw note / note_max */}
            <span className="rounded-md bg-blue-50 px-2 py-0.5 font-mono text-xs font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                {e.note}{e.note_max != null ? `/${e.note_max}` : ''}
            </span>
            {/* normalised /20 */}
            {over20 != null && (
                <span className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    admitted
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                }`}>
                    {over20}/20
                </span>
            )}
        </div>
    );
}
