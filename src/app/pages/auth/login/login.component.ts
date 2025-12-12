// src/app/pages/auth/login/login.component.ts
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService, Role } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit, OnDestroy {
  loginForm: FormGroup;
  selectedRole: Role | null = null;
  error = '';
  loginAttempts = 0;
  maxAttempts = 3;
  isBlocked = false;
  blockTimeout: any;
  remainingTime = 0;
  showForm = true;
  
  // Définir les rôles disponibles
  roles: Role[] = ['personnel', 'medecin', 'patient'];

  constructor(
    private authService: AuthService,
    private router: Router,
    private fb: FormBuilder
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(4)]]
    });

    // Récupérer les tentatives depuis le localStorage
    const attempts = localStorage.getItem('loginAttempts');
    const lastBlock = localStorage.getItem('lastBlockTime');
    
    if (attempts) {
      this.loginAttempts = parseInt(attempts, 10);
    }
    
    if (lastBlock) {
      const blockTime = parseInt(lastBlock, 10);
      const now = Date.now();
      const elapsed = now - blockTime;
      const blockDuration = 5 * 60 * 1000; // 5 minutes en millisecondes
      
      if (elapsed < blockDuration) {
        this.isBlocked = true;
        this.showForm = false;
        this.remainingTime = Math.ceil((blockDuration - elapsed) / 1000);
        this.startCountdown();
      } else {
        // Réinitialiser si le blocage a expiré
        localStorage.removeItem('lastBlockTime');
        localStorage.removeItem('loginAttempts');
        this.loginAttempts = 0;
      }
    }
  }

  ngOnInit() {}

  ngOnDestroy() {
    if (this.blockTimeout) {
      clearInterval(this.blockTimeout);
    }
  }

  selectRole(role: Role) {
    this.selectedRole = role;
    this.error = '';
  }

  get email() {
    return this.loginForm.get('email');
  }

  get password() {
    return this.loginForm.get('password');
  }

  onLogin() {
    // Réinitialiser les erreurs
    this.error = '';

    // Validation du formulaire
    if (this.loginForm.invalid) {
      this.markAllAsTouched();
      return;
    }

    // Vérifier le rôle sélectionné
    if (!this.selectedRole) {
      this.error = 'Veuillez choisir un rôle.';
      return;
    }

    // Vérifier si le compte est bloqué
    if (this.isBlocked) {
      this.error = 'Compte bloqué temporairement. Réessayez plus tard.';
      return;
    }

    const { email, password } = this.loginForm.value;

    // Tenter la connexion
    const user = this.authService.login(email, password);
    
    if (!user) {
      this.loginAttempts++;
      localStorage.setItem('loginAttempts', this.loginAttempts.toString());
      
      if (this.loginAttempts >= this.maxAttempts) {
        this.blockAccount();
        this.error = 'Trop de tentatives échouées. Compte bloqué pendant 5 minutes.';
        this.showForm = false;
        return;
      }
      
      this.error = `Email ou mot de passe incorrect. Tentatives restantes: ${this.maxAttempts - this.loginAttempts}`;
      return;
    }

    // Vérifier le rôle de l'utilisateur
    if (user.role !== this.selectedRole) {
      this.error = `Ce compte n'appartient pas au rôle "${this.selectedRole}". Veuillez sélectionner "${user.role}" ou utiliser un autre compte.`;
      return;
    }

    // Réinitialiser les tentatives en cas de succès
    localStorage.removeItem('loginAttempts');
    localStorage.removeItem('lastBlockTime');
    this.loginAttempts = 0;

    // Redirection basée sur le rôle
    switch (user.role) {
      case 'personnel':
        this.router.navigate(['/dashboard-personnel']);
        break;
      case 'medecin':
        this.router.navigate(['/medecin']);
        break;
      case 'patient':
        // Créez cette route si nécessaire, sinon redirigez vers la page d'accueil
        this.router.navigate(['/']);
        break;
    }
  }

  private markAllAsTouched() {
    Object.values(this.loginForm.controls).forEach(control => {
      control.markAsTouched();
    });
  }

  private blockAccount() {
    this.isBlocked = true;
    this.showForm = false;
    localStorage.setItem('lastBlockTime', Date.now().toString());
    this.remainingTime = 5 * 60; // 5 minutes en secondes
    this.startCountdown();
  }

  private startCountdown() {
    if (this.blockTimeout) {
      clearInterval(this.blockTimeout);
    }

    this.blockTimeout = setInterval(() => {
      this.remainingTime--;
      
      if (this.remainingTime <= 0) {
        clearInterval(this.blockTimeout);
        this.isBlocked = false;
        this.showForm = true;
        this.loginAttempts = 0;
        localStorage.removeItem('lastBlockTime');
        localStorage.removeItem('loginAttempts');
      }
    }, 1000);
  }

  formatTime(seconds: number): string {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  }

  resetForm() {
    this.loginForm.reset();
    this.selectedRole = null;
    this.error = '';
  }
}