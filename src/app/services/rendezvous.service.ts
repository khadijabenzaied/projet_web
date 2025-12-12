import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { MedecinsService } from './medecins.service';

export interface RendezVous {
  id: number;
  medecinId: number;
  patientName: string;
  date: string;
  status?: 'active' | 'annule';
}

export interface RendezVousWithMedecin extends RendezVous {
  medecinName: string;
}

@Injectable({ providedIn: 'root' })
export class RendezVousService {
  private rdvs: RendezVous[] = [];
  private rdvs$ = new BehaviorSubject<RendezVous[]>([...this.rdvs]);

  constructor(private medService: MedecinsService) {}

  /** Observable liste RDVs */
  list(): Observable<RendezVous[]> {
    return this.rdvs$.asObservable();
  }

  /** Ajouter un RDV */
  add(r: RendezVous) {
    const newRdv: RendezVous = { ...r, id: Date.now(), status: 'active' };
    this.rdvs.push(newRdv);
    this.rdvs$.next([...this.rdvs]);
  }

  /** Modifier un RDV */
  update(r: RendezVous) {
    this.rdvs = this.rdvs.map(x => x.id === r.id ? r : x);
    this.rdvs$.next([...this.rdvs]);
  }

  /** Annuler un RDV */
  annuler(id: number) {
    const r = this.rdvs.find(x => x.id === id);
    if (r) {
      r.status = 'annule';
      this.rdvs$.next([...this.rdvs]);
    }
  }

  /** Obtenir nom du médecin */
  private getMedecinName(id: number): string {
    const m = this.medService.getAll().find(x => x.id === id);
    return m ? `${m.nom} — ${m.specialite}` : 'Inconnu';
  }

  /** Rechercher RDV par patient, médecin ou date */
  search(term: string): RendezVousWithMedecin[] {
    const t = term.trim().toLowerCase();
    return this.rdvs.map(r => ({
      ...r,
      medecinName: this.getMedecinName(r.medecinId)
    })).filter(r =>
      r.patientName.toLowerCase().includes(t) ||
      r.medecinName.toLowerCase().includes(t) ||
      r.date.toLowerCase().includes(t)
    );
  }
}
