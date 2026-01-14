import { createContext, useContext, useState, ReactNode, useEffect } from "react";

export interface Dossier {
  id: string;
  naam: string;
  adres: string;
  email: string;
  telefoon: string;
  type: "Label C" | "Maatwerkadvies" | "Label A" | "BENG";
  status: "Nieuw" | "In behandeling" | "Gepland" | "Uitgevoerd" | "Afgerond";
  datum: string;
  tijd?: string;
  medewerker?: string;
  opmerkingen?: string;
  documenten?: string[]; // Voor de documenten upload
}

interface DossierContextType {
  dossiers: Dossier[];
  addDossier: (dossier: Omit<Dossier, "id" | "status" | "datum">) => void;
  updateDossierStatus: (id: string, status: Dossier["status"], appointmentData?: { datum?: string; tijd?: string; medewerker?: string; opmerkingen?: string; documenten?: string[] }) => void;
  deleteDossier: (id: string) => void;
}

const DossierContext = createContext<DossierContextType | undefined>(undefined);

export function DossierProvider({ children }: { children: ReactNode }) {
  const [dossiers, setDossiers] = useState<Dossier[]>(() => {
    const saved = localStorage.getItem("crm_dossiers");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("crm_dossiers", JSON.stringify(dossiers));
  }, [dossiers]);

  const addDossier = (data: Omit<Dossier, "id" | "status" | "datum">) => {
    // Automatische medewerker koppeling op basis van locatie
    const medewerkers = JSON.parse(localStorage.getItem("crm_users") || "[]")
      .filter((u: any) => u.role === "inspecteur" && u.approved && u.locatie);
    
    let gekoppeldeMedewerker = "";
    if (medewerkers.length > 0 && data.adres) {
      const adresMatch = data.adres.toLowerCase();
      const dichtstbijzijnde = medewerkers.find((m: any) => 
        adresMatch.includes(m.locatie.toLowerCase())
      ) || medewerkers[0];
      gekoppeldeMedewerker = dichtstbijzijnde.naam;
    }

    const newDossier: Dossier = {
      ...data,
      id: Math.random().toString(36).substr(2, 9),
      status: "Nieuw",
      datum: new Date().toISOString().split('T')[0], // Gebruik ISO datum voor betere filtering
      medewerker: gekoppeldeMedewerker,
      documenten: [],
    };
    setDossiers((prev) => [newDossier, ...prev]);
  };

  const updateDossierStatus = (id: string, status: Dossier["status"], data?: any) => {
    setDossiers((prev) =>
      prev.map((d) => (d.id === id ? { ...d, status, ...data } : d))
    );
  };

  const deleteDossier = (id: string) => {
    setDossiers((prev) => prev.filter((d) => d.id !== id));
  };

  return (
    <DossierContext.Provider value={{ dossiers, addDossier, updateDossierStatus, deleteDossier }}>
      {children}
    </DossierContext.Provider>
  );
}

export function useDossiers() {
  const context = useContext(DossierContext);
  if (!context) {
    throw new Error("useDossiers must be used within a DossierProvider");
  }
  return context;
}