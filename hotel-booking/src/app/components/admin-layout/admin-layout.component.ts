import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AdminService } from '../../services/admin.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-layout.component.html',
  styleUrl: './admin-layout.component.scss'
})
export class AdminLayoutComponent {
  isSidebarCollapsed = false;
  isUserMenuOpen = false;

  navItems = [
    { icon: 'fa-home', label: 'Dashboard', route: '/admin/dashboard' },
    { icon: 'fa-bed', label: 'Rooms', route: '/admin/rooms' },
    { icon: 'fa-calendar-check', label: 'Bookings', route: '/admin/bookings' },
    { icon: 'fa-users', label: 'Users', route: '/admin/users' }
  ];

  constructor(
    private adminService: AdminService,
    private router: Router
  ) {}

  toggleSidebar() {
    this.isSidebarCollapsed = !this.isSidebarCollapsed;
  }

  toggleUserMenu() {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  logout() {
    this.adminService.logout();
    this.router.navigate(['/admin/login']);
  }
}
