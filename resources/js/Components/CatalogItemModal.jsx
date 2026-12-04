import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { useForm } from '@inertiajs/react';
import { useEffect } from 'react';

const itemLabels = {
    filiere: 'filière',
    niveau: 'niveau',
    semestre: 'semestre',
    module: 'module',
    element: 'élément de module',
};

const selectClass =
    'mt-1 block w-full rounded-lg border-slate-300 text-sm shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200';

export default function CatalogItemModal({
    type,
    item,
    parentId,
    parents = {}, // { filieres?: [], niveaux?: [], semestres?: [], modules?: [] }
    onClose,
    onSaved,
}) {
    const getInitialData = () => {
        if (type === 'filiere') {
            return {
                type,
                nom_filiere: item?.nom_filiere ?? '',
                code_filiere: item?.code_filiere ?? '',
            };
        }
        if (type === 'niveau') {
            return {
                type,
                id_filiere: item?.id_filiere ?? parentId ?? '',
                nom_niveau: item?.nom_niveau ?? '',
                code_niveau: item?.code_niveau ?? '',
                semestre: item?.semestre ?? 1,
                credits_requis: item?.credits_requis ?? 60,
            };
        }
        if (type === 'semestre') {
            return {
                type,
                id_niveau: item?.id_niveau ?? parentId ?? '',
                nom_semestre: item?.nom_semestre ?? '',
                code_semestre: item?.code_semestre ?? '',
                credits_requis: item?.credits_requis ?? 30,
            };
        }
        if (type === 'module') {
            return {
                type,
                id_semestre: item?.id_semestre ?? parentId ?? '',
                nom_module: item?.nom_module ?? '',
                code_module: item?.code_module ?? '',
                abreviation_module: item?.abreviation_module ?? '',
                nature: item?.nature ?? 'MJ',
                quadrimestre: item?.quadrimestre ?? 1,
                seuil_validation: item?.seuil_validation ?? '10.00',
                coefficient_module: item?.coefficient_module ?? '1.00',
                credits_requis: item?.credits_requis ?? '6',
                description: item?.description ?? '',
            };
        }
        if (type === 'element') {
            return {
                type,
                id_module: item?.id_module ?? parentId ?? '',
                nom_element: item?.nom_element ?? '',
                type_element: item?.type_element ?? 'COURS',
                coefficient_element: item?.coefficient_element ?? '1.00',
                seuil_validation: item?.seuil_validation ?? '10.00',
                est_obligatoire: item?.est_obligatoire ?? true,
            };
        }
        return { type };
    };

    const { data, setData, post, put, processing, errors, reset } = useForm(getInitialData());

    useEffect(() => {
        setData(getInitialData());
    }, [item, type, parentId]);

    const submit = (event) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onSaved();
            },
        };

        const itemId =
            item?.id_filiere ??
            item?.id_niveau ??
            item?.id_semestre ??
            item?.id_module ??
            item?.id_element ??
            item?.id;

        if (item && itemId) {
            put(route('academic-catalog.update', [type, itemId]), options);
        } else {
            post(route('academic-catalog.store'), options);
        }
    };

    const itemLabel = itemLabels[type] || type;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs transition-opacity"
            role="presentation"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) onClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="catalog-dialog-title"
                className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:p-8"
            >
                <div className="mb-6 flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
                    <div>
                        <span className="inline-flex items-center gap-2 rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                            {type === 'module' || type === 'element' ? 'Modules & Éléments' : 'Structure académique'}
                        </span>
                        <h2
                            id="catalog-dialog-title"
                            className="mt-2 text-xl font-bold text-slate-900 dark:text-white"
                        >
                            {item ? 'Modifier' : 'Ajouter'} {type === 'filiere' ? 'une' : 'un'} {itemLabel}
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-teal-500 dark:hover:bg-slate-800 dark:hover:text-white"
                        aria-label="Fermer"
                    >
                        <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                            <path
                                fillRule="evenodd"
                                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                clipRule="evenodd"
                            />
                        </svg>
                    </button>
                </div>

                <form onSubmit={submit} className="space-y-4">
                    {/* FILIERE */}
                    {type === 'filiere' && (
                        <>
                            <div>
                                <InputLabel htmlFor="nom_filiere" value="Nom de la filière *" />
                                <TextInput
                                    id="nom_filiere"
                                    type="text"
                                    value={data.nom_filiere}
                                    onChange={(e) => setData('nom_filiere', e.target.value)}
                                    placeholder="Ex: Doctorat en Médecine, Génie Informatique"
                                    className="mt-1 block w-full"
                                    required
                                    autoFocus
                                />
                                <InputError message={errors.nom_filiere} className="mt-1" />
                            </div>

                            <div>
                                <InputLabel htmlFor="code_filiere" value="Code filière (numérique)" />
                                <TextInput
                                    id="code_filiere"
                                    type="number"
                                    value={data.code_filiere}
                                    onChange={(e) => setData('code_filiere', e.target.value)}
                                    placeholder="Ex: 101, 201"
                                    className="mt-1 block w-full"
                                />
                                <InputError message={errors.code_filiere} className="mt-1" />
                            </div>
                        </>
                    )}

                    {/* NIVEAU */}
                    {type === 'niveau' && (
                        <>
                            {parents.filieres?.length > 0 && (
                                <div>
                                    <InputLabel htmlFor="id_filiere" value="Filière de rattachement" />
                                    <select
                                        id="id_filiere"
                                        value={data.id_filiere ?? ''}
                                        onChange={(e) => setData('id_filiere', e.target.value || null)}
                                        className={selectClass}
                                    >
                                        <option value="">— Aucune filière —</option>
                                        {parents.filieres.map((f) => (
                                            <option key={f.id_filiere} value={f.id_filiere}>
                                                {f.nom_filiere} {f.code_filiere ? `(#${f.code_filiere})` : ''}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.id_filiere} className="mt-1" />
                                </div>
                            )}

                            <div>
                                <InputLabel htmlFor="nom_niveau" value="Nom du niveau *" />
                                <TextInput
                                    id="nom_niveau"
                                    type="text"
                                    value={data.nom_niveau}
                                    onChange={(e) => setData('nom_niveau', e.target.value)}
                                    placeholder="Ex: Première année, Licence 1"
                                    className="mt-1 block w-full"
                                    required
                                    autoFocus
                                />
                                <InputError message={errors.nom_niveau} className="mt-1" />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div>
                                    <InputLabel htmlFor="code_niveau" value="Code niveau *" />
                                    <TextInput
                                        id="code_niveau"
                                        type="text"
                                        value={data.code_niveau}
                                        onChange={(e) => setData('code_niveau', e.target.value)}
                                        placeholder="Ex: L1, MED-1"
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <InputError message={errors.code_niveau} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="semestre_order" value="Ordre (L1=1...) *" />
                                    <TextInput
                                        id="semestre_order"
                                        type="number"
                                        min="1"
                                        value={data.semestre}
                                        onChange={(e) => setData('semestre', e.target.value)}
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <InputError message={errors.semestre} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="credits_requis" value="Crédits requis *" />
                                    <TextInput
                                        id="credits_requis"
                                        type="number"
                                        min="0"
                                        value={data.credits_requis}
                                        onChange={(e) => setData('credits_requis', e.target.value)}
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <InputError message={errors.credits_requis} className="mt-1" />
                                </div>
                            </div>
                        </>
                    )}

                    {/* SEMESTRE */}
                    {type === 'semestre' && (
                        <>
                            {parents.niveaux?.length > 0 && (
                                <div>
                                    <InputLabel htmlFor="id_niveau" value="Niveau de rattachement" />
                                    <select
                                        id="id_niveau"
                                        value={data.id_niveau ?? ''}
                                        onChange={(e) => setData('id_niveau', e.target.value || null)}
                                        className={selectClass}
                                    >
                                        <option value="">— Aucun niveau —</option>
                                        {parents.niveaux.map((n) => (
                                            <option key={n.id_niveau} value={n.id_niveau}>
                                                {n.nom_niveau} ({n.code_niveau})
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.id_niveau} className="mt-1" />
                                </div>
                            )}

                            <div>
                                <InputLabel htmlFor="nom_semestre" value="Nom du semestre *" />
                                <TextInput
                                    id="nom_semestre"
                                    type="text"
                                    value={data.nom_semestre}
                                    onChange={(e) => setData('nom_semestre', e.target.value)}
                                    placeholder="Ex: Semestre 1, Semestre d'automne"
                                    className="mt-1 block w-full"
                                    required
                                    autoFocus
                                />
                                <InputError message={errors.nom_semestre} className="mt-1" />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <InputLabel htmlFor="code_semestre" value="Code du semestre *" />
                                    <TextInput
                                        id="code_semestre"
                                        type="text"
                                        value={data.code_semestre}
                                        onChange={(e) => setData('code_semestre', e.target.value)}
                                        placeholder="Ex: S1, S2, S3"
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <InputError message={errors.code_semestre} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="semestre_credits" value="Crédits ECTS requis" />
                                    <TextInput
                                        id="semestre_credits"
                                        type="number"
                                        min="0"
                                        value={data.credits_requis}
                                        onChange={(e) => setData('credits_requis', e.target.value)}
                                        placeholder="30"
                                        className="mt-1 block w-full"
                                    />
                                    <InputError message={errors.credits_requis} className="mt-1" />
                                </div>
                            </div>
                        </>
                    )}

                    {/* MODULE */}
                    {type === 'module' && (
                        <>
                            {parents.semestres?.length > 0 && (
                                <div>
                                    <InputLabel htmlFor="id_semestre" value="Semestre de rattachement" />
                                    <select
                                        id="id_semestre"
                                        value={data.id_semestre ?? ''}
                                        onChange={(e) => setData('id_semestre', e.target.value || null)}
                                        className={selectClass}
                                    >
                                        <option value="">— Non rattaché —</option>
                                        {parents.semestres.map((s) => {
                                            // Build hierarchical label: Filière > Niveau > Semestre
                                            let label = s.code_semestre;
                                            
                                            if (s.niveau) {
                                                label += ` - ${s.niveau.nom_niveau}`;
                                                
                                                if (s.niveau.filiere) {
                                                    label += ` - ${s.niveau.filiere.nom_filiere}`;
                                                }
                                            }
                                            
                                            return (
                                                <option key={s.id_semestre} value={s.id_semestre}>
                                                    {label}
                                                </option>
                                            );
                                        })}
                                    </select>
                                    <InputError message={errors.id_semestre} className="mt-1" />
                                </div>
                            )}

                            <div>
                                <InputLabel htmlFor="nom_module" value="Nom du module *" />
                                <TextInput
                                    id="nom_module"
                                    type="text"
                                    value={data.nom_module}
                                    onChange={(e) => setData('nom_module', e.target.value)}
                                    placeholder="Ex: Biophysique médicale, Algorithmique avancée"
                                    className="mt-1 block w-full"
                                    required
                                    autoFocus
                                />
                                <InputError message={errors.nom_module} className="mt-1" />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <InputLabel htmlFor="code_module" value="Code unique du module *" />
                                    <TextInput
                                        id="code_module"
                                        type="text"
                                        value={data.code_module}
                                        onChange={(e) => setData('code_module', e.target.value)}
                                        placeholder="Ex: BIOPHYS, ALGO-C"
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <InputError message={errors.code_module} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="abreviation_module" value="Abréviation *" />
                                    <TextInput
                                        id="abreviation_module"
                                        type="text"
                                        value={data.abreviation_module}
                                        onChange={(e) => setData('abreviation_module', e.target.value)}
                                        placeholder="Ex: BIOPH, ALGO"
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <InputError message={errors.abreviation_module} className="mt-1" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                                <div>
                                    <InputLabel htmlFor="nature" value="Nature *" />
                                    <select
                                        id="nature"
                                        value={data.nature}
                                        onChange={(e) => setData('nature', e.target.value)}
                                        className={selectClass}
                                    >
                                        <option value="MJ">Majeur (MJ)</option>
                                        <option value="CM">Cours Magistral (CM)</option>
                                        <option value="TRANSVERSAL">Transversal</option>
                                        <option value="OPTIONNEL">Optionnel</option>
                                    </select>
                                    <InputError message={errors.nature} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="quadrimestre" value="Quadrimestre *" />
                                    <select
                                        id="quadrimestre"
                                        value={data.quadrimestre}
                                        onChange={(e) => setData('quadrimestre', parseInt(e.target.value, 10))}
                                        className={selectClass}
                                    >
                                        <option value={1}>Quadrimestre 1</option>
                                        <option value={2}>Quadrimestre 2</option>
                                    </select>
                                    <InputError message={errors.quadrimestre} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="coefficient_module" value="Coefficient *" />
                                    <TextInput
                                        id="coefficient_module"
                                        type="number"
                                        step="0.25"
                                        min="0"
                                        value={data.coefficient_module}
                                        onChange={(e) => setData('coefficient_module', e.target.value)}
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <InputError message={errors.coefficient_module} className="mt-1" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <InputLabel htmlFor="seuil_validation" value="Seuil de validation (/20)" />
                                    <TextInput
                                        id="seuil_validation"
                                        type="number"
                                        step="0.25"
                                        min="0"
                                        max="20"
                                        value={data.seuil_validation}
                                        onChange={(e) => setData('seuil_validation', e.target.value)}
                                        className="mt-1 block w-full"
                                    />
                                    <InputError message={errors.seuil_validation} className="mt-1" />
                                </div>
                                <div>
                                    <InputLabel htmlFor="module_credits" value="Crédits requis" />
                                    <TextInput
                                        id="module_credits"
                                        type="number"
                                        min="0"
                                        value={data.credits_requis}
                                        onChange={(e) => setData('credits_requis', e.target.value)}
                                        className="mt-1 block w-full"
                                    />
                                    <InputError message={errors.credits_requis} className="mt-1" />
                                </div>
                            </div>

                            <div>
                                <InputLabel htmlFor="description" value="Description" />
                                <textarea
                                    id="description"
                                    rows={2}
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    placeholder="Description succincte du programme et objectifs..."
                                    className="mt-1 block w-full rounded-lg border-slate-300 text-sm shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                />
                                <InputError message={errors.description} className="mt-1" />
                            </div>
                        </>
                    )}

                    {/* ELEMENT */}
                    {type === 'element' && (
                        <>
                            {parents.modules?.length > 0 && (
                                <div>
                                    <InputLabel htmlFor="id_module" value="Module parent" />
                                    <select
                                        id="id_module"
                                        value={data.id_module ?? ''}
                                        onChange={(e) => setData('id_module', e.target.value || null)}
                                        className={selectClass}
                                    >
                                        <option value="">— Sélectionner un module —</option>
                                        {parents.modules.map((m) => (
                                            <option key={m.id_module} value={m.id_module}>
                                                {m.code_module} — {m.nom_module}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.id_module} className="mt-1" />
                                </div>
                            )}

                            <div>
                                <InputLabel htmlFor="nom_element" value="Nom de l'élément de module *" />
                                <TextInput
                                    id="nom_element"
                                    type="text"
                                    value={data.nom_element}
                                    onChange={(e) => setData('nom_element', e.target.value)}
                                    placeholder="Ex: Transports membranaires, TP Chimie"
                                    className="mt-1 block w-full"
                                    required
                                    autoFocus
                                />
                                <InputError message={errors.nom_element} className="mt-1" />
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <InputLabel htmlFor="type_element" value="Type d'enseignement" />
                                    <select
                                        id="type_element"
                                        value={data.type_element ?? 'COURS'}
                                        onChange={(e) => setData('type_element', e.target.value)}
                                        className={selectClass}
                                    >
                                        <option value="COURS">Cours magistral (COURS)</option>
                                        <option value="TD">Travaux Dirigés (TD)</option>
                                        <option value="TP">Travaux Pratiques (TP)</option>
                                        <option value="STAGE">Stage pratique (STAGE)</option>
                                    </select>
                                    <InputError message={errors.type_element} className="mt-1" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="coefficient_element" value="Coefficient *" />
                                    <TextInput
                                        id="coefficient_element"
                                        type="number"
                                        step="0.05"
                                        min="0"
                                        value={data.coefficient_element}
                                        onChange={(e) => setData('coefficient_element', e.target.value)}
                                        className="mt-1 block w-full"
                                        required
                                    />
                                    <InputError message={errors.coefficient_element} className="mt-1" />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <InputLabel htmlFor="elem_seuil" value="Seuil de validation (/20)" />
                                    <TextInput
                                        id="elem_seuil"
                                        type="number"
                                        step="0.25"
                                        min="0"
                                        max="20"
                                        value={data.seuil_validation}
                                        onChange={(e) => setData('seuil_validation', e.target.value)}
                                        className="mt-1 block w-full"
                                    />
                                    <InputError message={errors.seuil_validation} className="mt-1" />
                                </div>

                                <div className="flex items-center pt-6">
                                    <label className="flex cursor-pointer items-center gap-3">
                                        <input
                                            type="checkbox"
                                            checked={Boolean(data.est_obligatoire)}
                                            onChange={(e) => setData('est_obligatoire', e.target.checked)}
                                            className="h-4 w-4 rounded-sm border-slate-300 text-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-900"
                                        />
                                        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                                            Élément obligatoire
                                        </span>
                                    </label>
                                    <InputError message={errors.est_obligatoire} className="mt-1" />
                                </div>
                            </div>
                        </>
                    )}

                    <div className="mt-6 flex items-center justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                        >
                            Annuler
                        </button>
                        <PrimaryButton
                            disabled={processing}
                            className="rounded-xl bg-teal-700 px-5 py-2.5 font-semibold text-white hover:bg-teal-800 focus:ring-2 focus:ring-teal-600 focus:ring-offset-2 dark:bg-teal-600 dark:hover:bg-teal-500"
                        >
                            {processing ? 'Enregistrement...' : item ? 'Enregistrer' : 'Ajouter'}
                        </PrimaryButton>
                    </div>
                </form>
            </section>
        </div>
    );
}
