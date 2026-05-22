import { Component, HostListener, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent implements OnInit {
  isScrolled = false;
  isMobileMenuOpen = false;
  isLoggedIn = false;
  userName: string = '';
  showUserMenu = false;

  constructor(private router: Router) {
    this.checkLoginStatus();
  }

  ngOnInit() {
    window.addEventListener('loginStatusChanged', () => {
      this.checkLoginStatus();
    });
  }

  @HostListener('window:scroll')
  onWindowScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  @HostListener('window:storage')
  onStorageChange() {
    this.checkLoginStatus();
  }

  checkLoginStatus() {
    this.isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const userData = localStorage.getItem('hotelUser');
    if (userData) {
      const user = JSON.parse(userData);
      this.userName = user.name || user.firstName || user.email || 'User';
    } else {
      this.userName = '';
    }
  }

  toggleMobileMenu() {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
  }

  closeMobileMenu() {
    this.isMobileMenuOpen = false;
  }

  toggleUserMenu() {
    this.showUserMenu = !this.showUserMenu;
  }

  logout() {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('hotelUser');
    this.isLoggedIn = false;
    this.userName = '';
    this.showUserMenu = false;
    window.dispatchEvent(new Event('loginStatusChanged'));
    this.router.navigate(['/']);
  }
}

