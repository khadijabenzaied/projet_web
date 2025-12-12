import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService, Role } from '../../services/auth.service';

interface DashboardCard {
  id: number;
  title: string;
  description: string;
  icon: string;
  route: string;
  features: string[];
}

@Component({
  selector: 'app-medecin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './medecin-dashboard.component.html',
  styleUrls: ['./medecin-dashboard.component.css']
})
export class MedecinDashboardComponent {
  private authService = inject(AuthService);
  private router = inject(Router);
  
  currentUser = this.authService.getCurrentUser();
  
  cards: DashboardCard[] = [
    {
      id: 1,
      title: 'Mes Consultations',
      description: 'Gérer mes consultations médicales',
      icon: '/assets/img/consultation.png',
      route: '/medecin/consultations',
      features: [
        'Voir l\'historique des consultations',
        'Rechercher par patient ou date',
        'Créer une nouvelle consultation',
        'Ajouter des notes médicales'
      ]
    },
    {
      id: 2,
      title: 'Mes Rendez-vous',
      description: 'Gérer mon agenda de rendez-vous',
      icon: '/assets/img/calendar.png',
      route: '/medecin/rendezvous',
      features: [
        'Voir les rendez-vous à venir',
        'Rechercher par patient',
        'Consulter par date',
        'Gérer l\'emploi du temps'
      ]
    }
  ];

  navigateTo(route: string) {
    this.router.navigate([route]);
  }

  logout() {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}