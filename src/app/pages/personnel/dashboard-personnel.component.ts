import { Component } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard-personnel',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard-personnel.component.html',
  styleUrls: ['./dashboard-personnel.component.css']
})
export class DashboardPersonnelComponent {

  constructor(private router: Router) {}

  goTo(childPath: string) {
  this.router.navigate([`dashboard-personnel`, childPath]);
}

}
