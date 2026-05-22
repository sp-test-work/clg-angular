import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Room } from '../models/room.model';
import { Booking } from '../models/booking.model';
import { User } from '../models/user.model';
import { AdminService } from './admin.service';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = 'http://localhost:3000/api';

  constructor(
    private http: HttpClient,
    private adminService: AdminService
  ) {}

  private getHeaders(): HttpHeaders {
    const token = this.adminService.getToken();
    return new HttpHeaders({
      'Authorization': `Bearer ${token}`
    });
  }

  // Room endpoints
  getRooms(): Observable<Room[]> {
    return this.http.get<Room[]>(`${this.apiUrl}/rooms`);
  }

  getRoom(id: string): Observable<Room> {
    return this.http.get<Room>(`${this.apiUrl}/rooms/${id}`);
  }

  createRoom(formData: FormData): Observable<Room> {
    return this.http.post<Room>(`${this.apiUrl}/rooms`, formData, { headers: this.getHeaders() });
  }

  updateRoom(id: string, formData: FormData): Observable<Room> {
    return this.http.put<Room>(`${this.apiUrl}/rooms/${id}`, formData, { headers: this.getHeaders() });
  }

  deleteRoom(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/rooms/${id}`, { headers: this.getHeaders() });
  }

  // Booking endpoints
  getBookings(): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/bookings`, { headers: this.getHeaders() });
  }

  getBooking(id: string): Observable<Booking> {
    return this.http.get<Booking>(`${this.apiUrl}/bookings/${id}`);
  }

  getUserBookings(email: string): Observable<Booking[]> {
    return this.http.get<Booking[]>(`${this.apiUrl}/bookings/user/${email}`);
  }

  createBooking(booking: any): Observable<Booking> {
    return this.http.post<Booking>(`${this.apiUrl}/bookings`, booking);
  }

  updateBookingStatus(id: string, status: string): Observable<Booking> {
    return this.http.patch<Booking>(`${this.apiUrl}/bookings/${id}/status`, { status }, { headers: this.getHeaders() });
  }

  updateBookingStatusUser(id: string | undefined, status: string): Observable<Booking> {
    if (!id) throw new Error('Booking ID is required');
    return this.http.patch<Booking>(`${this.apiUrl}/bookings/${id}/status/user`, { status });
  }

  updatePaymentStatusUser(id: string | undefined, paymentStatus: string): Observable<Booking> {
    if (!id) throw new Error('Booking ID is required');
    return this.http.patch<Booking>(`${this.apiUrl}/bookings/${id}/payment/user`, { paymentStatus });
  }

  deleteBooking(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/bookings/${id}`, { headers: this.getHeaders() });
  }

  // User endpoints
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`, { headers: this.getHeaders() });
  }

  updateUserStatus(id: string, isActive: boolean): Observable<User> {
    return this.http.patch<User>(`${this.apiUrl}/users/${id}/status`, { isActive }, { headers: this.getHeaders() });
  }

  // Stats endpoint
  getStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/admin/stats`, { headers: this.getHeaders() });
  }

  // Seed endpoint
  seedDatabase(): Observable<any> {
    return this.http.post(`${this.apiUrl}/seed`, {});
  }
}

