import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface Patient {
  id: number;
  nom: string;
  phone?: string;
  email?: string;
}

@Injectable({ providedIn: 'root' })
export class PatientsService {
  private patients: Patient[] = [
    { id: 1, nom: 'Maher Salem', phone: '22223333', email: 'maher@test.com' },
    { id: 2, nom: 'Rania Hach', phone: '55667788', email: 'rania@test.com' }
  ];

  private patients$ = new BehaviorSubject<Patient[]>([...this.patients]);

  /** Retourne un Observable de tous les patients */
  list(): Observable<Patient[]> {
    return this.patients$.asObservable();
  }

  /** Recherche par nom ou email */
  search(term: string): Patient[] {
    const t = term.trim().toLowerCase();
    if (!t) return [...this.patients];
    return this.patients.filter(p =>
      p.nom.toLowerCase().includes(t) ||
      (p.email?.toLowerCase().includes(t) ?? false)
    );
  }

  /** Ajouter un patient */
  add(patient: Patient): void {
    const newPatient = { ...patient, id: Date.now() };
    this.patients.unshift(newPatient);
    this.patients$.next([...this.patients]);
  }

  /** Mettre à jour un patient existant */
  update(updated: Patient): void {
    this.patients = this.patients.map(p => p.id === updated.id ? updated : p);
    this.patients$.next([...this.patients]);
  }

  /** Supprimer un patient */
  delete(id: number): void {
    this.patients = this.patients.filter(p => p.id !== id);
    this.patients$.next([...this.patients]);
  }

  /** Retourne tous les patients sous forme de tableau (pour accès direct dans le composant) */
  all(): Patient[] {
    return [...this.patients];
  }
}
