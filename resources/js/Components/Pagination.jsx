import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';

export default function Pagination({
    currentPage,
    totalPages,
    onPageChange,
    itemsPerPage,
    totalItems,
    itemLabel = 'résultats',
    onItemsPerPageChange,
    itemsPerPageOptions = [10, 20, 50, 100],
}) {
    const pages = [];
    const maxVisible = 5;

    // Calculate page range to show
    let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);

    // Adjust start if we're near the end
    if (endPage - startPage + 1 < maxVisible) {
        startPage = Math.max(1, endPage - maxVisible + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
    }

    const startItem = totalItems === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1;
    const endItem = Math.min(currentPage * itemsPerPage, totalItems);

    if (totalPages <= 1 && !onItemsPerPageChange) return null;

    return (
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/50 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/50 sm:flex-row">
            {/* Info + optional page size selector */}
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
                <span>
                    Affichage de <span className="font-semibold text-slate-900 dark:text-white">{startItem}</span> à{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">{endItem}</span> sur{' '}
                    <span className="font-semibold text-slate-900 dark:text-white">{totalItems}</span> {itemLabel}
                </span>
                {onItemsPerPageChange && (
                    <label className="inline-flex items-center gap-1.5">
                        <span className="text-slate-400 dark:text-slate-500">•</span>
                        <select
                            value={itemsPerPage}
                            onChange={(e) => onItemsPerPageChange(Number(e.target.value))}
                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                            {itemsPerPageOptions.map((opt) => (
                                <option key={opt} value={opt}>
                                    {opt} / page
                                </option>
                            ))}
                        </select>
                    </label>
                )}
            </div>

            {/* Pagination Controls */}
            {totalPages > 1 && (
                <div className="flex items-center gap-1">
                {/* Previous Button */}
                <button
                    type="button"
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:disabled:hover:bg-slate-800"
                    title="Page précédente"
                >
                    <FaChevronLeft className="h-3 w-3" />
                </button>

                {/* First page if not visible */}
                {startPage > 1 && (
                    <>
                        <button
                            type="button"
                            onClick={() => onPageChange(1)}
                            className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                            1
                        </button>
                        {startPage > 2 && (
                            <span className="inline-flex h-8 items-center px-1 text-slate-400">...</span>
                        )}
                    </>
                )}

                {/* Page Numbers */}
                {pages.map((page) => (
                    <button
                        key={page}
                        type="button"
                        onClick={() => onPageChange(page)}
                        className={`inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg border px-2 text-xs font-semibold transition ${
                            page === currentPage
                                ? 'border-teal-600 bg-teal-600 text-white hover:bg-teal-700 dark:border-teal-500 dark:bg-teal-600'
                                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                        }`}
                    >
                        {page}
                    </button>
                ))}

                {/* Last page if not visible */}
                {endPage < totalPages && (
                    <>
                        {endPage < totalPages - 1 && (
                            <span className="inline-flex h-8 items-center px-1 text-slate-400">...</span>
                        )}
                        <button
                            type="button"
                            onClick={() => onPageChange(totalPages)}
                            className="inline-flex h-8 min-w-[2rem] items-center justify-center rounded-lg border border-slate-300 bg-white px-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        >
                            {totalPages}
                        </button>
                    </>
                )}

                {/* Next Button */}
                <button
                    type="button"
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:disabled:hover:bg-slate-800"
                    title="Page suivante"
                >
                    <FaChevronRight className="h-3 w-3" />
                </button>
                </div>
            )}
        </div>
    );
}
