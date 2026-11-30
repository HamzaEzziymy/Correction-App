import { router } from '@inertiajs/react';
import { useMemo, useRef, useState } from 'react';
import * as XLSX from 'xlsx';
import {
    FaCheckCircle,
    FaCloudUploadAlt,
    FaDownload,
    FaExclamationTriangle,
    FaFileExcel,
    FaTimes,
} from 'react-icons/fa';

const normalizeHeader = (header) => {
    return String(header ?? '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '_')
        .replace(/^_+|_+$/g, '');
};

const HEADER_ALIASES = {
    code_module: ['code_module', 'code', 'codemodule', 'module_code'],
    nom_module: ['nom_module', 'nommodule', 'module', 'nom_du_module', 'intitule_module'],
    abreviation_module: ['abreviation_module', 'abreviation', 'abrev', 'sigle'],
    nature: ['nature', 'type_module'],
    quadrimestre: ['quadrimestre', 'quad', 'periode'],
    coefficient_module: ['coefficient_module', 'coeff_module', 'coefficient', 'coeff'],
    seuil_validation: ['seuil_validation', 'seuil_module', 'seuil'],
    credits_requis: ['credits_requis', 'credits', 'ects'],
    description: ['description', 'desc', 'objectifs'],
    code_semestre: ['code_semestre', 'semestre', 'code_sem'],
    nom_element: ['nom_element', 'element', 'nom_de_l_element', 'intitule_element'],
    type_element: ['type_element', 'type', 'categorie_element'],
    coefficient_element: ['coefficient_element', 'coeff_element', 'poids_element'],
    seuil_element: ['seuil_element', 'seuil_validation_element'],
    est_obligatoire: ['est_obligatoire', 'obligatoire', 'requis'],
};

const parseDecimal = (val, fallback = null) => {
    if (val === undefined || val === null || val === '') return fallback;
    const normalized = String(val).replace(',', '.').trim();
    const num = Number(normalized);
    return Number.isFinite(num) ? num : NaN;
};

const parseBool = (val, fallback = true) => {
    if (val === undefined || val === null || val === '') return fallback;
    const s = String(val).trim().toLowerCase();
    if (['1', 'true', 'oui', 'vrai', 'yes', 'o', 'y'].includes(s)) return true;
    if (['0', 'false', 'non', 'faux', 'no', 'n'].includes(s)) return false;
    return fallback;
};

const VALID_ELEMENT_TYPES = ['COURS', 'TD', 'TP', 'STAGE'];

export default function ExcelImportModal({ filieres, onClose, onImported }) {
    const fileInputRef = useRef(null);

    // Flatten semestres for easy default destination selection
    const allSemestres = useMemo(() => {
        const list = [];
        filieres.forEach((f) => {
            f.niveaux?.forEach((n) => {
                n.semestres?.forEach((s) => {
                    list.push({
                        id_semestre: s.id_semestre,
                        code_semestre: s.code_semestre,
                        nom_semestre: s.nom_semestre,
                        label: `${f.nom_filiere} › ${n.nom_niveau} › ${s.nom_semestre} (${s.code_semestre})`,
                    });
                });
            });
        });
        return list;
    }, [filieres]);

    const semestreByCode = useMemo(() => {
        const map = {};
        allSemestres.forEach((s) => {
            map[s.code_semestre.trim().toUpperCase()] = s;
        });
        return map;
    }, [allSemestres]);

    const [defaultSemestreId, setDefaultSemestreId] = useState(
        () => allSemestres[0]?.id_semestre ?? ''
    );
    const [mode, setMode] = useState('upsert');
    const [fileName, setFileName] = useState('');
    const [rawRows, setRawRows] = useState([]);
    const [parseError, setParseError] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [serverError, setServerError] = useState('');

    // Map raw Excel row objects to canonical structure + validate
    const parsedRows = useMemo(() => {
        return rawRows.map((raw, idx) => {
            const normalizedObj = {};
            Object.entries(raw).forEach(([k, v]) => {
                normalizedObj[normalizeHeader(k)] = v;
            });

            const pick = (canonicalKey) => {
                const aliases = HEADER_ALIASES[canonicalKey] ?? [canonicalKey];
                for (const alias of aliases) {
                    if (
                        normalizedObj[alias] !== undefined &&
                        normalizedObj[alias] !== null &&
                        String(normalizedObj[alias]).trim() !== ''
                    ) {
                        return normalizedObj[alias];
                    }
                }
                return '';
            };

            const code_module = String(pick('code_module')).trim();
            const nom_module = String(pick('nom_module')).trim();
            const abreviation_module = String(pick('abreviation_module')).trim() || code_module;
            const nature = String(pick('nature') || 'MJ').trim().toUpperCase();
            const quadRaw = pick('quadrimestre');
            const quadrimestre = quadRaw === '' ? 1 : parseInt(quadRaw, 10);
            const coefficient_module = parseDecimal(pick('coefficient_module'), 1);
            const seuil_validation = parseDecimal(pick('seuil_validation'), 10);
            const creditsRaw = pick('credits_requis');
            const credits_requis = creditsRaw === '' ? null : parseInt(creditsRaw, 10);
            const description = String(pick('description')).trim() || null;
            const code_semestre = String(pick('code_semestre')).trim().toUpperCase();

            const nom_element = String(pick('nom_element')).trim();
            const typeElemRaw = String(pick('type_element')).trim().toUpperCase();
            const type_element = nom_element ? typeElemRaw || 'COURS' : null;
            const coefficient_element = nom_element ? parseDecimal(pick('coefficient_element'), 1) : null;
            const seuil_element = nom_element ? parseDecimal(pick('seuil_element'), 10) : null;
            const est_obligatoire = nom_element ? parseBool(pick('est_obligatoire'), true) : true;

            const errors = [];
            if (!code_module) errors.push('code_module manquant');
            if (code_module.length > 20) errors.push('code_module > 20 car.');
            if (!nom_module) errors.push('nom_module manquant');
            if (![1, 2].includes(quadrimestre)) errors.push('quadrimestre doit être 1 ou 2');
            if (Number.isNaN(coefficient_module) || coefficient_module < 0) errors.push('coeff_module invalide');
            if (Number.isNaN(seuil_validation) || seuil_validation < 0 || seuil_validation > 20) {
                errors.push('seuil_validation doit être entre 0 et 20');
            }
            if (credits_requis !== null && (Number.isNaN(credits_requis) || credits_requis < 0)) {
                errors.push('credits_requis invalide');
            }

            let matchedSemestre = null;
            if (code_semestre) {
                matchedSemestre = semestreByCode[code_semestre] ?? null;
                if (!matchedSemestre) {
                    errors.push(`semestre "${code_semestre}" introuvable`);
                }
            } else if (!defaultSemestreId) {
                errors.push('aucun semestre sélectionné');
            }

            if (nom_element) {
                if (!VALID_ELEMENT_TYPES.includes(type_element)) {
                    errors.push('type_element doit être COURS, TD, TP ou STAGE');
                }
                if (Number.isNaN(coefficient_element) || coefficient_element < 0) {
                    errors.push('coeff_element invalide');
                }
                if (Number.isNaN(seuil_element) || seuil_element < 0 || seuil_element > 20) {
                    errors.push('seuil_element invalide');
                }
            }

            return {
                rowNumber: idx + 2,
                code_module,
                nom_module,
                abreviation_module,
                nature,
                quadrimestre,
                coefficient_module,
                seuil_validation,
                credits_requis,
                description,
                code_semestre: code_semestre || null,
                id_semestre: matchedSemestre?.id_semestre ?? null,
                nom_element: nom_element || null,
                type_element,
                coefficient_element,
                seuil_element,
                est_obligatoire,
                errors,
                isValid: errors.length === 0,
            };
        });
    }, [rawRows, defaultSemestreId, semestreByCode]);

    const summary = useMemo(() => {
        const uniqueModules = new Set(parsedRows.filter((r) => r.code_module).map((r) => r.code_module));
        const elementsCount = parsedRows.filter((r) => r.nom_element).length;
        const invalidCount = parsedRows.filter((r) => !r.isValid).length;
        return {
            totalRows: parsedRows.length,
            uniqueModules: uniqueModules.size,
            elementsCount,
            invalidCount,
            validCount: parsedRows.length - invalidCount,
        };
    }, [parsedRows]);

    const handleDownloadTemplate = () => {
        const sampleRows = [
            {
                code_module: 'ANAT-1',
                nom_module: 'Anatomie Générale',
                abreviation_module: 'ANAT1',
                nature: 'MJ',
                quadrimestre: 1,
                coefficient_module: 2.0,
                seuil_validation: 10.0,
                credits_requis: 6,
                description: 'Anatomie descriptive et topographique',
                code_semestre: allSemestres[0]?.code_semestre ?? 'S1',
                nom_element: 'Cours Anatomie',
                type_element: 'COURS',
                coefficient_element: 0.7,
                seuil_element: 10.0,
                est_obligatoire: 'oui',
            },
            {
                code_module: 'ANAT-1',
                nom_module: 'Anatomie Générale',
                abreviation_module: 'ANAT1',
                nature: 'MJ',
                quadrimestre: 1,
                coefficient_module: 2.0,
                seuil_validation: 10.0,
                credits_requis: 6,
                description: 'Anatomie descriptive et topographique',
                code_semestre: allSemestres[0]?.code_semestre ?? 'S1',
                nom_element: 'TP Dissection',
                type_element: 'TP',
                coefficient_element: 0.3,
                seuil_element: 10.0,
                est_obligatoire: 'oui',
            },
            {
                code_module: 'BIOCH-1',
                nom_module: 'Biochimie Structurale',
                abreviation_module: 'BIOCH',
                nature: 'CM',
                quadrimestre: 1,
                coefficient_module: 1.5,
                seuil_validation: 10.0,
                credits_requis: 4,
                description: '',
                code_semestre: allSemestres[0]?.code_semestre ?? 'S1',
                nom_element: 'TD Biochimie',
                type_element: 'TD',
                coefficient_element: 1.0,
                seuil_element: 10.0,
                est_obligatoire: 'oui',
            },
        ];

        const worksheet = XLSX.utils.json_to_sheet(sampleRows);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Modules_Elements');
        XLSX.writeFile(workbook, 'modele_modules_elements.xlsx');
    };

    const processFile = async (file) => {
        if (!file) return;
        setParseError('');
        setServerError('');

        const ext = file.name.split('.').pop()?.toLowerCase();
        if (!['xlsx', 'xls', 'csv'].includes(ext)) {
            setParseError('Format non supporté. Veuillez choisir un fichier .xlsx, .xls ou .csv.');
            return;
        }

        try {
            const buffer = await file.arrayBuffer();
            const workbook = XLSX.read(buffer, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            if (!firstSheetName) {
                setParseError('Le fichier Excel ne contient aucune feuille.');
                return;
            }
            const sheet = workbook.Sheets[firstSheetName];
            const rows = XLSX.utils.sheet_to_json(sheet, { defval: '' });

            if (rows.length === 0) {
                setParseError('La feuille Excel est vide.');
                return;
            }

            setFileName(file.name);
            setRawRows(rows);
        } catch (err) {
            setParseError('Impossible de lire ce fichier Excel. Vérifiez qu’il n’est pas corrompu.');
        }
    };

    const handleSubmit = () => {
        if (summary.validCount === 0 || summary.invalidCount > 0) return;

        setSubmitting(true);
        setServerError('');

        const payloadRows = parsedRows.map((r) => ({
            code_module: r.code_module,
            nom_module: r.nom_module,
            abreviation_module: r.abreviation_module,
            nature: r.nature,
            quadrimestre: r.quadrimestre,
            coefficient_module: r.coefficient_module,
            seuil_validation: r.seuil_validation,
            credits_requis: r.credits_requis,
            description: r.description,
            id_semestre: r.id_semestre,
            code_semestre: r.code_semestre,
            nom_element: r.nom_element,
            type_element: r.type_element,
            coefficient_element: r.coefficient_element,
            seuil_element: r.seuil_element,
            est_obligatoire: r.est_obligatoire,
        }));

        router.post(
            route('academic-catalog.import-modules'),
            {
                id_semestre: defaultSemestreId || null,
                mode,
                rows: payloadRows,
            },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setSubmitting(false);
                    onImported();
                },
                onError: (errors) => {
                    setSubmitting(false);
                    const firstErr = Object.values(errors)[0];
                    setServerError(
                        typeof firstErr === 'string'
                            ? firstErr
                            : 'Une erreur est survenue lors de l’importation.'
                    );
                },
            }
        );
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            role="presentation"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget && !submitting) onClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="excel-import-title"
                className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                            <FaFileExcel className="h-5 w-5" />
                        </span>
                        <div>
                            <h2
                                id="excel-import-title"
                                className="text-lg font-bold text-slate-900 dark:text-white"
                            >
                                Importer des Modules & Éléments via Excel
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Chargez un fichier .xlsx, .xls ou .csv pour créer ou mettre à jour vos modules en masse
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                        aria-label="Fermer"
                    >
                        <FaTimes className="h-4 w-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 space-y-5 overflow-y-auto p-6">
                    {/* Template & Destination */}
                    <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40 md:grid-cols-2">
                        <div>
                            <label
                                htmlFor="default-semestre"
                                className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300"
                            >
                                Semestre par défaut
                            </label>
                            <select
                                id="default-semestre"
                                value={defaultSemestreId}
                                onChange={(e) => setDefaultSemestreId(e.target.value)}
                                className="mt-1.5 block w-full rounded-xl border-slate-300 text-sm shadow-xs focus:border-blue-500 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                            >
                                {allSemestres.length === 0 ? (
                                    <option value="">Aucun semestre disponible — créez-en un d’abord</option>
                                ) : (
                                    allSemestres.map((s) => (
                                        <option key={s.id_semestre} value={s.id_semestre}>
                                            {s.label}
                                        </option>
                                    ))
                                )}
                            </select>
                            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                                Utilisé si la colonne <code className="font-mono">code_semestre</code> n’est pas renseignée dans le fichier.
                            </p>
                        </div>

                        <div className="flex flex-col justify-between gap-2">
                            <div>
                                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                                    Modèle de fichier
                                </span>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Téléchargez le fichier type avec les colonnes attendues et des exemples prêts à modifier.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={handleDownloadTemplate}
                                className="inline-flex w-fit items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-700 shadow-2xs transition hover:bg-emerald-50 dark:border-emerald-800 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40"
                            >
                                <FaDownload className="h-3.5 w-3.5" />
                                <span>Télécharger le modèle (.xlsx)</span>
                            </button>
                        </div>
                    </div>

                    {/* Dropzone */}
                    <div
                        onDragOver={(e) => {
                            e.preventDefault();
                            setIsDragging(true);
                        }}
                        onDragLeave={() => setIsDragging(false)}
                        onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            const file = e.dataTransfer.files?.[0];
                            processFile(file);
                        }}
                        onClick={() => fileInputRef.current?.click()}
                        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition ${
                            isDragging
                                ? 'border-blue-500 bg-blue-50/70 dark:border-blue-400 dark:bg-blue-950/30'
                                : 'border-slate-300 bg-white hover:border-blue-400 hover:bg-slate-50/50 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-blue-600'
                        }`}
                    >
                        <input
                            ref={fileInputRef}
                            type="file"
                            accept=".xlsx,.xls,.csv"
                            className="hidden"
                            onChange={(e) => processFile(e.target.files?.[0])}
                        />
                        <FaCloudUploadAlt className="h-9 w-9 text-blue-500" />
                        {fileName ? (
                            <div className="mt-2">
                                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                                    Fichier sélectionné : <span className="text-blue-600 dark:text-blue-400">{fileName}</span>
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                    Cliquez ou glissez un autre fichier pour le remplacer
                                </p>
                            </div>
                        ) : (
                            <div className="mt-2">
                                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                                    Glissez-déposez votre fichier Excel ici, ou <span className="text-blue-600 underline dark:text-blue-400">parcourez</span>
                                </p>
                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                                    Formats acceptés : .xlsx, .xls, .csv (1 ligne par élément, plusieurs lignes possibles pour le même module)
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Errors */}
                    {(parseError || serverError) && (
                        <div className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300">
                            <FaExclamationTriangle className="h-4 w-4 shrink-0" />
                            <span>{parseError || serverError}</span>
                        </div>
                    )}

                    {/* Preview & Mode */}
                    {parsedRows.length > 0 && (
                        <div className="space-y-3">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                        {summary.totalRows} ligne(s)
                                    </span>
                                    <span className="rounded-lg bg-amber-100 px-2.5 py-1 font-semibold text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                                        {summary.uniqueModules} module(s)
                                    </span>
                                    <span className="rounded-lg bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
                                        {summary.elementsCount} élément(s)
                                    </span>
                                    {summary.invalidCount > 0 ? (
                                        <span className="rounded-lg bg-rose-100 px-2.5 py-1 font-semibold text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                                            {summary.invalidCount} erreur(s) à corriger
                                        </span>
                                    ) : (
                                        <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
                                            <FaCheckCircle className="h-3 w-3" /> Prêt à importer
                                        </span>
                                    )}
                                </div>

                                <select
                                    value={mode}
                                    onChange={(e) => setMode(e.target.value)}
                                    className="rounded-xl border-slate-300 text-xs font-medium shadow-xs focus:border-blue-500 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                                >
                                    <option value="upsert">Mettre à jour si le code module existe</option>
                                    <option value="create_only">Ignorer les modules déjà existants</option>
                                </select>
                            </div>

                            {/* Preview Table */}
                            <div className="max-h-64 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800">
                                <table className="w-full text-left text-xs">
                                    <thead className="sticky top-0 border-b border-slate-200 bg-slate-100 text-[11px] font-semibold uppercase text-slate-600 dark:border-slate-800 dark:bg-slate-800 dark:text-slate-300">
                                        <tr>
                                            <th className="px-3 py-2">Ligne</th>
                                            <th className="px-3 py-2">Statut</th>
                                            <th className="px-3 py-2">Code Module</th>
                                            <th className="px-3 py-2">Nom Module</th>
                                            <th className="px-3 py-2">Nature / Q</th>
                                            <th className="px-3 py-2">Coeff</th>
                                            <th className="px-3 py-2">Élément</th>
                                            <th className="px-3 py-2">Type / Coeff</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {parsedRows.map((row) => (
                                            <tr
                                                key={row.rowNumber}
                                                className={
                                                    row.isValid
                                                        ? 'bg-white dark:bg-slate-900'
                                                        : 'bg-rose-50/70 dark:bg-rose-950/30'
                                                }
                                            >
                                                <td className="px-3 py-2 font-mono text-slate-500">{row.rowNumber}</td>
                                                <td className="px-3 py-2">
                                                    {row.isValid ? (
                                                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-600 dark:text-emerald-400">
                                                            <FaCheckCircle className="h-3 w-3" /> OK
                                                        </span>
                                                    ) : (
                                                        <span className="font-semibold text-rose-600 dark:text-rose-400">
                                                            {row.errors.join(', ')}
                                                        </span>
                                                    )}
                                                </td>
                                                <td className="px-3 py-2 font-mono font-semibold text-blue-600 dark:text-blue-400">
                                                    {row.code_module || '—'}
                                                </td>
                                                <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-200">
                                                    {row.nom_module || '—'}
                                                </td>
                                                <td className="px-3 py-2 text-slate-600 dark:text-slate-400">
                                                    {row.nature} · Q{row.quadrimestre}
                                                </td>
                                                <td className="px-3 py-2 text-slate-700 dark:text-slate-300">
                                                    {Number.isNaN(row.coefficient_module) ? 'Err' : row.coefficient_module}
                                                </td>
                                                <td className="px-3 py-2 text-slate-800 dark:text-slate-200">
                                                    {row.nom_element || <span className="italic text-slate-400">Aucun</span>}
                                                </td>
                                                <td className="px-3 py-2 text-slate-600 dark:text-slate-400">
                                                    {row.nom_element
                                                        ? `${row.type_element} (${Number.isNaN(row.coefficient_element) ? 'Err' : row.coefficient_element})`
                                                        : '—'}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-end gap-3 border-t border-slate-100 px-6 py-4 dark:border-slate-800">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={submitting}
                        className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                        Annuler
                    </button>
                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={submitting || summary.validCount === 0 || summary.invalidCount > 0}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <FaFileExcel className="h-4 w-4" />
                        <span>
                            {submitting
                                ? 'Importation en cours...'
                                : `Importer ${summary.uniqueModules} module(s) & ${summary.elementsCount} élément(s)`}
                        </span>
                    </button>
                </div>
            </section>
        </div>
    );
}
