import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Consultation } from '../shared/types/types';

@Injectable({ providedIn: 'root' })
export class ConsultationService {
  private consultations: Consultation[] = [
    { 
      id: 1, 
      medecinId: 2, 
      patientName: 'Mohamed',
      date: '2024-01-15',
      notes: 'Suivi tension'
    },
    { 
      id: 2, 
      medecinId: 2, 
      patientName: 'Ines',
      date: '2024-01-20',
      notes: 'Vaccination'
    }
  ];

  private consultations$ = new BehaviorSubject<Consultation[]>([...this.consultations]);

  list(): Observable<Consultation[]> {
    return this.consultations$.asObservable();
  }

  add(c: Consultation): void {
    const newConsult = { ...c, id: Date.now() };
    this.consultations.push(newConsult);
    this.consultations$.next([...this.consultations]);
  }

  update(c: Consultation): void {
    this.consultations = this.consultations.map(x => x.id === c.id ? c : x);
    this.consultations$.next([...this.consultations]);
  }

  delete(id: number): void {
    this.consultations = this.consultations.filter(c => c.id !== id);
    this.consultations$.next([...this.consultations]);
  }

  getByMedecin(medecinId: number): Consultation[] {
    return this.consultations.filter(c => c.medecinId === medecinId);
  }
}