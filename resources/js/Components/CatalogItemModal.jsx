import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';

const itemLabels = {
    filiere: 'filière',
    niveau: 'niveau',
    module: 'module',
    element: 'élément de module',
};

const parentFields = {
    niveau: 'filiere_id',
    module: 'niveau_id',
    element: 'module_id',
};

const nameLabels = {
    filiere: 'Nom de la filière',
    niveau: 'Nom du niveau',
    module: 'Nom du module',
    element: "Nom de l'élément",
};

export default function CatalogItemModal({
    type,
    item,
    parentId,
    onClose,
    onSaved,
}) {
    const parentField = parentFields[type];
    const { data, setData, post, put, processing, errors } = useForm({
        type,
        name: item?.name ?? '',
        code: item?.code ?? '',
        language: item?.language ?? 'Français',
        discipline: item?.discipline ?? '',
        diploma: item?.diploma ?? '',
        academic_level: item?.academic_level ?? '',
        duration_months: item?.duration_months ?? '',
        objectives: item?.objectives ?? '',
        ...(parentField ? { [parentField]: parentId } : {}),
    });
    const itemLabel = itemLabels[type];

    const submit = (event) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: onSaved,
        };

        if (item) {
            put(route('academic-catalog.update', [type, item.id]), options);
        } else {
            post(route('academic-catalog.store'), options);
        }
    };

    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose();
                }
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="catalog-dialog-title"
                className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl dark:bg-slate-900 sm:p-8"
            >
                <div className="mb-6 flex items-start justify-between gap-4">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal-700 dark:text-teal-300">
                            Structure académique
                        </p>
                        <h2
                            id="catalog-dialog-title"
                            className="mt-2 text-xl font-semibold text-slate-900 dark:text-white"
                        >
                            {item ? 'Modifier' : 'Ajouter'}{' '}
                            {type === 'filiere' ? 'une' : 'un'} {itemLabel}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                        aria-label="Fermer"
                    >
                        <svg
                            aria-hidden="true"
                            viewBox="0 0 20 20"
                            fill="none"
                            className="h-5 w-5"
                        >
                            <path
                                d="m5 5 10 10M15 5 5 15"
                                stroke="currentColor"
                                strokeWidth="1.7"
                                strokeLinecap="round"
                            />
                        </svg>
                    </button>
                </div>

                <form onSubmit={submit} className="space-y-5">
                    <div>
                        <InputLabel
                            htmlFor="catalog-name"
                            value={nameLabels[type]}
                            className="font-medium text-slate-700 dark:text-slate-200"
                        />
                        <TextInput
                            id="catalog-name"
                            value={data.name}
                            onChange={(event) =>
                                setData('name', event.target.value)
                            }
                            className="mt-2 block w-full rounded-xl border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            autoFocus
                            required
                        />
                        <InputError message={errors.name} className="mt-2" />
                    </div>

                    <div>
                        <InputLabel
                            htmlFor="catalog-code"
                            value="Code"
                            className="font-medium text-slate-700 dark:text-slate-200"
                        />
                        <TextInput
                            id="catalog-code"
                            value={data.code}
                            onChange={(event) =>
                                setData('code', event.target.value)
                            }
                            className="mt-2 block w-full rounded-xl border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                            required
                        />
                        <InputError message={errors.code} className="mt-2" />
                    </div>

                    {type === 'filiere' && (
                        <>
                            <div>
                                <InputLabel
                                    htmlFor="catalog-language"
                                    value="Langue d'enseignement"
                                    className="font-medium text-slate-700 dark:text-slate-200"
                                />
                                <select
                                    id="catalog-language"
                                    value={data.language}
                                    onChange={(event) =>
                                        setData('language', event.target.value)
                                    }
                                    className="mt-2 block w-full rounded-xl border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                >
                                    <option>Français</option>
                                    <option>Arabe</option>
                                    <option>Bilingue</option>
                                </select>
                                <InputError
                                    message={errors.language}
                                    className="mt-2"
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <InputLabel
                                        htmlFor="catalog-discipline"
                                        value="Discipline"
                                        className="font-medium text-slate-700 dark:text-slate-200"
                                    />
                                    <TextInput
                                        id="catalog-discipline"
                                        value={data.discipline}
                                        onChange={(event) =>
                                            setData('discipline', event.target.value)
                                        }
                                        className="mt-2 block w-full rounded-xl border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                    />
                                    <InputError
                                        message={errors.discipline}
                                        className="mt-2"
                                    />
                                </div>
                                <div>
                                    <InputLabel
                                        htmlFor="catalog-diploma"
                                        value="Diplôme"
                                        className="font-medium text-slate-700 dark:text-slate-200"
                                    />
                                    <TextInput
                                        id="catalog-diploma"
                                        value={data.diploma}
                                        onChange={(event) =>
                                            setData('diploma', event.target.value)
                                        }
                                        className="mt-2 block w-full rounded-xl border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                    />
                                    <InputError
                                        message={errors.diploma}
                                        className="mt-2"
                                    />
                                </div>
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="catalog-academic-level"
                                    value="Niveau de qualification"
                                    className="font-medium text-slate-700 dark:text-slate-200"
                                />
                                <TextInput
                                    id="catalog-academic-level"
                                    value={data.academic_level}
                                    onChange={(event) =>
                                        setData('academic_level', event.target.value)
                                    }
                                    className="mt-2 block w-full rounded-xl border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                                <InputError
                                    message={errors.academic_level}
                                    className="mt-2"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="catalog-duration"
                                    value="Durée (en mois)"
                                    className="font-medium text-slate-700 dark:text-slate-200"
                                />
                                <TextInput
                                    id="catalog-duration"
                                    type="number"
                                    min="1"
                                    value={data.duration_months}
                                    onChange={(event) =>
                                        setData('duration_months', event.target.value)
                                    }
                                    className="mt-2 block w-full rounded-xl border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                                <InputError
                                    message={errors.duration_months}
                                    className="mt-2"
                                />
                            </div>

                            <div>
                                <InputLabel
                                    htmlFor="catalog-objectives"
                                    value="Objectifs de la formation"
                                    className="font-medium text-slate-700 dark:text-slate-200"
                                />
                                <textarea
                                    id="catalog-objectives"
                                    value={data.objectives}
                                    onChange={(event) =>
                                        setData('objectives', event.target.value)
                                    }
                                    rows="4"
                                    className="mt-2 block w-full rounded-xl border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 shadow-sm focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
                                />
                                <InputError
                                    message={errors.objectives}
                                    className="mt-2"
                                />
                            </div>
                        </>
                    )}

                    <div className="flex justify-end gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Annuler
                        </button>
                        <PrimaryButton
                            disabled={processing}
                            className="rounded-xl bg-teal-700 px-5 py-2.5 text-sm font-semibold normal-case tracking-normal text-white hover:bg-teal-800 focus:bg-teal-800 focus:ring-teal-600 disabled:opacity-60 dark:bg-teal-600 dark:text-white dark:hover:bg-teal-500"
                        >
                            {processing ? 'Enregistrement…' : 'Enregistrer'}
                        </PrimaryButton>
                    </div>
                </form>
            </section>
        </div>
    );
}
