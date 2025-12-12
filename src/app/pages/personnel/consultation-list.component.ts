// src/app/pages/personnel/consultation-list.component.ts
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConsultationService } from '../../services/consultation.service';
import { Consultation, Medecin } from '../../shared/types/types';

@Component({
  selector: 'app-consultation-list',
  standalone: true,
  templateUrl: './consultation-list.component.html',
  styleUrls: ['./consultation-list.component.css'],
  imports: [CommonModule, FormsModule]
})
export class ConsultationListComponent implements OnInit {
  private service = inject(ConsultationService);

  consultations: Consultation[] = [];
  filteredList: Consultation[] = [];

  loading = true;
  error = '';

  searchTerm = '';
  
  // Médecins locaux
  medecins: Medecin[] = [
    { id: 1, nom: 'Dr. Ali' },
    { id: 2, nom: 'Dr. Fatma' }
  ];

  ngOnInit() {
    this.service.list().subscribe({
      next: (data: any) => {
        this.consultations = data;
        this.filteredList = data;
        this.loading = false;
      },
      error: (err: any) => {
        this.error = err.message;
        this.loading = false;
      }
    });
  }

  applySearch() {
    const t = this.searchTerm.trim().toLowerCase();

    if (!t) {
      this.filteredList = this.consultations;
      return;
    }

    this.filteredList = this.consultations.filter((c: Consultation) =>
      c.patientName.toLowerCase().includes(t) ||
      c.date.toLowerCase().includes(t) ||
      (this.medecins.find((m: Medecin) => m.id === c.medecinId)?.nom.toLowerCase() || '').includes(t)
    );
  }

  medecinName(id: number) {
    return this.medecins.find((m: Medecin) => m.id === id)?.nom || '—';
  }
}