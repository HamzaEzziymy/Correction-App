import React, { useEffect, useMemo, useState } from 'react';
import {
    FaBookOpen,
    FaChevronRight,
    FaEdit,
    FaFileExcel,
    FaSearch,
    FaSort,
    FaSortDown,
    FaSortUp,
    FaTrashAlt,
    FaUserGraduate,
} from 'react-icons/fa';
import Pagination from '@/Components/Pagination';

/**
 * Displays a single module as an informative accordion line.
 * When expanded, opens a dedicated, sortable, searchable, and paginated table for that module's students.
 */
export default function ModuleStudentsLine({
    module,
    students = [],
    isExpanded,
    onToggle,
    onEditStudent,
    onDeleteStudent,
    onExportModule,
}) {
    const [innerSearch, setInnerSearch] = useState('');
    const [innerStatus, setInnerStatus] = useState('all'); // 'all' | 'graded' | 'ungraded' | 'passed' | 'failed'
    const [sortField, setSortField] = useState('nom');
    const [sortDir, setSortDir] = useState('asc');
    const [studentPage, setStudentPage] = useState(1);
    const [studentsPerPage, setStudentsPerPage] = useState(15);

    // Reset inner page when student list or inner filters change
    useEffect(() => {
        setStudentPage(1);
    }, [innerSearch, innerStatus, students.length]);

    // Module-level statistics
    const moduleStats = useMemo(() => {
        const total = students.length;
        const graded = students.filter((s) => s.note != null);
        const gradedCount = graded.length;
        const gradedPct = total > 0 ? Math.round((gradedCount / total) * 100) : 0;

        let avg = null;
        let passedCount = 0;
        let passRate = null;

        if (gradedCount > 0) {
            const sum = graded.reduce((acc, s) => acc + (parseFloat(s.note_over_20) || 0), 0);
            avg = (sum / gradedCount).toFixed(2);
            passedCount = graded.filter((s) => parseFloat(s.note_over_20) >= 10).length;
            passRate = Math.round((passedCount / gradedCount) * 100);
        }

        return { total, gradedCount, gradedPct, avg, passedCount, passRate };
    }, [students]);

    // Inner filtering + sorting (only computed when expanded for performance on large datasets)
    const processedStudents = useMemo(() => {
        if (!isExpanded) return [];

        let list = students;

        if (innerStatus === 'graded') {
            list = list.filter((s) => s.note != null);
        } else if (innerStatus === 'ungraded') {
            list = list.filter((s) => s.note == null);
        } else if (innerStatus === 'passed') {
            list = list.filter((s) => s.note != null && parseFloat(s.note_over_20) >= 10);
        } else if (innerStatus === 'failed') {
            list = list.filter((s) => s.note != null && parseFloat(s.note_over_20) < 10);
        }

        if (innerSearch.trim()) {
            const q = innerSearch.toLowerCase();
            list = list.filter(
                (s) =>
                    s.CNE?.toLowerCase().includes(q) ||
                    s.nom?.toLowerCase().includes(q) ||
                    s.prenom?.toLowerCase().includes(q) ||
                    s.type_inscription?.toLowerCase().includes(q) ||
                    s.code_anonymat?.toLowerCase().includes(q) ||
                    s.code_grille?.toLowerCase().includes(q)
            );
        }

        const sorted = [...list].sort((a, b) => {
            let cmp = 0;
            if (sortField === 'note_over_20') {
                const aVal = a.note_over_20 != null ? parseFloat(a.note_over_20) : -1;
                const bVal = b.note_over_20 != null ? parseFloat(b.note_over_20) : -1;
                cmp = aVal - bVal;
            } else if (sortField === 'nom') {
                const aName = `${a.nom || ''} ${a.prenom || ''}`.trim();
                const bName = `${b.nom || ''} ${b.prenom || ''}`.trim();
                cmp = aName.localeCompare(bName);
            } else {
                const aStr = String(a[sortField] || '');
                const bStr = String(b[sortField] || '');
                cmp = aStr.localeCompare(bStr);
            }
            return sortDir === 'asc' ? cmp : -cmp;
        });

        return sorted;
    }, [isExpanded, students, innerSearch, innerStatus, sortField, sortDir]);

    const totalStudentPages = Math.max(1, Math.ceil(processedStudents.length / studentsPerPage));
    const safePage = Math.min(studentPage, totalStudentPages);
    const paginatedStudents = useMemo(() => {
        if (!isExpanded) return [];
        const start = (safePage - 1) * studentsPerPage;
        return processedStudents.slice(start, start + studentsPerPage);
    }, [isExpanded, processedStudents, safePage, studentsPerPage]);

    const handleSort = (field) => {
        if (sortField === field) {
            setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
        } else {
            setSortField(field);
            setSortDir('asc');
        }
    };

    const renderSortIcon = (field) => {
        if (sortField !== field) return <FaSort className="h-3 w-3 opacity-35" />;
        return sortDir === 'asc' ? (
            <FaSortUp className="h-3 w-3 text-teal-600 dark:text-teal-400" />
        ) : (
            <FaSortDown className="h-3 w-3 text-teal-600 dark:text-teal-400" />
        );
    };

    const filiere = module?.semestre?.niveau?.filiere?.nom_filiere;
    const niveau = module?.semestre?.niveau?.nom_niveau;
    const semestre = module?.semestre?.nom_semestre;
    const breadcrumb = [filiere, niveau, semestre].filter(Boolean).join(' › ');

    return (
        <div
            className={`overflow-hidden rounded-2xl border bg-white shadow-xs transition-all dark:bg-slate-900 ${
                isExpanded
                    ? 'border-teal-500/60 ring-1 ring-teal-500/15 dark:border-teal-500/50'
                    : 'border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700'
            }`}
        >
            {/* Module Header Line */}
            <button
                type="button"
                onClick={onToggle}
                aria-expanded={isExpanded}
                className={`flex w-full flex-col gap-3 px-4 py-3.5 text-left transition-colors sm:px-5 lg:flex-row lg:items-center lg:justify-between ${
                    isExpanded
                        ? 'bg-teal-50/50 dark:bg-teal-950/20'
                        : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                }`}
            >
                {/* Left: Chevron + Code + Name + Breadcrumb */}
                <div className="flex min-w-0 items-start gap-3 sm:items-center">
                    <span
                        className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors sm:mt-0 ${
                            isExpanded
                                ? 'bg-teal-600 text-white dark:bg-teal-500'
                                : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        }`}
                    >
                        <FaChevronRight
                            className={`h-3 w-3 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
                        />
                    </span>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2 py-0.5 font-mono text-xs font-bold text-teal-700 ring-1 ring-teal-600/15 dark:bg-teal-950/60 dark:text-teal-300 dark:ring-teal-400/20">
                                <FaBookOpen className="h-2.5 w-2.5" />
                                {module?.code_module || 'SANS CODE'}
                            </span>
                            <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                                {module?.nom_module || 'Étudiants sans module'}
                            </h3>
                        </div>
                        {breadcrumb && (
                            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                {breadcrumb}
                            </p>
                        )}
                    </div>
                </div>

                {/* Right: Module Info Metrics */}
                <div className="flex flex-wrap items-center gap-2 pl-10 lg:shrink-0 lg:pl-0">
                    {/* Candidate count */}
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        <FaUserGraduate className="h-3 w-3 text-slate-400" />
                        {moduleStats.total} candidat{moduleStats.total > 1 ? 's' : ''}
                    </span>

                    {/* Graded progress */}
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                        <span>
                            {moduleStats.gradedCount}/{moduleStats.total} corrigés
                        </span>
                        <span className="text-[10px] opacity-75">({moduleStats.gradedPct}%)</span>
                    </span>
                </div>
            </button>

            {/* Expanded: Dedicated Table of the Module */}
            {isExpanded && (
                <div className="border-t border-slate-200 dark:border-slate-800">
                    {/* Inner Module Toolbar */}
                    <div className="flex flex-col gap-2.5 border-b border-slate-200 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/30 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                        <div className="flex flex-1 flex-wrap items-center gap-2">
                            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                                <FaSearch className="pointer-events-none absolute left-3 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                                <input
                                    type="search"
                                    value={innerSearch}
                                    onChange={(e) => setInnerSearch(e.target.value)}
                                    placeholder="Filtrer les candidats de cet examen…"
                                    className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                />
                            </div>
                            <select
                                value={innerStatus}
                                onChange={(e) => setInnerStatus(e.target.value)}
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            >
                                <option value="all">Tous ({students.length})</option>
                                <option value="graded">Corrigés ({moduleStats.gradedCount})</option>
                                <option value="ungraded">Non corrigés ({moduleStats.total - moduleStats.gradedCount})</option>
                                <option value="passed">Admis ≥10 ({moduleStats.passedCount})</option>
                                <option value="failed">Non admis &lt;10 ({moduleStats.gradedCount - moduleStats.passedCount})</option>
                            </select>
                        </div>

                        <div className="flex items-center justify-between gap-2 sm:justify-end">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                {processedStudents.length} affiché{processedStudents.length > 1 ? 's' : ''}
                            </span>
                            {onExportModule && (
                                <button
                                    type="button"
                                    onClick={() => onExportModule(module, processedStudents)}
                                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70"
                                    title="Exporter cet examen en Excel"
                                >
                                    <FaFileExcel className="h-3 w-3" />
                                    <span>Exporter</span>
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Dedicated Module Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-slate-200 bg-slate-50/90 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                                <tr>
                                    <th className="w-12 px-4 py-2.5 text-center">#</th>
                                    <th className="px-4 py-2.5">
                                        <button
                                            type="button"
                                            onClick={() => handleSort('CNE')}
                                            className="inline-flex items-center gap-1.5 hover:text-slate-800 dark:hover:text-slate-200"
                                        >
                                            <span>CNE</span>
                                            {renderSortIcon('CNE')}
                                        </button>
                                    </th>
                                    <th className="px-4 py-2.5">
                                        <button
                                            type="button"
                                            onClick={() => handleSort('nom')}
                                            className="inline-flex items-center gap-1.5 hover:text-slate-800 dark:hover:text-slate-200"
                                        >
                                            <span>Nom &amp; Prénom</span>
                                            {renderSortIcon('nom')}
                                        </button>
                                    </th>
                                    <th className="px-4 py-2.5">
                                        <button
                                            type="button"
                                            onClick={() => handleSort('date_naissance')}
                                            className="inline-flex items-center gap-1.5 hover:text-slate-800 dark:hover:text-slate-200"
                                        >
                                            <span>Date naissance</span>
                                            {renderSortIcon('date_naissance')}
                                        </button>
                                    </th>
                                    <th className="px-4 py-2.5">
                                        <button
                                            type="button"
                                            onClick={() => handleSort('type_inscription')}
                                            className="inline-flex items-center gap-1.5 hover:text-slate-800 dark:hover:text-slate-200"
                                        >
                                            <span>Type inscription</span>
                                            {renderSortIcon('type_inscription')}
                                        </button>
                                    </th>
                                    <th className="px-4 py-2.5">
                                        <button
                                            type="button"
                                            onClick={() => handleSort('code_grille')}
                                            className="inline-flex items-center gap-1.5 hover:text-slate-800 dark:hover:text-slate-200"
                                        >
                                            <span>Code Grille</span>
                                            {renderSortIcon('code_grille')}
                                        </button>
                                    </th>
                                    <th className="px-4 py-2.5">
                                        <button
                                            type="button"
                                            onClick={() => handleSort('code_anonymat')}
                                            className="inline-flex items-center gap-1.5 hover:text-slate-800 dark:hover:text-slate-200"
                                        >
                                            <span>Anonymat</span>
                                            {renderSortIcon('code_anonymat')}
                                        </button>
                                    </th>
                                    <th className="px-4 py-2.5 text-center">
                                        <button
                                            type="button"
                                            onClick={() => handleSort('note_over_20')}
                                            className="inline-flex items-center gap-1.5 hover:text-slate-800 dark:hover:text-slate-200"
                                        >
                                            <span>Note</span>
                                            {renderSortIcon('note_over_20')}
                                        </button>
                                    </th>
                                    <th className="px-4 py-2.5 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                {paginatedStudents.length === 0 ? (
                                    <tr>
                                        <td colSpan={9} className="px-4 py-8 text-center text-xs text-slate-400">
                                            Aucun candidat ne correspond aux critères dans cet examen.
                                        </td>
                                    </tr>
                                ) : (
                                    paginatedStudents.map((e, idx) => {
                                        const rowNum = (safePage - 1) * studentsPerPage + idx + 1;
                                        return (
                                            <tr
                                                key={e.id_etudiant}
                                                className="group transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-4 py-2.5 text-center font-mono text-xs text-slate-400">
                                                    {rowNum}
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                        {e.CNE || '—'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 font-semibold text-slate-900 dark:text-white">
                                                    {e.nom} {e.prenom}
                                                </td>
                                                <td className="px-4 py-2.5 font-mono text-xs text-slate-600 dark:text-slate-400">
                                                    {e.date_naissance || '—'}
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    {e.type_inscription ? (
                                                        <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                                            {e.type_inscription}
                                                        </span>
                                                    ) : (
                                                        <span className="text-xs text-slate-400">—</span>
                                                    )}
                                                </td>
                                                <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                                                    {e.code_grille || '—'}
                                                </td>
                                                <td className="px-4 py-2.5">
                                                    <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                                                        {e.code_anonymat || '—'}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 text-center">
                                                    <NoteCell etudiant={e} />
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <div className="inline-flex items-center gap-1 sm:opacity-60 sm:transition sm:group-hover:opacity-100">
                                                        <button
                                                            type="button"
                                                            onClick={() => onEditStudent(e)}
                                                            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                            title="Modifier"
                                                        >
                                                            <FaEdit className="h-3.5 w-3.5" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => onDeleteStudent(e)}
                                                            className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-100 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                                                            title="Supprimer"
                                                        >
                                                            <FaTrashAlt className="h-3.5 w-3.5" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Inner Module Pagination */}
                    {processedStudents.length > 10 && (
                        <Pagination
                            currentPage={safePage}
                            totalPages={totalStudentPages}
                            onPageChange={setStudentPage}
                            itemsPerPage={studentsPerPage}
                            totalItems={processedStudents.length}
                            itemLabel="candidats"
                            onItemsPerPageChange={(val) => {
                                setStudentsPerPage(val);
                                setStudentPage(1);
                            }}
                            itemsPerPageOptions={[10, 15, 25, 50, 100]}
                        />
                    )}
                </div>
            )}
        </div>
    );
}

/** Displays note/note_max as a single badge */
function NoteCell({ etudiant: e }) {
    if (e.note == null) return <span className="text-xs text-slate-400">—</span>;

    const over20 = e.note_over_20 != null ? parseFloat(e.note_over_20) : null;
    const colorClass =
        over20 == null
            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300'
            : over20 >= 10
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                : 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300';

    return (
        <span className={`inline-block rounded-md px-2 py-0.5 font-mono text-xs font-bold ${colorClass}`}>
            {e.note}
            {e.note_max != null ? `/${e.note_max}` : ''}
        </span>
    );
}
