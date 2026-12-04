import { createContext, useContext, useState, useEffect } from 'react';

const KEY = 'global_filiere_filter';

const FiliereFilterContext = createContext({
    selectedFiliere: null,   // id_filiere (number) or null = "all"
    setSelectedFiliere: () => {},
});

export function FiliereFilterProvider({ children }) {
    const [selectedFiliere, setSelectedFiliereState] = useState(() => {
        try {
            const stored = localStorage.getItem(KEY);
            return stored ? parseInt(stored, 10) : null;
        } catch {
            return null;
        }
    });

    const setSelectedFiliere = (id) => {
        setSelectedFiliereState(id);
        try {
            if (id == null) localStorage.removeItem(KEY);
            else localStorage.setItem(KEY, String(id));
        } catch {}
    };

    return (
        <FiliereFilterContext.Provider value={{ selectedFiliere, setSelectedFiliere }}>
            {children}
        </FiliereFilterContext.Provider>
    );
}

export function useFiliereFilter() {
    return useContext(FiliereFilterContext);
}
