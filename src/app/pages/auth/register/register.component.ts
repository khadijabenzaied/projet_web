import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService, Role, User } from '../../../services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  email = '';
  password = '';
  role: Role = 'patient';
  error = '';
  success = '';

  onRegister() {
    if (!this.email || !this.password || !this.role) {
      this.error = 'Veuillez remplir tous les champs.';
      return;
    }

    const user = this.authService.register({ 
      email: this.email, 
      password: this.password, 
      role: this.role 
    });
    
    if (!user) {
      this.error = 'Un compte existe déjà avec cet email.';
      return;
    }

    this.success = 'Compte créé avec succès !';
    setTimeout(() => this.router.navigate(['/login']), 1000);
  }
}