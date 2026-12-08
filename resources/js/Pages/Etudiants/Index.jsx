import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router, usePage } from '@inertiajs/react';
import React, { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import { useFiliereFilter } from '@/Context/FiliereFilterContext';
import {
    FaAward,
    FaBookOpen,
    FaCheckCircle,
    FaClipboardCheck,
    FaDownload,
    FaFileExcel,
    FaFilter,
    FaPlus,
    FaSearch,
    FaTimes,
    FaUserGraduate,
} from 'react-icons/fa';
import EtudiantModal from '@/Components/EtudiantModal';
import ImportEtudiantsModal from '@/Components/ImportEtudiantsModal';
import DeleteConfirmModal from '@/Components/DeleteConfirmModal';
import ModuleStudentsLine from '@/Components/ModuleStudentsLine';
import Pagination from '@/Components/Pagination';

export default function EtudiantsIndex({ etudiants = [], modules = [], filters = {} }) {
    const { success, error } = usePage().props;
    const { selectedFiliere } = useFiliereFilter();

    const [search, setSearch] = useState(filters.search || '');
    const [selectedModule, setSelectedModule] = useState(filters.module ? String(filters.module) : '');
    const [selectedNiveau, setSelectedNiveau] = useState('');
    const [selectedSemestre, setSelectedSemestre] = useState('');
    const [noteStatusFilter, setNoteStatusFilter] = useState('all'); // 'all' | 'graded' | 'ungraded' | 'passed' | 'failed'
    const [moduleSort, setModuleSort] = useState('name_asc'); // 'name_asc' | 'name_desc' | 'code_asc' | 'students_desc' | 'avg_desc'
    const [showFilters, setShowFilters] = useState(false);
    const [expandedModules, setExpandedModules] = useState(new Set());

    // Outer pagination state (modules)
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);

    // Modals
    const [modal, setModal] = useState({ open: false, etudiant: null });
    const [importModal, setImportModal] = useState(false);
    const [deleteModal, setDeleteModal] = useState({ open: false, etudiant: null });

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
        const map = new Map();
        filteredByFiliere.forEach((e) => {
            const niveau = e.module?.semestre?.niveau;
            if (niveau && !map.has(niveau.id_niveau)) {
                map.set(niveau.id_niveau, { id: niveau.id_niveau, nom: niveau.nom_niveau });
            }
        });
        return Array.from(map.values()).sort((a, b) => a.nom.localeCompare(b.nom));
    }, [filteredByFiliere]);

    const availableSemestres = useMemo(() => {
        const map = new Map();
        filteredByFiliere.forEach((e) => {
            const semestre = e.module?.semestre;
            if (semestre && (!selectedNiveau || semestre.niveau?.id_niveau === selectedNiveau)) {
                if (!map.has(semestre.id_semestre)) {
                    map.set(semestre.id_semestre, { id: semestre.id_semestre, nom: semestre.nom_semestre });
                }
            }
        });
        return Array.from(map.values()).sort((a, b) => a.nom.localeCompare(b.nom));
    }, [filteredByFiliere, selectedNiveau]);

    // Filter available modules by global filière filter
    const filiereFilteredModules = useMemo(() => {
        if (!selectedFiliere) return modules;
        return modules.filter((m) => m.semestre?.niveau?.filiere?.id_filiere === selectedFiliere);
    }, [modules, selectedFiliere]);

    // Group modules by filière › niveau › semestre for the filter dropdown
    const groupedModules = useMemo(() => {
        const groups = {};
        filiereFilteredModules.forEach((m) => {
            const filiere = m.semestre?.niveau?.filiere?.nom_filiere ?? 'Sans filière';
            const niveau = m.semestre?.niveau?.nom_niveau ?? '';
            const sem = m.semestre?.nom_semestre ?? '';
            const label = [filiere, niveau, sem].filter(Boolean).join(' › ');
            if (!groups[label]) groups[label] = [];
            groups[label].push(m);
        });
        return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
    }, [filiereFilteredModules]);

    // Client-side search & attribute filters
    const filteredEtudiants = useMemo(() => {
        let result = filteredByFiliere;

        if (selectedNiveau) {
            result = result.filter((e) => e.module?.semestre?.niveau?.id_niveau === selectedNiveau);
        }

        if (selectedSemestre) {
            result = result.filter((e) => e.module?.semestre?.id_semestre === selectedSemestre);
        }

        if (selectedModule) {
            result = result.filter((e) => String(e.id_module) === String(selectedModule));
        }

        if (noteStatusFilter === 'graded') {
            result = result.filter((e) => e.note != null);
        } else if (noteStatusFilter === 'ungraded') {
            result = result.filter((e) => e.note == null);
        } else if (noteStatusFilter === 'passed') {
            result = result.filter((e) => e.note != null && parseFloat(e.note_over_20) >= 10);
        } else if (noteStatusFilter === 'failed') {
            result = result.filter((e) => e.note != null && parseFloat(e.note_over_20) < 10);
        }

        if (search.trim()) {
            const q = search.toLowerCase();
            result = result.filter(
                (e) =>
                    e.CNE?.toLowerCase().includes(q) ||
                    e.nom?.toLowerCase().includes(q) ||
                    e.prenom?.toLowerCase().includes(q) ||
                    e.type_inscription?.toLowerCase().includes(q) ||
                    e.code_anonymat?.toLowerCase().includes(q) ||
                    e.code_grille?.toLowerCase().includes(q) ||
                    e.module?.nom_module?.toLowerCase().includes(q) ||
                    e.module?.code_module?.toLowerCase().includes(q)
            );
        }

        return result;
    }, [filteredByFiliere, selectedNiveau, selectedSemestre, selectedModule, noteStatusFilter, search]);

    // Group students by module and sort module lines
    const groupedByModule = useMemo(() => {
        const groups = {};
        filteredEtudiants.forEach((etudiant) => {
            const moduleKey = etudiant.id_module != null ? String(etudiant.id_module) : 'unassigned';
            if (!groups[moduleKey]) {
                groups[moduleKey] = {
                    module: etudiant.module || null,
                    students: [],
                };
            }
            groups[moduleKey].students.push(etudiant);
        });

        return Object.entries(groups).sort(([, a], [, b]) => {
            const aName = a.module?.nom_module || 'Étudiants sans module';
            const bName = b.module?.nom_module || 'Étudiants sans module';
            const aCode = a.module?.code_module || '';
            const bCode = b.module?.code_module || '';

            switch (moduleSort) {
                case 'name_desc':
                    return bName.localeCompare(aName);
                case 'code_asc':
                    return aCode.localeCompare(bCode) || aName.localeCompare(bName);
                case 'students_desc':
                    return b.students.length - a.students.length || aName.localeCompare(bName);
                case 'name_asc':
                default:
                    return aName.localeCompare(bName);
            }
        });
    }, [filteredEtudiants, moduleSort]);

    // Outer pagination (modules)
    const totalPages = Math.max(1, Math.ceil(groupedByModule.length / itemsPerPage));
    const safeCurrentPage = Math.min(currentPage, totalPages);
    const paginatedGroups = useMemo(() => {
        const startIndex = (safeCurrentPage - 1) * itemsPerPage;
        return groupedByModule.slice(startIndex, startIndex + itemsPerPage);
    }, [groupedByModule, safeCurrentPage, itemsPerPage]);

    const resetPagination = () => setCurrentPage(1);

    // Toggle module expansion
    const toggleModule = (moduleKey) => {
        setExpandedModules((prev) => {
            const next = new Set(prev);
            if (next.has(moduleKey)) {
                next.delete(moduleKey);
            } else {
                next.add(moduleKey);
            }
            return next;
        });
    };

    const expandAll = () => {
        const visibleKeys = paginatedGroups.map(([moduleKey]) => moduleKey);
        setExpandedModules(new Set(visibleKeys));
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
        setNoteStatusFilter('all');
        resetPagination();
        router.get(route('etudiants.index'), {}, { preserveState: true });
    };

    const activeFilterCount = [
        selectedNiveau,
        selectedSemestre,
        selectedModule,
        noteStatusFilter !== 'all' ? noteStatusFilter : '',
    ].filter(Boolean).length;

    const openCreate = () => setModal({ open: true, etudiant: null });
    const openEdit = (etudiant) => setModal({ open: true, etudiant });
    const closeModal = () => setModal({ open: false, etudiant: null });

    const confirmDelete = (etudiant) => setDeleteModal({ open: true, etudiant });
    const closeDeleteModal = () => setDeleteModal({ open: false, etudiant: null });

    const executeDelete = () => {
        if (!deleteModal.etudiant) return;
        router.delete(route('etudiants.destroy', deleteModal.etudiant.id_etudiant), {
            preserveScroll: true,
            onSuccess: closeDeleteModal,
        });
    };

    // Export helper (either all filtered students or a single module)
    const exportStudentsToExcel = (studentsList, filenamePrefix = 'etudiants') => {
        if (!studentsList || studentsList.length === 0) return;
        const rows = studentsList.map((e) => ({
            CNE: e.CNE || '',
            Nom: e.nom || '',
            Prénom: e.prenom || '',
            'Date de naissance': e.date_naissance || '',
            "Type d'inscription": e.type_inscription || '',
            Module: e.module ? `[${e.module.code_module || ''}] ${e.module.nom_module || ''}` : '',
            'Code Grille': e.code_grille || '',
            'Code Anonymat': e.code_anonymat || '',
            Note: e.note ?? '',
            'Note Max': e.note_max ?? '',
        }));
        const ws = XLSX.utils.json_to_sheet(rows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Étudiants');
        XLSX.writeFile(wb, `${filenamePrefix}_${new Date().toISOString().slice(0, 10)}.xlsx`);
    };

    const handleExportModule = (module, studentsList) => {
        const code = module?.code_module || 'sans_module';
        exportStudentsToExcel(studentsList, `etudiants_${code}`);
    };

    // Rich Statistics
    const stats = useMemo(() => {
        const total = filteredEtudiants.length;
        const gradedList = filteredEtudiants.filter((e) => e.note != null);
        const withNotes = gradedList.length;
        const ungraded = total - withNotes;
        const gradedPct = total > 0 ? Math.round((withNotes / total) * 100) : 0;

        const notesOver20 = gradedList
            .map((e) => parseFloat(e.note_over_20))
            .filter((n) => !Number.isNaN(n));

        const passed = notesOver20.filter((n) => n >= 10).length;
        const failed = notesOver20.length - passed;
        const passRate = notesOver20.length > 0 ? Math.round((passed / notesOver20.length) * 100) : 0;

        const totalConfiguredModules = selectedFiliere
            ? modules.filter((m) => m.semestre?.niveau?.filiere?.id_filiere === selectedFiliere).length
            : modules.length;

        const totalDb = etudiants.length;
        return {
            total,
            withNotes,
            ungraded,
            gradedPct,
            passed,
            failed,
            passRate,
            totalConfiguredModules,
            totalDb,
        };
    }, [filteredEtudiants, etudiants, modules, selectedFiliere]);

    return (
        <AuthenticatedLayout
            header={
                <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
                            Examens des Modules
                        </h1>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Créez et gérez les examens par module avec les étudiants inscrits et leurs notes
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        {filteredEtudiants.length > 0 && (
                            <button
                                type="button"
                                onClick={() => exportStudentsToExcel(filteredEtudiants, 'etudiants_export')}
                                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                            >
                                <FaDownload className="h-3.5 w-3.5" />
                                <span>Exporter</span>
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => setImportModal(true)}
                            className="inline-flex items-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 shadow-xs transition hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70"
                        >
                            <FaFileExcel className="h-3.5 w-3.5" />
                            <span>Créer examen (Excel)</span>
                        </button>
                        <button
                            type="button"
                            onClick={openCreate}
                            className="inline-flex items-center gap-2 rounded-xl bg-teal-700 px-4 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500"
                        >
                            <FaPlus className="h-3.5 w-3.5" />
                            <span>Ajouter candidat</span>
                        </button>
                    </div>
                </div>
            }
        >
            <Head title="Examens des Modules" />

            <div className="mx-auto max-w-7xl space-y-5">
                {success && (
                    <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300">
                        <FaCheckCircle className="h-5 w-5 shrink-0" />
                        <p className="text-sm font-medium">{success}</p>
                    </div>
                )}

                {error && (
                    <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-300">
                        <FaTimes className="mt-0.5 h-5 w-5 shrink-0" />
                        <div className="flex-1">
                            <p className="text-sm font-semibold">Erreur d'import</p>
                            <pre className="mt-2 whitespace-pre-wrap font-mono text-xs opacity-90">{error}</pre>
                        </div>
                    </div>
                )}

                {/* Filter info banner - shows when global filière filter is hiding students */}
                {selectedFiliere && stats.total < stats.totalDb && (
                    <div className="flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 text-blue-800 dark:border-blue-900/50 dark:bg-blue-950/40 dark:text-blue-300">
                        <FaFilter className="mt-0.5 h-5 w-5 shrink-0" />
                        <div className="flex-1">
                            <p className="text-sm font-semibold">Filtre filière actif</p>
                            <p className="mt-1 text-xs opacity-90">
                                Affichage de <span className="font-bold">{stats.total}</span> candidat(s) sur{' '}
                                <span className="font-bold">{stats.totalDb}</span> inscrits dans la base de données.
                                Effacez le filtre filière global pour voir tous les examens.
                            </p>
                        </div>
                    </div>
                )}

                {/* Rich Statistics Cards */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Card 1: Total Candidates & Module Exams */}
                    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                    Candidats inscrits
                                </p>
                                <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                                    {stats.total}
                                </p>
                            </div>
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                                <FaUserGraduate className="h-4.5 w-4.5" />
                            </span>
                        </div>
                        <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            Répartis sur <span className="font-semibold text-slate-700 dark:text-slate-300">{groupedByModule.length}</span> examen(s) de module
                            {stats.total < stats.totalDb && (
                                <span className="ml-1 text-slate-400">({stats.totalDb} total)</span>
                            )}
                        </p>
                    </article>

                    {/* Card 2: Graded Copies */}
                    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                    Copies corrigées
                                </p>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <p className="text-2xl font-bold tracking-tight text-blue-700 dark:text-blue-400">
                                        {stats.withNotes}
                                    </p>
                                    <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-xs font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                                        {stats.gradedPct}%
                                    </span>
                                </div>
                            </div>
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                                <FaClipboardCheck className="h-4.5 w-4.5" />
                            </span>
                        </div>
                        <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                <div
                                    className="h-full rounded-full bg-blue-600 transition-all duration-300 dark:bg-blue-500"
                                    style={{ width: `${stats.gradedPct}%` }}
                                />
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {stats.ungraded} en attente de correction
                            </p>
                        </div>
                    </article>

                    {/* Card 3: Number of Module Exams */}
                    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                    Examens (Modules)
                                </p>
                                <p className="mt-2 text-2xl font-bold tracking-tight text-amber-700 dark:text-amber-400">
                                    {groupedByModule.length}
                                </p>
                            </div>
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300">
                                <FaBookOpen className="h-4.5 w-4.5" />
                            </span>
                        </div>
                        <p className="mt-3 border-t border-slate-100 pt-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                            sur <span className="font-semibold text-slate-700 dark:text-slate-300">{stats.totalConfiguredModules}</span> module(s) configuré(s)
                        </p>
                    </article>

                    {/* Card 4: Exam Pass Rate */}
                    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                    Admis à l'examen
                                </p>
                                <div className="mt-2 flex items-baseline gap-2">
                                    <p className="text-2xl font-bold tracking-tight text-emerald-700 dark:text-emerald-400">
                                        {stats.passed}
                                    </p>
                                    <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-xs font-bold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                        {stats.passRate}%
                                    </span>
                                </div>
                            </div>
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                <FaAward className="h-4.5 w-4.5" />
                            </span>
                        </div>
                        <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                            <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                                <div
                                    className="h-full rounded-full bg-emerald-600 transition-all duration-300 dark:bg-emerald-500"
                                    style={{ width: `${stats.passRate}%` }}
                                />
                            </div>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                {stats.failed} non admis (&lt; 10)
                            </p>
                        </div>
                    </article>
                </div>

                {/* Search, Filters & Controls Card */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    {/* Toolbar */}
                    <div className="flex flex-col gap-3 px-5 py-3.5 lg:flex-row lg:items-center lg:justify-between">
                        <div className="relative flex-1 lg:max-w-md">
                            <FaSearch className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                                type="search"
                                value={search}
                                onChange={(e) => {
                                    setSearch(e.target.value);
                                    resetPagination();
                                }}
                                onKeyDown={(e) => e.key === 'Enter' && applyFilters()}
                                placeholder="Rechercher CNE, nom, prénom, anonymat, module, inscription…"
                                className="w-full rounded-xl border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {/* Sort modules */}
                            <select
                                value={moduleSort}
                                onChange={(e) => {
                                    setModuleSort(e.target.value);
                                    resetPagination();
                                }}
                                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                                title="Trier les examens"
                            >
                                <option value="name_asc">Examen / Module (A → Z)</option>
                                <option value="name_desc">Examen / Module (Z → A)</option>
                                <option value="code_asc">Code module</option>
                                <option value="students_desc">Plus de candidats</option>
                            </select>

                            {/* Filter toggle */}
                            <button
                                type="button"
                                onClick={() => setShowFilters((v) => !v)}
                                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${
                                    showFilters || activeFilterCount > 0
                                        ? 'border-teal-600 bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300'
                                        : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                                }`}
                            >
                                <FaFilter className="h-3 w-3" />
                                <span>Filtres</span>
                                {activeFilterCount > 0 && (
                                    <span className="inline-flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-teal-600 px-1 text-[10px] font-bold text-white">
                                        {activeFilterCount}
                                    </span>
                                )}
                            </button>

                            {(search || activeFilterCount > 0) && (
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
                        <div className="border-t border-slate-200 bg-slate-50/50 px-5 py-4 dark:border-slate-800 dark:bg-slate-800/30">
                            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Niveau
                                    </label>
                                    <select
                                        value={selectedNiveau}
                                        onChange={(e) => {
                                            setSelectedNiveau(e.target.value ? parseInt(e.target.value) : '');
                                            setSelectedSemestre('');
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

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Module de l'examen
                                    </label>
                                    <select
                                        value={selectedModule}
                                        onChange={(e) => {
                                            setSelectedModule(e.target.value);
                                            resetPagination();
                                        }}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="">Tous les modules</option>
                                        {groupedModules.map(([label, mods]) => (
                                            <optgroup key={label} label={label}>
                                                {mods.map((m) => (
                                                    <option key={m.id_module} value={m.id_module}>
                                                        [{m.code_module}] {m.nom_module}
                                                    </option>
                                                ))}
                                            </optgroup>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                                        Statut de correction
                                    </label>
                                    <select
                                        value={noteStatusFilter}
                                        onChange={(e) => {
                                            setNoteStatusFilter(e.target.value);
                                            resetPagination();
                                        }}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="all">Tous les statuts</option>
                                        <option value="graded">Corrigés uniquement</option>
                                        <option value="ungraded">Non corrigés</option>
                                        <option value="passed">Admis (≥ 10/20)</option>
                                        <option value="failed">Non admis (&lt; 10/20)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Expand/Collapse & Summary Bar */}
                    {groupedByModule.length > 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50/50 px-5 py-2.5 dark:border-slate-800 dark:bg-slate-800/30">
                            <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
                                <span className="font-semibold text-slate-800 dark:text-slate-200">{groupedByModule.length}</span> examen(s) de module •{' '}
                                <span className="font-semibold text-slate-800 dark:text-slate-200">{filteredEtudiants.length}</span> candidat(s)
                            </p>
                            <div className="flex items-center gap-3">
                                <button
                                    type="button"
                                    onClick={expandAll}
                                    className="text-xs font-semibold text-teal-600 hover:text-teal-700 dark:text-teal-400 dark:hover:text-teal-300"
                                >
                                    Tout ouvrir (page)
                                </button>
                                <span className="text-slate-300 dark:text-slate-700">|</span>
                                <button
                                    type="button"
                                    onClick={collapseAll}
                                    className="text-xs font-semibold text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                                >
                                    Tout fermer
                                </button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Modules as Lines (Accordion Cards) */}
                {groupedByModule.length === 0 ? (
                    <div className="rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center text-sm text-slate-400 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <FaUserGraduate className="mx-auto mb-3 h-10 w-10 opacity-30" />
                        <p>
                            {search || activeFilterCount > 0
                                ? 'Aucun examen ou candidat ne correspond à vos critères.'
                                : 'Aucun examen de module enregistré.'}
                        </p>
                        {!search && activeFilterCount === 0 && (
                            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => setImportModal(true)}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                                >
                                    <FaFileExcel className="h-3 w-3" />
                                    Créer un examen (Excel)
                                </button>
                                <button
                                    type="button"
                                    onClick={openCreate}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-300"
                                >
                                    <FaPlus className="h-3 w-3" />
                                    Ajouter un candidat
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="space-y-3">
                        {paginatedGroups.map(([moduleKey, group]) => (
                            <ModuleStudentsLine
                                key={moduleKey}
                                module={group.module}
                                students={group.students}
                                isExpanded={expandedModules.has(moduleKey)}
                                onToggle={() => toggleModule(moduleKey)}
                                onEditStudent={openEdit}
                                onDeleteStudent={confirmDelete}
                                onExportModule={handleExportModule}
                            />
                        ))}
                    </div>
                )}

                {/* Outer Pagination (Modules) */}
                {groupedByModule.length > 0 && (
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <Pagination
                            currentPage={safeCurrentPage}
                            totalPages={totalPages}
                            onPageChange={setCurrentPage}
                            itemsPerPage={itemsPerPage}
                            totalItems={groupedByModule.length}
                            itemLabel="examens"
                            onItemsPerPageChange={(val) => {
                                setItemsPerPage(val);
                                setCurrentPage(1);
                            }}
                            itemsPerPageOptions={[10, 20, 50, 100]}
                        />
                    </div>
                )}
            </div>

            {modal.open && (
                <EtudiantModal etudiant={modal.etudiant} modules={filiereFilteredModules} onClose={closeModal} />
            )}
            {importModal && (
                <ImportEtudiantsModal modules={filiereFilteredModules} onClose={() => setImportModal(false)} />
            )}
            {deleteModal.open && deleteModal.etudiant && (
                <DeleteConfirmModal
                    title="Retirer le candidat de l'examen"
                    message={`Retirer ${deleteModal.etudiant.nom} ${deleteModal.etudiant.prenom} de cet examen ? Cette action est irréversible.`}
                    onConfirm={executeDelete}
                    onCancel={closeDeleteModal}
                />
            )}
        </AuthenticatedLayout>
    );
}
