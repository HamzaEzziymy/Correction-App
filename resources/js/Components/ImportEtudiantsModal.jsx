import { router } from '@inertiajs/react';
import { useMemo, useRef, useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import {
    FaCheckCircle,
    FaChevronDown,
    FaDownload,
    FaExclamationTriangle,
    FaFileExcel,
    FaSearch,
    FaSpinner,
    FaTimes,
    FaUpload,
} from 'react-icons/fa';

/* ─── constants ──────────────────────────────────────────────────────────── */
const FIELD_MAP = {
    cne: 'CNE',
    nom: 'nom',
    prenom: 'prenom',
    date_naissance: 'date_naissance',
    date_de_naissance: 'date_naissance',
    ddn: 'date_naissance',
    naissance: 'date_naissance',
    birth_date: 'date_naissance',
    type_inscription: 'type_inscription',
    type_d_inscription: 'type_inscription',
    inscription: 'type_inscription',
    statut_inscription: 'type_inscription',
    code_grille: 'code_grille',
    code_anonymat: 'code_anonymat',
    note: 'note',
    note_max: 'note_max',
    id_module: 'id_module',
};
const KNOWN_COLUMNS = Object.keys(FIELD_MAP);

function normaliseKey(k) { return k.trim().toLowerCase().replace(/[\s\-']+/g, '_'); }

function parseExcelDate(rawVal) {
    if (rawVal === '' || rawVal == null) return null;
    if (typeof rawVal === 'number' && rawVal > 1000 && rawVal < 100000) {
        const parsed = XLSX.SSF.parse_date_code(rawVal);
        if (parsed && parsed.y && parsed.m && parsed.d) {
            const mm = String(parsed.m).padStart(2, '0');
            const dd = String(parsed.d).padStart(2, '0');
            return `${parsed.y}-${mm}-${dd}`;
        }
    }
    const str = String(rawVal).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
    const dmy = str.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
    if (dmy) {
        return `${dmy[3]}-${dmy[2].padStart(2, '0')}-${dmy[1].padStart(2, '0')}`;
    }
    return str;
}

/* ─── Excel parser ───────────────────────────────────────────────────────── */
function parseSheet(workbook) {
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows  = XLSX.utils.sheet_to_json(sheet, { defval: '' });

    return rows.map((raw) => {
        const student = {};
        const customFields = {};

        Object.entries(raw).forEach(([rawKey, rawVal]) => {
            const nk = normaliseKey(rawKey);
            if (KNOWN_COLUMNS.includes(nk)) {
                const field = FIELD_MAP[nk];
                if (['note', 'note_max'].includes(nk)) {
                    student[field] = rawVal !== '' ? parseFloat(rawVal) : null;
                } else if (nk === 'id_module') {
                    student[field] = rawVal !== '' ? parseInt(rawVal, 10) : null;
                } else if (field === 'date_naissance') {
                    student[field] = parseExcelDate(rawVal);
                } else {
                    student[field] = rawVal !== '' ? String(rawVal).trim() : null;
                }
            } else if (rawKey.trim() !== '') {
                customFields[rawKey.trim()] = rawVal !== '' ? String(rawVal) : '';
            }
        });

        if (Object.keys(customFields).length) student.custom_fields = customFields;
        return student;
    }).filter((s) => s.nom || s.prenom);
}

/* ─── Template download ──────────────────────────────────────────────────── */
function downloadTemplate() {
    const wb = XLSX.utils.book_new();
    const data = [
        ['CNE', 'Nom', 'Prenom', 'Date_Naissance', 'Type_Inscription', 'Code_Grille', 'Code_Anonymat', 'Note', 'Note_Max', 'Email', 'Telephone', 'Groupe_TD'],
        ['K1234567', 'ALAMI', 'Mohammed', '2003-05-14', 'Normale', 'GR-001', 'ANON-001', '15.5', '20', 'm.alami@example.com', '0612345678', 'TD1'],
    ];
    const ws = XLSX.utils.aoa_to_sheet(data);
    ws['!cols'] = data[0].map(() => ({ wch: 18 }));
    XLSX.utils.book_append_sheet(wb, ws, 'Étudiants');
    XLSX.writeFile(wb, 'modele_examen_module.xlsx');
}

/* ─── Inline searchable module select (compact, for the preview table) ───── */
function ModuleSelectInline({ modules, value, onChange, moduleMap }) {
    return (
        <select
            value={value ?? ''}
            onChange={(e) => onChange(e.target.value === '' ? null : parseInt(e.target.value, 10))}
            className="w-44 rounded border border-slate-300 bg-white px-2 py-1 text-xs focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
        >
            <option value="">— Aucun —</option>
            {modules.map((m) => (
                <option key={m.id_module} value={m.id_module}>
                    [{m.code_module}] {m.nom_module}
                </option>
            ))}
        </select>
    );
}

/* ─── Searchable module picker (full, for the global default) ────────────── */
function ModulePicker({ modules, value, onChange }) {
    const [open, setOpen]   = useState(false);
    const [query, setQuery] = useState('');
    const ref               = useRef(null);

    const flatModules = useMemo(() => modules.map((m) => {
        const filiere = m.semestre?.niveau?.filiere?.nom_filiere ?? '';
        const niveau  = m.semestre?.niveau?.nom_niveau ?? '';
        const sem     = m.semestre?.nom_semestre ?? '';
        return { ...m, breadcrumb: [filiere, niveau, sem].filter(Boolean).join(' › ') };
    }), [modules]);

    const filtered = useMemo(() => {
        if (!query.trim()) return flatModules;
        const q = query.toLowerCase();
        return flatModules.filter((m) =>
            m.nom_module?.toLowerCase().includes(q) ||
            m.code_module?.toLowerCase().includes(q) ||
            m.breadcrumb?.toLowerCase().includes(q)
        );
    }, [flatModules, query]);

    const selected = flatModules.find((m) => String(m.id_module) === String(value));

    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    if (modules.length === 0) {
        return (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-300">
                Aucun module disponible.
            </div>
        );
    }

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-left hover:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950"
            >
                {selected ? (
                    <div className="min-w-0 flex-1">
                        <div className="truncate font-semibold text-slate-900 dark:text-white">
                            <span className="mr-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {selected.code_module}
                            </span>
                            {selected.nom_module}
                        </div>
                        <div className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {selected.breadcrumb}
                        </div>
                    </div>
                ) : (
                    <span className="text-slate-400">— Aucun module par défaut —</span>
                )}
                <FaChevronDown className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>

            {open && (
                <div className="absolute z-50 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900">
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
                    <div className="max-h-56 overflow-y-auto py-1">
                        <button
                            type="button"
                            onClick={() => { onChange(null); setOpen(false); setQuery(''); }}
                            className="w-full px-3 py-2 text-left text-sm text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                        >
                            — Aucun module par défaut —
                        </button>
                        {filtered.length === 0 && (
                            <p className="px-3 py-4 text-center text-xs text-slate-400">Aucun résultat.</p>
                        )}
                        {filtered.map((m) => (
                            <button
                                key={m.id_module}
                                type="button"
                                onClick={() => { onChange(m.id_module); setOpen(false); setQuery(''); }}
                                className={`w-full px-3 py-2 text-left transition hover:bg-teal-50 dark:hover:bg-teal-950/40 ${
                                    String(value) === String(m.id_module) ? 'bg-teal-50 dark:bg-teal-950/40' : ''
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

/* ─── Main component ─────────────────────────────────────────────────────── */
export default function ImportEtudiantsModal({ modules = [], onClose }) {
    const fileRef = useRef(null);

    const [step, setStep]               = useState('upload'); // upload | preview | importing | done
    const [defaultModule, setDefaultModule] = useState(null); // id_module applied to rows without one
    const [rows, setRows]               = useState([]);       // parsed + possibly overridden rows
    const [extraCols, setExtraCols]     = useState([]);
    const [errors, setErrors]           = useState([]);
    const [importErrors, setImportErrors] = useState([]);
    const [imported, setImported]       = useState(0);
    const [dragOver, setDragOver]       = useState(false);

    // Map id_module → display label
    const moduleMap = useMemo(() => {
        const m = {};
        modules.forEach((mod) => {
            const filiere = mod.semestre?.niveau?.filiere?.nom_filiere ?? '';
            const label   = [filiere, mod.semestre?.nom_semestre].filter(Boolean).join(' › ');
            m[mod.id_module] = { short: `[${mod.code_module}] ${mod.nom_module}`, breadcrumb: label };
        });
        return m;
    }, [modules]);

    /* When defaultModule changes in upload step, also patch rows that have no module */
    const applyDefaultToRows = (newDefault, currentRows) =>
        currentRows.map((r) => ({
            ...r,
            id_module: r._hadModuleInFile ? r.id_module : newDefault,
        }));

    const handleDefaultModuleChange = (id) => {
        setDefaultModule(id);
        if (rows.length) setRows((prev) => applyDefaultToRows(id, prev));
    };

    const handleFile = (file) => {
        if (!file) return;
        const ext = file.name.split('.').pop().toLowerCase();
        if (!['xlsx', 'xls', 'csv'].includes(ext)) {
            setErrors(['Format non supporté. Utilisez .xlsx, .xls ou .csv']);
            return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const wb     = XLSX.read(ev.target.result, { type: 'array' });
                const parsed = parseSheet(wb);

                if (parsed.length === 0) {
                    setErrors(['Le fichier est vide ou ne contient aucune ligne valide.']);
                    return;
                }

                // Tag rows so we know which had an explicit id_module in Excel
                const tagged = parsed.map((r) => ({
                    ...r,
                    _hadModuleInFile: r.id_module != null,
                    // Apply defaultModule to rows without one
                    id_module: r.id_module != null ? r.id_module : defaultModule,
                }));

                // Collect extra cols
                const extra = [];
                tagged.forEach((r) => {
                    if (r.custom_fields) {
                        Object.keys(r.custom_fields).forEach((k) => {
                            if (!extra.includes(k)) extra.push(k);
                        });
                    }
                });

                setExtraCols(extra);
                setRows(tagged);
                setErrors([]);
                setStep('preview');
            } catch (err) {
                setErrors([`Erreur de lecture : ${err.message}`]);
            }
        };
        reader.readAsArrayBuffer(file);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setDragOver(false);
        handleFile(e.dataTransfer.files[0]);
    };

    const updateRowModule = (index, moduleId) => {
        setRows((prev) => prev.map((r, i) =>
            i === index ? { ...r, id_module: moduleId } : r
        ));
    };

    const handleImport = () => {
        // Strip internal tracking key before sending
        const payload = rows.map(({ _hadModuleInFile, ...r }) => r);
        setStep('importing');
        router.post(
            route('etudiants.bulk-import'),
            { students: payload },
            {
                preserveScroll: true,
                onSuccess: () => { setImported(rows.length); setImportErrors([]); setStep('done'); },
                onError: (errs) => { setImportErrors(Object.values(errs)); setStep('preview'); },
            }
        );
    };

    /* ── render ── */
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
                className="flex w-full max-w-5xl flex-col rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
                style={{ maxHeight: 'calc(100vh - 48px)' }}
            >
                {/* ── Header ── */}
                <div className="flex shrink-0 items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-950/60">
                            <FaFileExcel className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                Créer un examen de module (Excel)
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Importez les étudiants inscrits pour créer l'examen du module (.xlsx, .xls, .csv)
                            </p>
                        </div>
                    </div>
                    <button type="button" onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800">
                        <FaTimes className="h-5 w-5" />
                    </button>
                </div>

                {/* ── Body ── */}
                <div className="flex-1 overflow-y-auto px-6 py-5">

                    {/* ════ UPLOAD step ════ */}
                    {step === 'upload' && (
                        <div className="space-y-5">

                            {/* ① Module de l'examen */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/30">
                                <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    Module de l'examen
                                    <span className="ml-1.5 font-normal text-slate-400">(recommandé)</span>
                                </label>
                                <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
                                    Sélectionnez le module pour cet examen. Il sera attribué à toutes les lignes sans colonne <code className="rounded bg-slate-200 px-1 dark:bg-slate-700">id_module</code>.
                                </p>
                                <ModulePicker
                                    modules={modules}
                                    value={defaultModule}
                                    onChange={handleDefaultModuleChange}
                                />
                            </div>

                            {/* ② Conseil + template */}
                            <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 dark:border-blue-800/50 dark:bg-blue-950/30">
                                <p className="text-sm text-blue-700 dark:text-blue-300">
                                    <span className="font-semibold">Conseil :</span> téléchargez le modèle pour respecter le format.
                                    Les colonnes supplémentaires deviennent des champs personnalisés.
                                </p>
                                <button type="button" onClick={downloadTemplate}
                                    className="ml-4 inline-flex shrink-0 items-center gap-2 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700">
                                    <FaDownload className="h-3 w-3" />
                                    Modèle Excel
                                </button>
                            </div>

                            {/* ③ Drop zone */}
                            <label
                                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                                onDragLeave={() => setDragOver(false)}
                                onDrop={handleDrop}
                                className={`flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-10 transition ${
                                    dragOver
                                        ? 'border-teal-500 bg-teal-50 dark:bg-teal-950/30'
                                        : 'border-slate-300 bg-slate-50 hover:border-teal-400 hover:bg-teal-50/50 dark:border-slate-700 dark:bg-slate-800/30 dark:hover:border-teal-600'
                                }`}
                            >
                                <div className="flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-sm dark:bg-slate-800">
                                    <FaUpload className="h-6 w-6 text-slate-400" />
                                </div>
                                <div className="text-center">
                                    <p className="font-semibold text-slate-700 dark:text-slate-300">
                                        Glissez-déposez votre fichier ici
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                        ou cliquez pour parcourir
                                    </p>
                                </div>
                                <input ref={fileRef} type="file" accept=".xlsx,.xls,.csv" className="hidden"
                                    onChange={(e) => handleFile(e.target.files[0])} />
                            </label>

                            {/* ④ Errors */}
                            {errors.length > 0 && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 dark:border-rose-800/50 dark:bg-rose-950/30">
                                    {errors.map((err, i) => (
                                        <p key={i} className="text-sm text-rose-700 dark:text-rose-300">
                                            <FaExclamationTriangle className="mr-1.5 inline h-3.5 w-3.5" />
                                            {err}
                                        </p>
                                    ))}
                                </div>
                            )}

                            {/* ⑤ Column legend */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 dark:border-slate-700 dark:bg-slate-800/30">
                                <h3 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    Colonnes reconnues automatiquement
                                </h3>
                                <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs sm:grid-cols-5">
                                    {['CNE', 'Nom', 'Prenom', 'Date_Naissance', 'Type_Inscription', 'Code_Grille', 'Code_Anonymat', 'Note', 'Note_Max', 'id_module'].map((c) => (
                                        <div key={c} className="flex items-center gap-1.5">
                                            <span className="h-1.5 w-1.5 rounded-full bg-teal-500" />
                                            <code className="text-slate-600 dark:text-slate-400">{c}</code>
                                        </div>
                                    ))}
                                </div>
                                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                                    Toute autre colonne sera enregistrée comme champ personnalisé.
                                </p>
                            </div>
                        </div>
                    )}

                    {/* ════ PREVIEW step ════ */}
                    {(step === 'preview' || step === 'importing') && (
                        <div className="space-y-4">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                    Aperçu — {rows.length} ligne{rows.length > 1 ? 's' : ''} détectée{rows.length > 1 ? 's' : ''}
                                </p>
                                <button type="button" onClick={() => setStep('upload')}
                                    className="text-xs text-teal-700 hover:underline dark:text-teal-400">
                                    ← Changer de fichier
                                </button>
                            </div>

                            {/* Global module override in preview */}
                            <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800/40">
                                <span className="shrink-0 text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    Appliquer un module à toutes les lignes :
                                </span>
                                <div className="flex-1">
                                    <select
                                        value={defaultModule ?? ''}
                                        onChange={(e) => handleDefaultModuleChange(
                                            e.target.value === '' ? null : parseInt(e.target.value, 10)
                                        )}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm focus:border-teal-600 focus:ring-teal-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200"
                                    >
                                        <option value="">— Conserver les valeurs actuelles —</option>
                                        {modules.map((m) => (
                                            <option key={m.id_module} value={m.id_module}>
                                                [{m.code_module}] {m.nom_module}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {importErrors.length > 0 && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-800/50 dark:bg-rose-950/30">
                                    {importErrors.map((e, i) => (
                                        <p key={i} className="text-xs text-rose-700 dark:text-rose-300">{e}</p>
                                    ))}
                                </div>
                            )}

                            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
                                <table className="w-full text-left text-xs">
                                    <thead className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold uppercase tracking-wide text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                                        <tr>
                                            <th className="px-3 py-2">#</th>
                                            <th className="px-3 py-2">CNE</th>
                                            <th className="px-3 py-2">Nom</th>
                                            <th className="px-3 py-2">Prénom</th>
                                            <th className="px-3 py-2">Date naissance</th>
                                            <th className="px-3 py-2">Type inscription</th>
                                            <th className="px-3 py-2">Module</th>
                                            <th className="px-3 py-2">Grille</th>
                                            <th className="px-3 py-2">Anonymat</th>
                                            <th className="px-3 py-2 text-center">Note</th>
                                            {extraCols.map((c) => (
                                                <th key={c} className="px-3 py-2 text-teal-700 dark:text-teal-400">{c}</th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {rows.map((r, i) => (
                                            <tr key={i} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                                                <td className="px-3 py-2 text-slate-400">{i + 1}</td>
                                                <td className="px-3 py-2 font-mono">{r.CNE || '—'}</td>
                                                <td className="px-3 py-2 font-semibold">{r.nom || '—'}</td>
                                                <td className="px-3 py-2">{r.prenom || '—'}</td>
                                                <td className="px-3 py-2 font-mono text-slate-600 dark:text-slate-400">{r.date_naissance || '—'}</td>
                                                <td className="px-3 py-2">{r.type_inscription || '—'}</td>
                                                {/* Per-row module select */}
                                                <td className="px-3 py-2">
                                                    <ModuleSelectInline
                                                        modules={modules}
                                                        value={r.id_module}
                                                        onChange={(id) => updateRowModule(i, id)}
                                                        moduleMap={moduleMap}
                                                    />
                                                </td>
                                                <td className="px-3 py-2">{r.code_grille || '—'}</td>
                                                <td className="px-3 py-2 font-mono">{r.code_anonymat || '—'}</td>
                                                <td className="px-3 py-2 text-center">
                                                    {r.note != null ? (
                                                        <span className="rounded bg-blue-50 px-1.5 py-0.5 font-mono font-semibold text-blue-700 dark:bg-blue-950/50 dark:text-blue-300">
                                                            {r.note}{r.note_max != null ? `/${r.note_max}` : ''}
                                                        </span>
                                                    ) : '—'}
                                                </td>
                                                {extraCols.map((c) => (
                                                    <td key={c} className="px-3 py-2 text-slate-600 dark:text-slate-400">
                                                        {r.custom_fields?.[c] || '—'}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}

                    {/* ════ DONE step ════ */}
                    {step === 'done' && (
                        <div className="flex flex-col items-center gap-4 py-10">
                            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 dark:bg-emerald-950/60">
                                <FaCheckCircle className="h-8 w-8 text-emerald-600 dark:text-emerald-400" />
                            </div>
                            <div className="text-center">
                                <p className="text-xl font-bold text-slate-900 dark:text-white">Examen enregistré !</p>
                                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                                    {imported} candidat{imported > 1 ? 's' : ''} enregistré{imported > 1 ? 's' : ''} dans l'examen avec succès.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* ── Footer ── */}
                <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 px-6 py-4 dark:border-slate-800">
                    {step === 'done' ? (
                        <button type="button" onClick={onClose}
                            className="rounded-lg bg-teal-700 px-6 py-2 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500">
                            Fermer
                        </button>
                    ) : (
                        <>
                            <button type="button" onClick={onClose}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800">
                                Annuler
                            </button>
                            {step === 'preview' && (
                                <button type="button" onClick={handleImport}
                                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600">
                                    <FaUpload className="h-3.5 w-3.5" />
                                    Créer l'examen ({rows.length} étudiant{rows.length > 1 ? 's' : ''})
                                </button>
                            )}
                            {step === 'importing' && (
                                <button disabled
                                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white opacity-70">
                                    <FaSpinner className="h-3.5 w-3.5 animate-spin" />
                                    Import en cours…
                                </button>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
