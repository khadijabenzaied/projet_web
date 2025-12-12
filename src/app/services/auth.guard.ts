import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

export const authGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  const user = authService.getCurrentUser();
  
  if (!user) {
    router.navigate(['/login']);
    return false;
  }
  
  return true;
};

export const personnelGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  const user = authService.getCurrentUser();
  
  if (!user || user.role !== 'personnel') {
    router.navigate(['/login']);
    return false;
  }
  
  return true;
};

export const medecinGuard = () => {
  const authService = inject(AuthService);
  const router = inject(Router);
  
  const user = authService.getCurrentUser();
  
  if (!user || user.role !== 'medecin') {
    router.navigate(['/login']);
    return false;
  }
  
  return true;
};