// src/app/pages/medecin/medecin-consultations.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { ConsultationService } from '../../services/consultation.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-medecin-consultations',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './medecin-consultations.component.html',
  styleUrls: ['./medecin-consultations.component.css']
})
export class MedecinConsultationsComponent implements OnInit {
  private consultationService = inject(ConsultationService);
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);

  consultations: any[] = [];
  filteredConsultations: any[] = [];
  showAddForm = false;
  searchTerm = '';

  consultationForm: FormGroup = this.fb.group({
    patientName: ['', [Validators.required, Validators.minLength(2)]],
    date: [new Date().toISOString().split('T')[0], Validators.required],
    notes: ['', [Validators.required, Validators.minLength(10)]]
  });

  ngOnInit() {
    this.loadConsultations();
  }

  private loadConsultations(): void {
    const user = this.authService.getCurrentUser();
    if (!user) {
      // si pas connecté, laisser vide
      this.consultations = [];
      this.filteredConsultations = [];
      return;
    }

    this.consultationService.list().subscribe(data => {
      // Filtrer pour n'afficher que les consultations du médecin connecté
      this.consultations = data.filter((c: any) => c.medecinId === user.id);
      this.filteredConsultations = [...this.consultations];
    });
  }

  applySearch(): void {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredConsultations = [...this.consultations];
      return;
    }

    this.filteredConsultations = this.consultations.filter((c: any) =>
      (c.notes?.toLowerCase().includes(term) || false) ||
      c.patientName.toLowerCase().includes(term) ||
      c.date.toLowerCase().includes(term)
    );
  }

  toggleAddForm(): void {
    this.showAddForm = !this.showAddForm;
  }

  createConsultation(): void {
    if (this.consultationForm.invalid) return;

    const formData = this.consultationForm.value;
    const newConsultation = {
      id: Date.now(), // Ajouter l'ID manquant
      medecinId: this.authService.getCurrentUser()?.id ?? 0, // ID du médecin connecté
      patientName: formData.patientName,
      date: formData.date,
      notes: formData.notes
    };

    this.consultationService.add(newConsultation);
    this.loadConsultations();
    this.showAddForm = false;
    this.consultationForm.reset();
  }

  deleteConsultation(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer cette consultation ?')) {
      this.consultationService.delete(id);
      this.loadConsultations();
    }
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }
}