// src/app/pages/medecin/medecin-rendezvous.component.ts
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { RendezVousService } from '../../services/rendezvous.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-medecin-rendezvous',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './medecin-rendezvous.component.html',
  styleUrls: ['./medecin-rendezvous.component.css']
})
export class MedecinRendezVousComponent implements OnInit {
  private rdvService = inject(RendezVousService);
  private authService = inject(AuthService);

  rendezVous: any[] = [];
  filteredRendezVous: any[] = [];
  searchTerm = '';

  ngOnInit() {
    this.loadRendezVous();
  }

  loadRendezVous() {
    const user = this.authService.getCurrentUser();
    if (!user) {
      this.rendezVous = [];
      this.filteredRendezVous = [];
      return;
    }

    this.rdvService.list().subscribe({
      next: (data) => {
        // Filtrer les RDV pour n'afficher que ceux du médecin connecté
        this.rendezVous = data.filter((r: any) => r.medecinId === user.id);
        this.filteredRendezVous = [...this.rendezVous];
      },
      error: (err) => console.error('Erreur chargement RDV:', err)
    });
  }

  applySearch() {
    const term = this.searchTerm.toLowerCase().trim();
    if (!term) {
      this.filteredRendezVous = [...this.rendezVous];
      return;
    }

    this.filteredRendezVous = this.rendezVous.filter((rdv: any) =>
      rdv.patientName.toLowerCase().includes(term) ||
      rdv.date.toLowerCase().includes(term)
    );
  }

  formatTime(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  formatFullDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusClass(status: string): string {
    return status === 'active' ? 'confirmed' : 'cancelled';
  }

  annulerRendezVous(id: number) {
    if (confirm('Annuler ce rendez-vous ?')) {
      this.rdvService.annuler(id);
      this.loadRendezVous();
    }
  }
}
