import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Booking } from '../../models/booking.model';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-bookings.component.html',
  styleUrl: './admin-bookings.component.scss'
})
export class AdminBookingsComponent implements OnInit {
  bookings: Booking[] = [];
  filteredBookings: Booking[] = [];
  isLoading = true;
  statusFilter = 'all';
  searchTerm = '';
  selectedBooking: Booking | null = null;
  showDetailModal = false;

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    this.isLoading = true;
    this.apiService.getBookings().subscribe({
      next: (data) => {
        this.bookings = data;
        this.filteredBookings = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading bookings:', err);
        this.isLoading = false;
      }
    });
  }

  filterBookings() {
    let filtered = this.bookings;

    if (this.statusFilter !== 'all') {
      filtered = filtered.filter(b => b.status === this.statusFilter);
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(b => 
        b.roomName.toLowerCase().includes(term) ||
        b.guestName?.toLowerCase().includes(term) ||
        b.guestEmail?.toLowerCase().includes(term) ||
        b.guestPhone.toLowerCase().includes(term)
      );
    }

    this.filteredBookings = filtered;
  }

  viewBooking(booking: Booking) {
    this.selectedBooking = booking;
    this.showDetailModal = true;
  }

  closeDetailModal() {
    this.showDetailModal = false;
    this.selectedBooking = null;
  }

  updateStatus(booking: Booking, status: string) {
    this.apiService.updateBookingStatus(booking._id!, status).subscribe({
      next: () => {
        this.loadBookings();
        if (this.showDetailModal && this.selectedBooking) {
          this.selectedBooking.status = status as any;
        }
      },
      error: (err) => console.error('Error updating status:', err)
    });
  }

  updatePaymentStatus(booking: Booking, paymentStatus: string) {
    this.apiService.updatePaymentStatusUser(booking._id!, paymentStatus).subscribe({
      next: () => {
        this.loadBookings();
        if (this.showDetailModal && this.selectedBooking) {
          this.selectedBooking.paymentStatus = paymentStatus as any;
        }
      },
      error: (err: any) => console.error('Error updating payment:', err)
    });
  }

  deleteBooking(booking: Booking) {
    if (confirm('Are you sure you want to delete this booking for ' + booking.roomName + '?')) {
      this.apiService.deleteBooking(booking._id!).subscribe({
        next: () => {
          this.loadBookings();
          this.closeDetailModal();
        },
        error: (err) => console.error('Error deleting booking:', err)
      });
    }
  }

  getStatusClass(status: string): string {
    const classes: any = {
      'pending': 'status-pending',
      'confirmed': 'status-confirmed',
      'completed': 'status-completed',
      'cancelled': 'status-cancelled'
    };
    return classes[status] || 'status-pending';
  }

  getPaymentClass(status: string): string {
    const classes: any = {
      'pending': 'payment-pending',
      'completed': 'payment-completed',
      'refunded': 'payment-refunded'
    };
    return classes[status] || 'payment-pending';
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }
}
