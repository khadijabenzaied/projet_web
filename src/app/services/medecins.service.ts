import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Medecin {
  id: number;
  nom: string;
  specialite: string;
}

@Injectable({ providedIn: 'root' })
export class MedecinsService {
  private medecins: Medecin[] = [
    { id: 1, nom: 'Dr. Maher Salem', specialite: 'Cardiologie' },
    { id: 2, nom: 'Dr. Rania Hach', specialite: 'Neurologie' }
  ];

  private medecins$ = new BehaviorSubject<Medecin[]>([...this.medecins]);

  /** Obtenir tous les médecins */
  getAll(): Medecin[] {
    return [...this.medecins];
  }

  /** Observable liste médecins */
  list(): Observable<Medecin[]> {
    return this.medecins$.asObservable();
  }

  /** Ajouter un médecin */
  add(m: Medecin) {
    const newMed = { ...m, id: Date.now() };
    this.medecins.push(newMed);
    this.medecins$.next([...this.medecins]);
  }

  /** Modifier un médecin */
  update(updated: Medecin) {
    this.medecins = this.medecins.map(m => m.id === updated.id ? updated : m);
    this.medecins$.next([...this.medecins]);
  }

  /** Supprimer un médecin */
  delete(id: number) {
    this.medecins = this.medecins.filter(m => m.id !== id);
    this.medecins$.next([...this.medecins]);
  }

  /** Rechercher médecin par nom ou spécialité */
  search(term: string): Medecin[] {
    const t = term.trim().toLowerCase();
    if (!t) return [...this.medecins];
    return this.medecins.filter(m =>
      m.nom.toLowerCase().includes(t) ||
      m.specialite.toLowerCase().includes(t)
    );
  }
}
