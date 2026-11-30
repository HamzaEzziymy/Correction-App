import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';
import {
    FaCheckCircle,
    FaDownload,
    FaFileExcel,
    FaTimes,
    FaArrowUp,
    FaArrowDown,
    FaEye,
    FaEyeSlash,
} from 'react-icons/fa';

// Définition de tous les champs disponibles pour l'export
const AVAILABLE_FIELDS = [
    // Champs du module
    { key: 'code_module', label: 'Code Module', category: 'Module', defaultVisible: true },
    { key: 'nom_module', label: 'Nom Module', category: 'Module', defaultVisible: true },
    { key: 'abreviation_module', label: 'Abréviation Module', category: 'Module', defaultVisible: true },
    { key: 'nature', label: 'Nature', category: 'Module', defaultVisible: true },
    { key: 'quadrimestre', label: 'Quadrimestre', category: 'Module', defaultVisible: true },
    { key: 'coefficient_module', label: 'Coefficient Module', category: 'Module', defaultVisible: true },
    { key: 'seuil_validation', label: 'Seuil Validation Module', category: 'Module', defaultVisible: true },
    { key: 'credits_requis', label: 'Crédits Requis', category: 'Module', defaultVisible: false },
    { key: 'description', label: 'Description Module', category: 'Module', defaultVisible: false },
    
    // Champs du semestre
    { key: 'code_semestre', label: 'Code Semestre', category: 'Semestre', defaultVisible: true },
    { key: 'nom_semestre', label: 'Nom Semestre', category: 'Semestre', defaultVisible: false },
    
    // Champs du niveau
    { key: 'code_niveau', label: 'Code Niveau', category: 'Niveau', defaultVisible: false },
    { key: 'nom_niveau', label: 'Nom Niveau', category: 'Niveau', defaultVisible: false },
    
    // Champs de la filière
    { key: 'nom_filiere', label: 'Nom Filière', category: 'Filière', defaultVisible: false },
    { key: 'code_filiere', label: 'Code Filière', category: 'Filière', defaultVisible: false },
    
    // Champs des éléments
    { key: 'nom_element', label: 'Nom Élément', category: 'Élément', defaultVisible: true },
    { key: 'type_element', label: 'Type Élément', category: 'Élément', defaultVisible: true },
    { key: 'coefficient_element', label: 'Coefficient Élément', category: 'Élément', defaultVisible: true },
    { key: 'seuil_element', label: 'Seuil Validation Élément', category: 'Élément', defaultVisible: false },
    { key: 'est_obligatoire', label: 'Est Obligatoire', category: 'Élément', defaultVisible: false },
];

