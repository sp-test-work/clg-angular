import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './signup.component.html',
  styleUrl: './signup.component.scss'
})
export class SignupComponent {
  formData = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: ''
  };
  agreeTerms: boolean = false;
  errorMessage: string = '';
  successMessage: boolean = false;
  isLoading: boolean = false;

  emailPattern = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  constructor(
    private router: Router,
    private authService: AuthService
  ) {}

  validateForm(): boolean {
    this.errorMessage = '';

    if (!this.formData.firstName.trim()) {
      this.errorMessage = 'Please enter your first name';
      return false;
    }

    if (!this.formData.lastName.trim()) {
      this.errorMessage = 'Please enter your last name';
      return false;
    }

    if (!this.formData.email.trim()) {
      this.errorMessage = 'Please enter your email address';
      return false;
    }

    if (!this.emailPattern.test(this.formData.email)) {
      this.errorMessage = 'Please enter a valid email address';
      return false;
    }

    if (!this.formData.password) {
      this.errorMessage = 'Please enter a password';
      return false;
    }

    if (this.formData.password.length < 6) {
      this.errorMessage = 'Password must be at least 6 characters';
      return false;
    }

    if (!this.formData.confirmPassword) {
      this.errorMessage = 'Please confirm your password';
      return false;
    }

    if (this.formData.password !== this.formData.confirmPassword) {
      this.errorMessage = 'Passwords do not match';
      return false;
    }

    if (!this.agreeTerms) {
      this.errorMessage = 'Please agree to the terms and conditions';
      return false;
    }

    return true;
  }

  onSubmit() {
    if (!this.validateForm()) {
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    this.authService.register({
      firstName: this.formData.firstName,
      lastName: this.formData.lastName,
      email: this.formData.email,
      phone: this.formData.phone,
      password: this.formData.password
    }).subscribe({
      next: (response) => {
        this.authService.setAuth(response.token, response.user);
        window.dispatchEvent(new Event('loginStatusChanged'));
        this.successMessage = true;
        this.isLoading = false;
        setTimeout(() => {
          this.router.navigate(['/']);
        }, 1500);
      },
      error: (error) => {
        console.error('Server registration failed:', error);
        
        try {
          const existingUser = localStorage.getItem('hotelUser');
          if (existingUser) {
            const user = JSON.parse(existingUser);
            if (user.email === this.formData.email) {
              this.errorMessage = 'An account with this email already exists. Please login.';
              this.isLoading = false;
              return;
            }
          }

          const user = {
            id: Date.now().toString(),
            firstName: this.formData.firstName,
            lastName: this.formData.lastName,
            name: this.formData.firstName + ' ' + this.formData.lastName,
            email: this.formData.email,
            phone: this.formData.phone,
            password: this.formData.password,
            role: 'user'
          };

          localStorage.setItem('hotelUser', JSON.stringify(user));
          localStorage.setItem('isLoggedIn', 'true');
          localStorage.setItem('userEmail', this.formData.email);
          window.dispatchEvent(new Event('loginStatusChanged'));

          this.successMessage = true;
          this.isLoading = false;

          setTimeout(() => {
            this.router.navigate(['/']);
          }, 1500);
        } catch (e) {
          console.error('LocalStorage error:', e);
          this.errorMessage = 'Registration failed. Please try again.';
          this.isLoading = false;
        }
      }
    });
  }
}

