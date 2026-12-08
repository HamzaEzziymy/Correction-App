import { useForm } from '@inertiajs/react';
import { useMemo, useRef, useState, useEffect } from 'react';
import { FaChevronDown, FaPlus, FaTimes, FaTrash, FaSearch } from 'react-icons/fa';

const FIELD_TYPES = [
    { value: 'text',   label: 'Texte' },
    { value: 'number', label: 'Nombre' },
    { value: 'date',   label: 'Date' },
    { value: 'email',  label: 'Email' },
    { value: 'tel',    label: 'Téléphone' },
];

/* ─── Searchable module picker ───────────────────────────────────────────── */
function ModulePicker({ modules, value, onChange, error }) {
    const [open, setOpen]       = useState(false);
    const [query, setQuery]     = useState('');
    const ref                   = useRef(null);

    // Build flat list with full breadcrumb label
    const flatModules = useMemo(() => modules.map((m) => {
        const filiere = m.semestre?.niveau?.filiere?.nom_filiere ?? '';
        const niveau  = m.semestre?.niveau?.nom_niveau ?? '';
        const sem     = m.semestre?.nom_semestre ?? '';
        const breadcrumb = [filiere, niveau, sem].filter(Boolean).join(' › ');
        return { ...m, breadcrumb };
    }), [modules]);

    const filtered = useMemo(() => {
        if (!query.trim()) return flatModules;
        const q = query.toLowerCase();
        return flatModules.filter(
            (m) =>
                m.nom_module?.toLowerCase().includes(q) ||
                m.code_module?.toLowerCase().includes(q) ||
                m.breadcrumb?.toLowerCase().includes(q)
        );
    }, [flatModules, query]);

    const selected = flatModules.find((m) => String(m.id_module) === String(value));

    // Close on outside click
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    if (modules.length === 0) {
        return (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-300">
                Aucun module disponible.{' '}
                <a href={route('modules-elements.index')} className="font-semibold underline">
                    Créer des modules
                </a>
            </div>
        );
    }

    return (
        <div ref={ref} className="relative">
            {/* Trigger */}
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className={`flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2 text-sm text-left transition ${
                    error
                        ? 'border-rose-400 bg-white dark:border-rose-600 dark:bg-slate-950'
                        : 'border-slate-300 bg-white hover:border-teal-400 dark:border-slate-700 dark:bg-slate-950'
                } focus:outline-none focus:ring-2 focus:ring-teal-600`}
            >
                {selected ? (
                    <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-slate-900 dark:text-white">
                            [{selected.code_module}] {selected.nom_module}
                        </div>
                        <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {selected.breadcrumb}
                        </div>
                    </div>
                ) : (
                    <span className="text-slate-400">— Sélectionner un module —</span>
                )}
                <FaChevronDown className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown */}
            {open && (
                <div className="absolute z-50 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    {/* Search box */}
                    <div className="border-b border-slate-200 p-2 dark:border-slate-700">
                        <div className="relative">
                            <FaSearch className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                            <input
                                autoFocus
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Rechercher un module…"
                                className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-sm focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                            />
                        </div>
                    </div>

                    {/* Options list */}
                    <div className="max-h-60 overflow-y-auto py-1">
                        {/* Clear option */}
                        <button
                            type="button"
                            onClick={() => { onChange(''); setOpen(false); setQuery(''); }}
                            className="w-full px-3 py-2 text-left text-sm text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                            — Aucun module —
                        </button>

                        {filtered.length === 0 && (
                            <p className="px-3 py-4 text-center text-xs text-slate-400">
                                Aucun module trouvé.
                            </p>
                        )}

                        {filtered.map((m) => (
                            <button
                                key={m.id_module}
                                type="button"
                                onClick={() => { onChange(m.id_module); setOpen(false); setQuery(''); }}
                                className={`w-full px-3 py-2 text-left transition hover:bg-teal-50 dark:hover:bg-teal-950/40 ${
                                    String(value) === String(m.id_module)
                                        ? 'bg-teal-50 dark:bg-teal-950/40'
                                        : ''
                                }`}
                            >
                                <div className="text-sm font-semibold text-slate-900 dark:text-white">
                                    <span className="mr-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                        {m.code_module}
                                    </span>
                                    {m.nom_module}
                                </div>
                                <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    {m.breadcrumb}
                                </div>
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

/* ─── Custom field row ───────────────────────────────────────────────────── */
function CustomFieldRow({ fieldKey, value, type, onChange, onRemove }) {
    return (
        <div className="grid grid-cols-[1fr_100px_1fr_32px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            {/* Label */}
            <input
                type="text"
                value={fieldKey}
                onChange={(e) => onChange('key', e.target.value)}
                placeholder="Nom du champ"
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            />
            {/* Type */}
            <select
                value={type}
                onChange={(e) => onChange('type', e.target.value)}
                className="rounded-md border border-slate-200 bg-slate-50 px-1.5 py-1 text-xs focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
                {FIELD_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                ))}
            </select>
            {/* Value */}
            <input
                type={type}
                value={value}
                onChange={(e) => onChange('value', e.target.value)}
                placeholder="Valeur"
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-xs focus:border-teal-600 focus:outline-none focus:ring-1 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            />
            {/* Remove */}
            <button
                type="button"
                onClick={onRemove}
                className="flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
            >
                <FaTrash className="h-3 w-3" />
            </button>
        </div>
    );
}

/* ─── Main modal ─────────────────────────────────────────────────────────── */
export default function EtudiantModal({ etudiant = null, modules = [], onClose }) {
    const isEditing = Boolean(etudiant);

    // Parse existing custom_fields into array of {key, type, value}
    const initCustomFields = () => {
        const cf = etudiant?.custom_fields ?? {};
        return Object.entries(cf).map(([key, val]) => ({
            id: Math.random(),
            key,
            type: 'text',
            value: String(val ?? ''),
        }));
    };

    const [customFields, setCustomFields] = useState(initCustomFields);

    const { data, setData, post, put, processing, errors } = useForm({
        id_module:        etudiant?.id_module        ?? '',
        CNE:              etudiant?.CNE              ?? '',
        nom:              etudiant?.nom              ?? '',
        prenom:           etudiant?.prenom           ?? '',
        date_naissance:   etudiant?.date_naissance   ?? '',
        type_inscription: etudiant?.type_inscription ?? '',
        code_grille:      etudiant?.code_grille      ?? '',
        code_anonymat:    etudiant?.code_anonymat    ?? '',
        note:             etudiant?.note             ?? '',
        note_max:         etudiant?.note_max         ?? '',
        custom_fields:    etudiant?.custom_fields    ?? {},
    });

    // Keep data.custom_fields in sync with the customFields array
    useEffect(() => {
        const obj = {};
        customFields.forEach(({ key, value }) => { if (key.trim()) obj[key.trim()] = value; });
        setData('custom_fields', obj);
    }, [customFields]);

    const addField = () => setCustomFields((prev) => [
        ...prev, { id: Math.random(), key: '', type: 'text', value: '' },
    ]);

    const updateField = (id, prop, val) =>
        setCustomFields((prev) => prev.map((f) => f.id === id ? { ...f, [prop]: val } : f));

    const removeField = (id) =>
        setCustomFields((prev) => prev.filter((f) => f.id !== id));

    const handleSubmit = (e) => {
        e.preventDefault();
        const opts = { preserveScroll: true, onSuccess: onClose };
        isEditing
            ? put(route('etudiants.update', etudiant.id_etudiant), opts)
            : post(route('etudiants.store'), opts);
    };

    const inputCls = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200';

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="flex w-full max-w-3xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
                 style={{ maxHeight: 'calc(100vh - 48px)' }}>

                {/* Header */}
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                        {isEditing ? 'Modifier le candidat' : "Ajouter un candidat à l'examen"}
                    </h2>
                    <button type="button" onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800">
                        <FaTimes className="h-5 w-5" />
                    </button>
                </div>

                {/* Scrollable body */}
                <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
                    <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">

                        {/* ── Module picker ── */}
                        <div>
                            <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                Module de l'examen
                            </label>
                            <ModulePicker
                                modules={modules}
                                value={data.id_module}
                                onChange={(v) => setData('id_module', v)}
                                error={errors.id_module}
                            />
                            {errors.id_module && <p className="mt-1 text-xs text-rose-600">{errors.id_module}</p>}
                        </div>

                        {/* ── Core fields 2-col grid ── */}
                        <div className="grid gap-4 sm:grid-cols-2">

                            <Field label="CNE" required error={errors.CNE}>
                                <input type="text" value={data.CNE} required
                                    onChange={(e) => setData('CNE', e.target.value)}
                                    placeholder="K1234567" className={inputCls} />
                            </Field>

                            <Field label="Code Anonymat" hint="optionnel" error={errors.code_anonymat}>
                                <input type="text" value={data.code_anonymat}
                                    onChange={(e) => setData('code_anonymat', e.target.value)}
                                    placeholder="ANON-001" className={inputCls} />
                            </Field>

                            <Field label="Nom" required error={errors.nom}>
                                <input type="text" value={data.nom} required
                                    onChange={(e) => setData('nom', e.target.value)}
                                    placeholder="Nom de famille" className={inputCls} />
                            </Field>

                            <Field label="Prénom" required error={errors.prenom}>
                                <input type="text" value={data.prenom} required
                                    onChange={(e) => setData('prenom', e.target.value)}
                                    placeholder="Prénom" className={inputCls} />
                            </Field>

                            <Field label="Date de naissance" hint="optionnel" error={errors.date_naissance}>
                                <input type="date" value={data.date_naissance}
                                    onChange={(e) => setData('date_naissance', e.target.value)}
                                    className={inputCls} />
                            </Field>

                            <Field label="Type d'inscription (module)" hint="optionnel" error={errors.type_inscription}>
                                <input type="text" list="type-inscription-options" value={data.type_inscription}
                                    onChange={(e) => setData('type_inscription', e.target.value)}
                                    placeholder="Ex: Normale, Rattrapage, Redoublant…" className={inputCls} />
                                <datalist id="type-inscription-options">
                                    <option value="Normale" />
                                    <option value="Rattrapage" />
                                    <option value="Redoublant" />
                                    <option value="Transfert" />
                                    <option value="Dispense" />
                                </datalist>
                            </Field>

                            <Field label="Code Grille" hint="optionnel" error={errors.code_grille}>
                                <input type="text" value={data.code_grille}
                                    onChange={(e) => setData('code_grille', e.target.value)}
                                    placeholder="GR-2024-001" className={inputCls} />
                            </Field>

                            {/* Note field — two inputs joined visually */}
                            <Field label="Note" hint="optionnel" error={errors.note || errors.note_max}>
                                <div className="flex items-center gap-1.5">
                                    <input type="number" step="0.01" min="0" value={data.note}
                                        onChange={(e) => setData('note', e.target.value)}
                                        placeholder="15.5"
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200" />
                                    <span className="shrink-0 font-bold text-slate-400">/</span>
                                    <input type="number" step="0.01" min="0" value={data.note_max}
                                        onChange={(e) => setData('note_max', e.target.value)}
                                        placeholder="20"
                                        className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm shadow-xs focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200" />
                                </div>
                            </Field>

                        </div>

                        {/* ── Custom fields ── */}
                        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/30">
                            <div className="mb-3 flex items-center justify-between">
                                <div>
                                    <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                                        Champs personnalisés
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">
                                        Ajoutez autant de champs que nécessaire (email, tél, adresse…)
                                    </p>
                                </div>
                                <button type="button" onClick={addField}
                                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600">
                                    <FaPlus className="h-3 w-3" />
                                    Ajouter un champ
                                </button>
                            </div>

                            {customFields.length === 0 ? (
                                <p className="rounded-lg border border-dashed border-slate-300 py-4 text-center text-xs text-slate-400 dark:border-slate-700">
                                    Aucun champ personnalisé. Cliquez sur « Ajouter un champ ».
                                </p>
                            ) : (
                                <>
                                    {/* Column headers */}
                                    <div className="mb-1.5 grid grid-cols-[1fr_100px_1fr_32px] gap-2 px-3">
                                        {['Nom du champ', 'Type', 'Valeur', ''].map((h) => (
                                            <span key={h} className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{h}</span>
                                        ))}
                                    </div>
                                    <div className="space-y-2">
                                        {customFields.map((f) => (
                                            <CustomFieldRow
                                                key={f.id}
                                                fieldKey={f.key}
                                                type={f.type}
                                                value={f.value}
                                                onChange={(prop, val) => updateField(f.id, prop, val)}
                                                onRemove={() => removeField(f.id)}
                                            />
                                        ))}
                                    </div>
                                </>
                            )}
                        </div>

                    </div>

                    {/* Footer */}
                    <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
                        <button type="button" onClick={onClose}
                            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                            Annuler
                        </button>
                        <button type="submit" disabled={processing}
                            className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50 dark:bg-teal-600 dark:hover:bg-teal-500">
                            {processing ? 'Enregistrement…' : isEditing ? 'Mettre à jour' : 'Créer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

/* Tiny label wrapper */
function Field({ label, hint, required, error, children }) {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                {label}
                {required && <span className="ml-1 text-rose-500">*</span>}
                {hint && <span className="ml-1 font-normal text-slate-400">({hint})</span>}
            </label>
            {children}
            {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
        </div>
    );
}