export default function ExcelExportModal({ modules, onClose }) {
    // État pour les champs sélectionnés (avec ordre)
    const [selectedFields, setSelectedFields] = useState(() =>
        AVAILABLE_FIELDS.filter((f) => f.defaultVisible).map((f) => f.key)
    );

    const [exportMode, setExportMode] = useState('with_elements'); // 'with_elements' | 'modules_only' | 'elements_only'
    const [includeEmptyRows, setIncludeEmptyRows] = useState(false);

    // Regrouper les champs par catégorie
    const fieldsByCategory = useMemo(() => {
        const grouped = {};
        AVAILABLE_FIELDS.forEach((field) => {
            if (!grouped[field.category]) {
                grouped[field.category] = [];
            }
            grouped[field.category].push(field);
        });
        return grouped;
    }, []);

    // Obtenir la liste des champs dans l'ordre sélectionné
    const orderedFields = useMemo(() => {
        return selectedFields
            .map((key) => AVAILABLE_FIELDS.find((f) => f.key === key))
            .filter(Boolean);
    }, [selectedFields]);

    // Toggle la sélection d'un champ
    const toggleField = (key) => {
        setSelectedFields((prev) => {
            if (prev.includes(key)) {
                return prev.filter((k) => k !== key);
            } else {
                return [...prev, key];
            }
        });
    };

    // Déplacer un champ vers le haut
    const moveUp = (index) => {
        if (index === 0) return;
        const newFields = [...selectedFields];
        [newFields[index - 1], newFields[index]] = [newFields[index], newFields[index - 1]];
        setSelectedFields(newFields);
    };

    // Déplacer un champ vers le bas
    const moveDown = (index) => {
        if (index === selectedFields.length - 1) return;
        const newFields = [...selectedFields];
        [newFields[index], newFields[index + 1]] = [newFields[index + 1], newFields[index]];
        setSelectedFields(newFields);
    };

    // Sélectionner tous les champs d'une catégorie
    const selectCategory = (category) => {
        const categoryFields = AVAILABLE_FIELDS.filter((f) => f.category === category);
        const categoryKeys = categoryFields.map((f) => f.key);
        const allSelected = categoryKeys.every((key) => selectedFields.includes(key));

        if (allSelected) {
            // Désélectionner tous
            setSelectedFields((prev) => prev.filter((key) => !categoryKeys.includes(key)));
        } else {
            // Sélectionner tous
            const newKeys = categoryKeys.filter((key) => !selectedFields.includes(key));
            setSelectedFields((prev) => [...prev, ...newKeys]);
        }
    };

    // Préparer les données pour l'export
    const prepareExportData = () => {
        const rows = [];

        modules.forEach((module) => {
            const elements = module.elements || [];
            const semestre = module.semestre;
            const niveau = semestre?.niveau;
            const filiere = niveau?.filiere;

            if (exportMode === 'modules_only') {
                // Export uniquement les modules (1 ligne par module)
                const row = {};
                orderedFields.forEach((field) => {
                    row[field.label] = extractFieldValue(field.key, module, null, semestre, niveau, filiere);
                });
                rows.push(row);
            } else if (exportMode === 'elements_only' && elements.length > 0) {
                // Export uniquement les éléments
                elements.forEach((element) => {
                    const row = {};
                    orderedFields.forEach((field) => {
                        row[field.label] = extractFieldValue(field.key, module, element, semestre, niveau, filiere);
                    });
                    rows.push(row);
                });
            } else {
                // Export avec éléments (mode par défaut)
                if (elements.length > 0) {
                    elements.forEach((element) => {
                        const row = {};
                        orderedFields.forEach((field) => {
                            row[field.label] = extractFieldValue(field.key, module, element, semestre, niveau, filiere);
                        });
                        rows.push(row);
                    });
                } else if (includeEmptyRows) {
                    // Module sans élément
                    const row = {};
                    orderedFields.forEach((field) => {
                        row[field.label] = extractFieldValue(field.key, module, null, semestre, niveau, filiere);
                    });
                    rows.push(row);
                }
            }
        });

        return rows;
    };

    // Extraire la valeur d'un champ
    const extractFieldValue = (key, module, element, semestre, niveau, filiere) => {
        switch (key) {
            // Champs module
            case 'code_module':
                return module.code_module || '';
            case 'nom_module':
                return module.nom_module || '';
            case 'abreviation_module':
                return module.abreviation_module || '';
            case 'nature':
                return module.nature || '';
            case 'quadrimestre':
                return module.quadrimestre || '';
            case 'coefficient_module':
                return module.coefficient_module || '';
            case 'seuil_validation':
                return module.seuil_validation || '';
            case 'credits_requis':
                return module.credits_requis || '';
            case 'description':
                return module.description || '';

            // Champs semestre
            case 'code_semestre':
                return semestre?.code_semestre || '';
            case 'nom_semestre':
                return semestre?.nom_semestre || '';

            // Champs niveau
            case 'code_niveau':
                return niveau?.code_niveau || '';
            case 'nom_niveau':
                return niveau?.nom_niveau || '';

            // Champs filière
            case 'nom_filiere':
                return filiere?.nom_filiere || '';
            case 'code_filiere':
                return filiere?.code_filiere || '';

            // Champs élément
            case 'nom_element':
                return element?.nom_element || '';
            case 'type_element':
                return element?.type_element || '';
            case 'coefficient_element':
                return element?.coefficient_element || '';
            case 'seuil_element':
                return element?.seuil_validation || '';
            case 'est_obligatoire':
                return element?.est_obligatoire ? 'Oui' : element?.est_obligatoire === false ? 'Non' : '';

            default:
                return '';
        }
    };

    // Exporter vers Excel
    const handleExport = () => {
        const data = prepareExportData();

        if (data.length === 0) {
            alert('Aucune donnée à exporter avec les critères sélectionnés.');
            return;
        }

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Modules_Elements');

        const filename = `export_modules_${new Date().toISOString().split('T')[0]}.xlsx`;
        XLSX.writeFile(workbook, filename);

        onClose();
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
            role="presentation"
            onMouseDown={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="excel-export-title"
                className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
            >
                {/* Header */}
                <div className="flex items-start justify-between gap-4 border-b border-slate-100 px-6 py-4 dark:border-slate-800">
                    <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            <FaFileExcel className="h-5 w-5" />
                        </span>
                        <div>
                            <h2
                                id="excel-export-title"
                                className="text-lg font-bold text-slate-900 dark:text-white"
                            >
                                Exporter vers Excel
                            </h2>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                                Personnalisez les colonnes et l'ordre d'export
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                        aria-label="Fermer"
                    >
                        <FaTimes className="h-4 w-4" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex flex-1 overflow-hidden">
                    {/* Left Panel - Available Fields */}
                    <div className="w-1/2 overflow-y-auto border-r border-slate-200 p-6 dark:border-slate-800">
                        <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                            Champs Disponibles
                        </h3>

                        <div className="space-y-4">
                            {Object.entries(fieldsByCategory).map(([category, fields]) => {
                                const allSelected = fields.every((f) => selectedFields.includes(f.key));
                                const someSelected = fields.some((f) => selectedFields.includes(f.key));

                                return (
                                    <div key={category} className="rounded-xl border border-slate-200 bg-slate-50/50 p-3 dark:border-slate-700 dark:bg-slate-800/40">
                                        <button
                                            type="button"
                                            onClick={() => selectCategory(category)}
                                            className="mb-2 flex w-full items-center justify-between text-xs font-semibold uppercase tracking-wide text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                                        >
                                            <span>{category}</span>
                                            <span className="text-[10px]">
                                                {allSelected ? 'Tout désélectionner' : 'Tout sélectionner'}
                                            </span>
                                        </button>

                                        <div className="space-y-1">
                                            {fields.map((field) => {
                                                const isSelected = selectedFields.includes(field.key);
                                                return (
                                                    <button
                                                        key={field.key}
                                                        type="button"
                                                        onClick={() => toggleField(field.key)}
                                                        className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm transition ${
                                                            isSelected
                                                                ? 'bg-blue-100 text-blue-900 dark:bg-blue-950/60 dark:text-blue-200'
                                                                : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                                                        }`}
                                                    >
                                                        <span>{field.label}</span>
                                                        {isSelected ? (
                                                            <FaEye className="h-3.5 w-3.5" />
                                                        ) : (
                                                            <FaEyeSlash className="h-3.5 w-3.5 opacity-50" />
                                                        )}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right Panel - Selected Fields Order */}
                    <div className="w-1/2 overflow-y-auto p-6">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-sm font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300">
                                Ordre d'Export
                            </h3>
                            <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                {selectedFields.length} colonnes
                            </span>
                        </div>

                        {orderedFields.length === 0 ? (
                            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 py-12 text-center dark:border-slate-700">
                                <FaFileExcel className="mb-3 h-12 w-12 text-slate-300 dark:text-slate-600" />
                                <p className="text-sm text-slate-500 dark:text-slate-400">
                                    Sélectionnez des champs à exporter
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-2">
                                {orderedFields.map((field, index) => (
                                    <div
                                        key={field.key}
                                        className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
                                    >
                                        <div className="flex flex-col gap-1">
                                            <button
                                                type="button"
                                                onClick={() => moveUp(index)}
                                                disabled={index === 0}
                                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                title="Déplacer vers le haut"
                                            >
                                                <FaArrowUp className="h-3 w-3" />
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => moveDown(index)}
                                                disabled={index === orderedFields.length - 1}
                                                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-30 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                                                title="Déplacer vers le bas"
                                            >
                                                <FaArrowDown className="h-3 w-3" />
                                            </button>
                                        </div>

                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <span className="flex h-6 w-6 items-center justify-center rounded bg-slate-100 text-xs font-bold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                                    {index + 1}
                                                </span>
                                                <span className="text-sm font-medium text-slate-900 dark:text-white">
                                                    {field.label}
                                                </span>
                                            </div>
                                            <span className="ml-8 text-xs text-slate-500 dark:text-slate-400">
                                                {field.category}
                                            </span>
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => toggleField(field.key)}
                                            className="rounded-lg p-2 text-slate-400 hover:bg-rose-100 hover:text-rose-600 dark:hover:bg-rose-950/50 dark:hover:text-rose-400"
                                            title="Retirer"
                                        >
                                            <FaTimes className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="border-t border-slate-100 px-6 py-4 dark:border-slate-800">
                    {/* Export Options */}
                    <div className="mb-4 space-y-3">
                        <div>
                            <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                                Mode d'export
                            </label>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => setExportMode('with_elements')}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                        exportMode === 'with_elements'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    Modules avec éléments
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setExportMode('modules_only')}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                        exportMode === 'modules_only'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    Modules uniquement
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setExportMode('elements_only')}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                        exportMode === 'elements_only'
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                                    }`}
                                >
                                    Éléments uniquement
                                </button>
                            </div>
                        </div>

                        {exportMode === 'with_elements' && (
                            <label className="flex items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    checked={includeEmptyRows}
                                    onChange={(e) => setIncludeEmptyRows(e.target.checked)}
                                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 dark:border-slate-700"
                                />
                                <span className="text-slate-700 dark:text-slate-300">
                                    Inclure les modules sans éléments
                                </span>
                            </label>
                        )}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            {modules.length} module(s) • ~{prepareExportData().length} ligne(s) à exporter
                        </p>
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                Annuler
                            </button>
                            <button
                                type="button"
                                onClick={handleExport}
                                disabled={selectedFields.length === 0}
                                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700 focus:outline-hidden focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <FaDownload className="h-3.5 w-3.5" />
                                <span>Exporter {prepareExportData().length} ligne(s)</span>
                            </button>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
