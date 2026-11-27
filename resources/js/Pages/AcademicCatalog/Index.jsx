import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CatalogItemModal from '@/Components/CatalogItemModal';
import { Head, Link, router } from '@inertiajs/react';
import { useEffect, useMemo, useState } from 'react';

const columns = [
    { type: 'filiere', title: 'Filières', singular: 'filière', plural: 'filières', icon: 'A' },
    { type: 'niveau', title: 'Niveaux', singular: 'niveau', plural: 'niveaux', icon: 'N' },
    { type: 'module', title: 'Modules', singular: 'module', plural: 'modules', icon: 'M' },
    { type: 'element', title: 'Éléments', singular: 'élément', plural: 'éléments', icon: 'É' },
];

const deleteMessages = {
    filiere: 'Supprimer cette filière supprimera aussi ses niveaux, modules et éléments. Continuer ?',
    niveau: 'Supprimer ce niveau supprimera aussi ses modules et éléments. Continuer ?',
    module: 'Supprimer ce module supprimera aussi ses éléments. Continuer ?',
    element: 'Supprimer cet élément de module ?',
};

const addLabels = {
    filiere: 'Ajouter une filière',
    niveau: 'Ajouter un niveau',
    module: 'Ajouter un module',
    element: 'Ajouter un élément',
};

function Icon({ name, className = 'h-5 w-5' }) {
    const paths = {
        search: <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4 4" /></>,
        plus: <path d="M12 5v14m-7-7h14" />,
        edit: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
        trash: <><path d="M4 7h16M10 11v6m4-6v6M5 7l1 13h12l1-13M9 7V4h6v3" /></>,
        chevron: <path d="m9 18 6-6-6-6" />,
        layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 12 9 5 9-5M3 16l9 5 9-5" /></>,
        book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z" /><path d="M4 16h16M8 7h7m-7 3h7" /></>,
        puzzle: <path d="M8 4a2 2 0 1 1 4 0v2h3a2 2 0 0 1 2 2v3h2a2 2 0 1 1 0 4h-2v3a2 2 0 0 1-2 2h-3v-2a2 2 0 1 0-4 0v2H5a2 2 0 0 1-2-2v-3h2a2 2 0 1 0 0-4H3V8a2 2 0 0 1 2-2h3z" />,
        cap: <><path d="m2 10 10-5 10 5-10 5-10-5Z" /><path d="M6 12v5c3.5 2.5 8.5 2.5 12 0v-5m4-2v6" /></>,
    };

    return (
        <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
        >
            {paths[name]}
        </svg>
    );
}

function StatCard({ title, value, icon, accent }) {
    return (
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <span
                className={`flex h-11 w-11 items-center justify-center rounded-xl ${accent}`}
            >
                <Icon name={icon} />
            </span>
            <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">
                    {title}
                </p>
                <p className="mt-0.5 text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                    {value}
                </p>
            </div>
        </div>
    );
}

function EmptyColumn({ title, description, canAdd, onAdd }) {
    return (
        <div className="flex min-h-56 flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 px-5 py-8 text-center dark:border-slate-700">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <Icon name="layers" />
            </span>
            <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                {title}
            </p>
            <p className="mt-1 max-w-[15rem] text-xs leading-5 text-slate-500 dark:text-slate-400">
                {description}
            </p>
            {canAdd && (
                <button
                    type="button"
                    onClick={onAdd}
                    className="mt-4 text-sm font-semibold text-teal-700 hover:text-teal-900 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:text-teal-300 dark:hover:text-teal-200"
                >
                    Ajouter le premier
                </button>
            )}
        </div>
    );
}

const emptyTitles = {
    filiere: 'Aucune filière pour le moment',
    niveau: 'Aucun niveau pour le moment',
    module: 'Aucun module pour le moment',
    element: 'Aucun élément pour le moment',
};

