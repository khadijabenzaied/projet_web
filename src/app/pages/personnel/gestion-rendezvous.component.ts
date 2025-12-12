import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { MedecinsService, Medecin } from '../../services/medecins.service';
import { RendezVousService, RendezVous, RendezVousWithMedecin } from '../../services/rendezvous.service';

@Component({
  selector: 'app-gestion-rendezvous',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-rendezvous.component.html',
  styleUrls: ['./gestion-rendezvous.component.css']
})
export class GestionRendezvousComponent implements OnInit {
  private medService = inject(MedecinsService);
  private rdvService = inject(RendezVousService);

  medecins: Medecin[] = [];
  rdvs: RendezVousWithMedecin[] = [];
  search = '';
  patientName = '';
  date = '';
  selectedMedecinId: number | null = null;

  ngOnInit() {
    this.medecins = this.medService.getAll();
    this.rdvService.list().subscribe(data => this.rdvs = this.mapWithMedecin(data));
  }

  /** Filtrer la liste selon recherche */
  filtered(): RendezVousWithMedecin[] {
    const t = this.search.trim().toLowerCase();
    return this.mapWithMedecin(this.rdvs).filter(r =>
      r.patientName.toLowerCase().includes(t) ||
      r.medecinName.toLowerCase().includes(t) ||
      r.date.toLowerCase().includes(t)
    );
  }

  /** Mapper les RDVs avec le nom du médecin */
  private mapWithMedecin(rdvs: RendezVous[]): RendezVousWithMedecin[] {
    return rdvs.map(r => ({
      ...r,
      medecinName: this.getMedecinName(r.medecinId)
    }));
  }

  private getMedecinName(id: number): string {
    const m = this.medecins.find(x => x.id === id);
    return m ? `${m.nom} — ${m.specialite}` : 'Inconnu';
  }

  /** Sélection d'un médecin */
  onSelectMedecin(event: Event) {
    const target = event.target as HTMLSelectElement;
    const med = this.medecins.find(m => m.nom === target.value);
    this.selectedMedecinId = med ? med.id : null;
  }

  /** Ajouter un RDV */
  addRdv(form: NgForm) {
    if (!this.selectedMedecinId || !this.patientName || !this.date) return;

    this.rdvService.add({
      id: Date.now(),
      medecinId: this.selectedMedecinId,
      patientName: this.patientName,
      date: this.date,
      status: 'active'
    });

    form.resetForm();
    this.selectedMedecinId = null;
  }

  /** Annuler un RDV */
  annuler(id: number) {
    this.rdvService.annuler(id);
  }
}