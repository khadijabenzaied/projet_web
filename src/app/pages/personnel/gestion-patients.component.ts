import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PatientsService, Patient } from '../../services/patients.service';

@Component({
  selector: 'app-gestion-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './gestion-patients.component.html',
  styleUrls: ['./gestion-patients.component.css']
})
export class GestionPatientsComponent implements OnInit {
  private patientService = inject(PatientsService);

  patients: Patient[] = [];
  search = '';
  editing: Patient | null = null;
  form!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.patientService.list().subscribe(data => this.patients = data);
  }

  /** Liste filtrée selon la recherche */
  filtered(): Patient[] {
    return this.patientService.search(this.search);
  }

  /** Ouvrir modal ajout */
  openAdd() {
    this.editing = { id: 0, nom: '', phone: '', email: '' };
    this.initForm(this.editing);
  }

  /** Modifier un patient */
  edit(p: Patient) {
    this.editing = { ...p };
    this.initForm(this.editing);
  }

  /** Initialisation formulaire réactif */
  private initForm(p: Patient) {
    this.form = this.fb.group({
      nom: [p.nom, Validators.required],
      phone: [p.phone],
      email: [p.email, Validators.email]
    });
  }

  /** Sauvegarder ajout ou modification */
  save() {
    if (!this.editing || this.form.invalid) return;

    const data: Patient = { ...this.editing, ...this.form.value };

    if (this.editing.id === 0) {
      this.patientService.add(data);
    } else {
      this.patientService.update(data);
    }

    this.editing = null;
  }

  /** Fermer modal */
  close() {
    this.editing = null;
  }

  /** Supprimer un patient */
  deletePatient(id: number) {
    this.patientService.delete(id);
  }
}