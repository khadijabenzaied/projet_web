export interface Consultation {
  id: number;
  medecinId: number;
  patientName: string;
  date: string;
  notes?: string;
}

export interface Medecin {
  id: number;
  nom: string;
}
