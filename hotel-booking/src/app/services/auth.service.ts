import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(private http: HttpClient) {}

  // User Registration
  register(data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    password: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/register`, data);
  }

  // User Login
  login(email: string, password: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/auth/login`, { email, password });
  }

  // Store token and user data
  setAuth(token: string, user: any): void {
    localStorage.setItem('userToken', token);
    localStorage.setItem('hotelUser', JSON.stringify(user));
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('userEmail', user.email);
  }

  // Get stored token
  getToken(): string | null {
    return localStorage.getItem('userToken');
  }

  // Check if user is logged in
  isLoggedIn(): boolean {
    return localStorage.getItem('isLoggedIn') === 'true';
  }

  // Get current user
  getCurrentUser(): any {
    const userData = localStorage.getItem('hotelUser');
    return userData ? JSON.parse(userData) : null;
  }

  // Logout
  logout(): void {
    localStorage.removeItem('userToken');
    localStorage.removeItem('hotelUser');
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    window.dispatchEvent(new Event('loginStatusChanged'));
  }
}

