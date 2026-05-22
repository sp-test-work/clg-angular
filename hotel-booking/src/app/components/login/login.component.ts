import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  email: string = '';
  password: string = '';
  rememberMe: boolean = false;
  errorMessage: string = '';
  isLoading: boolean = false;

  // Email validation regex
  emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  validateForm(): boolean {
    this.errorMessage = '';

    if (!this.email.trim()) {
      this.errorMessage = 'Please enter your email address';
      return false;
    }

    if (!this.emailPattern.test(this.email)) {
      this.errorMessage = 'Please enter a valid email address';
      return false;
    }

    if (!this.password) {
      this.errorMessage = 'Please enter your password';
      return false;
    }

    if (this.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters';
      return false;
    }

    return true;
  }

  // Fallback login using localStorage when server is unavailable
  loginWithLocalStorage() {
    const storedUser = localStorage.getItem('hotelUser');
    
    if (storedUser) {
      const user = JSON.parse(storedUser);
      if (user.email === this.email && user.password === this.password) {
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('userEmail', this.email);
        window.dispatchEvent(new Event('loginStatusChanged'));
        this.isLoading = false;
        this.router.navigate(['/']);
        return;
      } else if (user.email === this.email) {
        this.errorMessage = 'Incorrect password';
        this.isLoading = false;
        return;
      }
    }

    // Demo credentials fallback
    if (this.email === 'user@hotel.com' && this.password === 'password') {
      // Create demo user object
      const demoUser = {
        id: 'demo-1',
        name: 'Demo User',
        email: this.email,
        phone: '1234567890',
        password: this.password,
        role: 'user'
      };
      localStorage.setItem('hotelUser', JSON.stringify(demoUser));
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('userEmail', this.email);
      window.dispatchEvent(new Event('loginStatusChanged'));
      this.isLoading = false;
      this.router.navigate(['/']);
    } else {
      this.errorMessage = 'Invalid email or password. Please register first.';
      this.isLoading = false;
    }
  }

  onSubmit() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.login(this.email, this.password).subscribe({
      next: (response) => {
        // Store auth data
        this.authService.setAuth(response.token, response.user);
        
        // Dispatch login event
        window.dispatchEvent(new Event('loginStatusChanged'));
        
        this.isLoading = false;
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.error('Login error:', error);
        
        // If server error (not running or CORS), use localStorage fallback
        if (error.status === 0 || error.status >= 500) {
          console.log('Server not available, using localStorage fallback');
          this.loginWithLocalStorage();
        } else {
          this.isLoading = false;
          
          if (error.status === 400) {
            this.errorMessage = error.error?.message || 'Invalid email or password';
          } else {
            this.errorMessage = 'Invalid email or password. Please try again.';
          }
        }
      }
    });
  }
}