function CatalogColumn({
    definition,
    items,
    selectedId,
    onSelect,
    selectable = true,
    onAdd,
    onEdit,
    onDelete,
    disabled,
    search,
}) {
    const visibleItems = useMemo(() => {
        const sortedItems = [...items].sort((a, b) =>
            a.name.localeCompare(b.name, 'fr'),
        );

        if (definition.type !== 'filiere' || !search.trim()) {
            return sortedItems;
        }

        const query = search.trim().toLocaleLowerCase('fr');
        return sortedItems.filter(
            (item) =>
                item.name.toLocaleLowerCase('fr').includes(query) ||
                item.code.toLocaleLowerCase('fr').includes(query),
        );
    }, [definition.type, items, search]);
    const ItemControl = selectable ? 'button' : 'div';

    return (
        <section className="min-w-0">
            <div className="mb-4 flex min-h-12 items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300">
                        <Icon
                            name={
                                definition.type === 'filiere'
                                    ? 'cap'
                                    : definition.type === 'niveau'
                                      ? 'layers'
                                      : definition.type === 'module'
                                        ? 'book'
                                        : 'puzzle'
                            }
                            className="h-[1.1rem] w-[1.1rem]"
                        />
                    </span>
                    <div>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                            {definition.title}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {items.length}{' '}
                            {items.length === 1
                                ? definition.singular
                                : definition.plural}
                        </p>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={onAdd}
                    disabled={disabled}
                    aria-label={addLabels[definition.type]}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:border-teal-700 dark:hover:bg-teal-950/60 dark:hover:text-teal-200"
                >
                    <Icon name="plus" className="h-4 w-4" />
                </button>
            </div>

            {visibleItems.length === 0 ? (
                <EmptyColumn
                    title={
                        items.length === 0
                            ? emptyTitles[definition.type]
                            : 'Aucun résultat'
                    }
                    description={
                        disabled
                            ? 'Sélectionnez le niveau précédent pour consulter son contenu.'
                            : items.length === 0
                              ? 'Ajoutez une entrée pour commencer à construire cette partie de la structure.'
                              : 'Essayez un autre nom ou code de filière.'
                    }
                    canAdd={!disabled && items.length === 0}
                    onAdd={onAdd}
                />
            ) : (
                <ul className="space-y-2">
                    {visibleItems.map((item) => {
                        const selected = item.id === selectedId;

                        return (
                            <li
                                key={item.id}
                                className={`group rounded-xl border transition ${
                                    selected
                                        ? 'border-teal-300 bg-teal-50/80 dark:border-teal-800 dark:bg-teal-950/40'
                                        : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700'
                                }`}
                            >
                                <div className="flex items-center gap-1 p-1.5">
                                    <ItemControl
                                        {...(selectable
                                            ? {
                                                  type: 'button',
                                                  onClick: () => onSelect(item),
                                              }
                                            : {})}
                                        className="flex min-w-0 flex-1 items-center gap-3 rounded-lg px-2.5 py-2 text-left focus:outline-none focus:ring-2 focus:ring-teal-600"
                                    >
                                        <span
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                                selected
                                                    ? 'bg-teal-700 text-white dark:bg-teal-500'
                                                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                                            }`}
                                        >
                                            {item.code.slice(0, 2).toUpperCase()}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                            <span className="block truncate text-sm font-medium text-slate-800 dark:text-slate-100">
                                                {item.name}
                                            </span>
                                            <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                                                {item.code}
                                                {definition.type === 'filiere' &&
                                                    ` · ${item.language}`}
                                            </span>
                                            {definition.type === 'filiere' &&
                                                (item.diploma ||
                                                    item.discipline ||
                                                    item.academic_level ||
                                                    item.duration_months) && (
                                                    <span className="mt-0.5 block truncate text-xs text-slate-500 dark:text-slate-400">
                                                        {item.discipline}
                                                        {item.discipline &&
                                                            item.diploma &&
                                                            ' · '}
                                                        {item.diploma}
                                                        {(item.discipline ||
                                                            item.diploma) &&
                                                            item.academic_level &&
                                                            ' · '}
                                                        {item.academic_level}
                                                        {(item.discipline ||
                                                            item.diploma ||
                                                            item.academic_level) &&
                                                            item.duration_months &&
                                                            ' · '}
                                                        {item.duration_months &&
                                                            `${item.duration_months} mois`}
                                                    </span>
                                                )}
                                        </span>
                                        {selectable && (
                                            <Icon
                                                name="chevron"
                                                className="h-4 w-4 shrink-0 text-slate-400"
                                            />
                                        )}
                                    </ItemControl>
                                    <div className="flex shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => onEdit(item)}
                                            aria-label={`Modifier ${item.name}`}
                                            className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:hover:bg-slate-800 dark:hover:text-teal-300"
                                        >
                                            <Icon
                                                name="edit"
                                                className="h-4 w-4"
                                            />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDelete(item)}
                                            aria-label={`Supprimer ${item.name}`}
                                            className="rounded-lg p-2 text-slate-400 transition hover:bg-white hover:text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500 dark:hover:bg-slate-800 dark:hover:text-rose-400"
                                        >
                                            <Icon
                                                name="trash"
                                                className="h-4 w-4"
                                            />
                                        </button>
                                    </div>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}

export default function Index({ filieres, stats, success, section }) {
    const isModulesSection = section === 'modules';
    const [selectedFiliereId, setSelectedFiliereId] = useState(
        filieres[0]?.id ?? null,
    );
    const [selectedNiveauId, setSelectedNiveauId] = useState(
        filieres[0]?.niveaux[0]?.id ?? null,
    );
    const [selectedModuleId, setSelectedModuleId] = useState(
        filieres[0]?.niveaux[0]?.modules[0]?.id ?? null,
    );
    const [search, setSearch] = useState('');
    const [dialog, setDialog] = useState(null);

    const selectedFiliere =
        filieres.find((filiere) => filiere.id === selectedFiliereId) ?? null;
    const niveaux = selectedFiliere?.niveaux ?? [];
    const selectedNiveau =
        niveaux.find((niveau) => niveau.id === selectedNiveauId) ?? null;
    const modules = selectedNiveau?.modules ?? [];
    const selectedModule =
        modules.find((module) => module.id === selectedModuleId) ?? null;
    const elements = selectedModule?.elements ?? [];

    useEffect(() => {
        if (!filieres.some((filiere) => filiere.id === selectedFiliereId)) {
            setSelectedFiliereId(filieres[0]?.id ?? null);
            setSelectedNiveauId(null);
            setSelectedModuleId(null);
        }
    }, [filieres, selectedFiliereId]);

    useEffect(() => {
        if (!niveaux.some((niveau) => niveau.id === selectedNiveauId)) {
            const firstNiveau = niveaux[0];
            setSelectedNiveauId(firstNiveau?.id ?? null);
            setSelectedModuleId(firstNiveau?.modules[0]?.id ?? null);
        }
    }, [niveaux, selectedNiveauId]);

    useEffect(() => {
        if (!modules.some((module) => module.id === selectedModuleId)) {
            setSelectedModuleId(modules[0]?.id ?? null);
        }
    }, [modules, selectedModuleId]);

    const openCreateDialog = (type) => {
        const parentId = {
            niveau: selectedFiliereId,
            module: selectedNiveauId,
            element: selectedModuleId,
        }[type];
        setDialog({ type, item: null, parentId });
    };

    const openEditDialog = (type, item) => {
        const parentId = {
            niveau: item.filiere_id,
            module: item.niveau_id,
            element: item.module_id,
        }[type];
        setDialog({ type, item, parentId });
    };

    const deleteItem = (type, item) => {
        if (!window.confirm(deleteMessages[type])) {
            return;
        }

        router.delete(route('academic-catalog.destroy', [type, item.id]), {
            preserveScroll: true,
            onSuccess: () => {
                if (type === 'filiere' && item.id === selectedFiliereId) {
                    setSelectedNiveauId(null);
                    setSelectedModuleId(null);
                } else if (
                    type === 'niveau' &&
                    item.id === selectedNiveauId
                ) {
                    setSelectedModuleId(null);
                }
            },
        });
    };

    const pageTitle = isModulesSection
        ? 'Modules & éléments'
        : 'Filières & niveaux';
    const visibleStats = isModulesSection
        ? [
              {
                  title: 'Modules',
                  value: stats.modules,
                  icon: 'book',
                  accent:
                      'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
              },
              {
                  title: 'Éléments de module',
                  value: stats.elements,
                  icon: 'puzzle',
                  accent:
                      'bg-teal-50 text-teal-700 dark:bg-teal-950/50 dark:text-teal-300',
              },
          ]
        : [
              {
                  title: 'Filières',
                  value: stats.filieres,
                  icon: 'cap',
                  accent:
                      'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
              },
              {
                  title: 'Niveaux',
                  value: stats.niveaux,
                  icon: 'layers',
                  accent:
                      'bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-300',
              },
          ];

    return (
        <AuthenticatedLayout
            header={
                <h1 className="text-lg font-semibold text-slate-900 dark:text-white sm:text-xl">
                    {pageTitle}
                </h1>
            }
        >
            <Head title={pageTitle} />

            <div className="mx-auto max-w-[1600px] space-y-7">
                {success && (
                    <div
                        role="status"
                        className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200"
                    >
                        {success}
                    </div>
                )}

                <nav
                    aria-label="Gestion du catalogue académique"
                    className="inline-flex max-w-full flex-wrap gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                    <Link
                        href={route('academic-catalog.index', { section: 'filieres' })}
                        aria-current={!isModulesSection ? 'page' : undefined}
                        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                            !isModulesSection
                                ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-200'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                    >
                        <Icon name="cap" className="h-4 w-4" />
                        Filières & niveaux
                        <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                            {stats.filieres + stats.niveaux}
                        </span>
                    </Link>
                    <Link
                        href={route('academic-catalog.index', { section: 'modules' })}
                        aria-current={isModulesSection ? 'page' : undefined}
                        className={`inline-flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                            isModulesSection
                                ? 'bg-teal-50 text-teal-800 dark:bg-teal-950/60 dark:text-teal-200'
                                : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white'
                        }`}
                    >
                        <Icon name="book" className="h-4 w-4" />
                        Modules & éléments
                        <span className="rounded-full bg-white/80 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-900 dark:text-slate-300">
                            {stats.modules + stats.elements}
                        </span>
                    </Link>
                </nav>

                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                            Gestion pédagogique
                        </div>
                        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                            {pageTitle}
                        </h2>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-400">
                            {isModulesSection
                                ? 'Choisissez une filière et un niveau pour organiser les modules et leurs éléments.'
                                : 'Créez les filières et leurs niveaux, puis renseignez les langues et les informations de formation.'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() =>
                            openCreateDialog(
                                isModulesSection ? 'module' : 'filiere',
                            )
                        }
                        disabled={isModulesSection && !selectedNiveau}
                        title={
                            isModulesSection && !selectedNiveau
                                ? 'Sélectionnez un niveau pour ajouter un module.'
                                : undefined
                        }
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-teal-800 focus:outline-none focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-teal-600 dark:hover:bg-teal-500 dark:focus:ring-offset-slate-950"
                    >
                        <Icon name="plus" className="h-4 w-4" />
                        {isModulesSection ? 'Nouveau module' : 'Nouvelle filière'}
                    </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    {visibleStats.map((stat) => (
                        <StatCard key={stat.title} {...stat} />
                    ))}
                </div>

                {isModulesSection && (
                    <section
                        aria-labelledby="catalog-context-title"
                        className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-6"
                    >
                        <div className="mb-4">
                            <h3
                                id="catalog-context-title"
                                className="font-semibold text-slate-900 dark:text-white"
                            >
                                Contexte de gestion
                            </h3>
                            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                Les modules sont rattachés à un niveau. Choisissez
                                d’abord la filière et le niveau concernés.
                            </p>
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2">
                            <label className="block">
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                    Filière
                                </span>
                                <select
                                    value={selectedFiliereId ?? ''}
                                    onChange={(event) => {
                                        const nextFiliere = filieres.find(
                                            (filiere) =>
                                                filiere.id ===
                                                Number(event.target.value),
                                        );
                                        const firstNiveau =
                                            nextFiliere?.niveaux[0] ?? null;

                                        setSelectedFiliereId(
                                            nextFiliere?.id ?? null,
                                        );
                                        setSelectedNiveauId(
                                            firstNiveau?.id ?? null,
                                        );
                                        setSelectedModuleId(
                                            firstNiveau?.modules[0]?.id ?? null,
                                        );
                                    }}
                                    disabled={filieres.length === 0}
                                    className="mt-2 block w-full rounded-xl border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                >
                                    {filieres.length === 0 && (
                                        <option value="">
                                            Aucune filière disponible
                                        </option>
                                    )}
                                    {filieres.map((filiere) => (
                                        <option
                                            key={filiere.id}
                                            value={filiere.id}
                                        >
                                            {filiere.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                            <label className="block">
                                <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                    Niveau
                                </span>
                                <select
                                    value={selectedNiveauId ?? ''}
                                    onChange={(event) => {
                                        const nextNiveau = niveaux.find(
                                            (niveau) =>
                                                niveau.id ===
                                                Number(event.target.value),
                                        );

                                        setSelectedNiveauId(
                                            nextNiveau?.id ?? null,
                                        );
                                        setSelectedModuleId(
                                            nextNiveau?.modules[0]?.id ?? null,
                                        );
                                    }}
                                    disabled={niveaux.length === 0}
                                    className="mt-2 block w-full rounded-xl border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:ring-teal-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                >
                                    {niveaux.length === 0 && (
                                        <option value="">
                                            Aucun niveau disponible
                                        </option>
                                    )}
                                    {niveaux.map((niveau) => (
                                        <option
                                            key={niveau.id}
                                            value={niveau.id}
                                        >
                                            {niveau.name}
                                        </option>
                                    ))}
                                </select>
                            </label>
                        </div>
                        {!selectedNiveau && (
                            <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {filieres.length === 0
                                    ? 'Ajoutez d’abord une filière et un niveau dans l’espace '
                                    : 'Cette filière ne contient aucun niveau. Ajoutez-en un dans l’espace '}
                                <Link
                                    href={route('academic-catalog.index', { section: 'filieres' })}
                                    className="font-semibold text-teal-700 underline decoration-teal-300 underline-offset-2 hover:text-teal-900 dark:text-teal-300 dark:hover:text-teal-200"
                                >
                                    Filières & niveaux
                                </Link>
                                .
                            </p>
                        )}
                    </section>
                )}

                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-5 dark:border-slate-800 sm:flex-row sm:items-center sm:px-6">
                        <div>
                            <h3 className="font-semibold text-slate-900 dark:text-white">
                                {isModulesSection
                                    ? 'Modules et éléments'
                                    : 'Filières et niveaux'}
                            </h3>
                            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                {isModulesSection
                                    ? 'Sélectionnez un module pour consulter et gérer ses éléments.'
                                    : 'Sélectionnez une filière pour consulter et gérer ses niveaux.'}
                            </p>
                        </div>
                        {!isModulesSection && (
                            <label className="relative block w-full sm:max-w-xs">
                                <span className="sr-only">
                                    Rechercher une filière
                                </span>
                                <Icon
                                    name="search"
                                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                />
                                <input
                                    type="search"
                                    value={search}
                                    onChange={(event) =>
                                        setSearch(event.target.value)
                                    }
                                    placeholder="Rechercher une filière…"
                                    className="w-full rounded-xl border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:border-teal-500 dark:focus:ring-teal-500"
                                />
                            </label>
                        )}
                    </div>

                    <div className="grid gap-6 p-4 sm:p-6 xl:grid-cols-2">
                        {isModulesSection ? (
                            <>
                                <CatalogColumn
                                    definition={columns[2]}
                                    items={modules}
                                    selectedId={selectedModuleId}
                                    onSelect={(module) =>
                                        setSelectedModuleId(module.id)
                                    }
                                    onAdd={() => openCreateDialog('module')}
                                    onEdit={(item) =>
                                        openEditDialog('module', item)
                                    }
                                    onDelete={(item) =>
                                        deleteItem('module', item)
                                    }
                                    disabled={!selectedNiveau}
                                    search=""
                                />
                                <CatalogColumn
                                    definition={columns[3]}
                                    items={elements}
                                    selectedId={null}
                                    selectable={false}
                                    onAdd={() => openCreateDialog('element')}
                                    onEdit={(item) =>
                                        openEditDialog('element', item)
                                    }
                                    onDelete={(item) =>
                                        deleteItem('element', item)
                                    }
                                    disabled={!selectedModule}
                                    search=""
                                />
                            </>
                        ) : (
                            <>
                                <CatalogColumn
                                    definition={columns[0]}
                                    items={filieres}
                                    selectedId={selectedFiliereId}
                                    onSelect={(filiere) => {
                                        setSelectedFiliereId(filiere.id);
                                        setSelectedNiveauId(null);
                                        setSelectedModuleId(null);
                                    }}
                                    onAdd={() =>
                                        openCreateDialog('filiere')
                                    }
                                    onEdit={(item) =>
                                        openEditDialog('filiere', item)
                                    }
                                    onDelete={(item) =>
                                        deleteItem('filiere', item)
                                    }
                                    search={search}
                                />
                                <CatalogColumn
                                    definition={columns[1]}
                                    items={niveaux}
                                    selectedId={selectedNiveauId}
                                    onSelect={(niveau) => {
                                        setSelectedNiveauId(niveau.id);
                                        setSelectedModuleId(null);
                                    }}
                                    onAdd={() => openCreateDialog('niveau')}
                                    onEdit={(item) =>
                                        openEditDialog('niveau', item)
                                    }
                                    onDelete={(item) =>
                                        deleteItem('niveau', item)
                                    }
                                    disabled={!selectedFiliere}
                                    search=""
                                />
                            </>
                        )}
                    </div>
                </section>
            </div>

            {dialog && (
                <CatalogItemModal
                    key={`${dialog.type}-${dialog.item?.id ?? 'new'}`}
                    {...dialog}
                    onClose={() => setDialog(null)}
                    onSaved={() => setDialog(null)}
                />
            )}
        </AuthenticatedLayout>
    );
}
