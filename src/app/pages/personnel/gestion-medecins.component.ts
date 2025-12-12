import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MedecinsService, Medecin } from '../../services/medecins.service';

@Component({
  selector: 'app-gestion-medecins',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './gestion-medecins.component.html',
  styleUrls: ['./gestion-medecins.component.css']
})
export class GestionMedecinsComponent implements OnInit {
  private medService = inject(MedecinsService);

  medecins: Medecin[] = [];
  search = '';
  editing: Medecin | null = null;
  form!: FormGroup;

  constructor(private fb: FormBuilder) {}

  ngOnInit() {
    this.medService.list().subscribe(data => this.medecins = data);
  }

  /** Liste filtrée selon la recherche */
  filtered(): Medecin[] {
    return this.medService.search(this.search);
  }

  /** Ouvrir modal ajout */
  openAdd() {
    this.editing = { id: 0, nom: '', specialite: '' };
    this.initForm(this.editing);
  }

  /** Modifier un médecin */
  edit(m: Medecin) {
    this.editing = { ...m };
    this.initForm(this.editing);
  }

  /** Initialisation formulaire réactif */
  private initForm(m: Medecin) {
    this.form = this.fb.group({
      nom: [m.nom, Validators.required],
      specialite: [m.specialite, Validators.required]
    });
  }

  /** Sauvegarder ajout ou modification */
  save() {
    if (!this.editing || this.form.invalid) return;

    const data: Medecin = { ...this.editing, ...this.form.value };

    if (this.editing.id === 0) {
      this.medService.add(data);
    } else {
      this.medService.update(data);
    }

    this.editing = null;
  }

  /** Fermer modal */
  close() {
    this.editing = null;
  }

  /** Supprimer un médecin */
  deleteMedecin(id: number) {
    this.medService.delete(id);
  }
}