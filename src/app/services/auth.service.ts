// src/app/services/auth.service.ts
import { Injectable } from '@angular/core';

export type Role = 'personnel' | 'medecin' | 'patient';

export interface User {
  id: number;
  email: string;
  password: string;
  role: Role;
  nom?: string;
  prenom?: string;
  specialite?: string;
  dateNaissance?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private users: User[] = [
    { id: 1, email: 'personnel@test.com', password: '1234', role: 'personnel', nom: 'Admin', prenom: 'System' },
    { id: 2, email: 'medecin@test.com', password: '1234', role: 'medecin', nom: 'Dr. Ali', prenom: 'Mohamed', specialite: 'Cardiologie' },
    { id: 3, email: 'patient@test.com', password: '1234', role: 'patient', nom: 'Ben', prenom: 'Ahmed', dateNaissance: '1990-01-01' }
  ];

  private blockedEmails: Record<string, number> = {};

  login(email: string, password: string): User | null {
    const user = this.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) return null;

    if (this.blockedEmails[email] && this.blockedEmails[email] >= 3) return null;

    if (user.password === password) {
      this.blockedEmails[email] = 0;
      localStorage.setItem('currentUser', JSON.stringify(user));
      return user;
    } else {
      this.blockedEmails[email] = (this.blockedEmails[email] || 0) + 1;
      return null;
    }
  }

  register(newUser: Omit<User, 'id'>): User | null {
    if (this.users.some(u => u.email.toLowerCase() === newUser.email.toLowerCase())) return null;
    const user: User = { ...newUser, id: Date.now() };
    this.users.push(user);
    return user;
  }

  getCurrentUser(): User | null {
    const userStr = localStorage.getItem('currentUser');
    return userStr ? JSON.parse(userStr) : null;
  }

  isLoggedIn(): boolean {
    return this.getCurrentUser() !== null;
  }

  hasRole(role: Role): boolean {
    const user = this.getCurrentUser();
    return user?.role === role;
  }

  logout(): void {
    localStorage.removeItem('currentUser');
  }
}