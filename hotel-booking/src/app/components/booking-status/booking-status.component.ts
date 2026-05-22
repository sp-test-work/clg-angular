import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Room } from '../../models/room.model';
import { Booking } from '../../models/booking.model';

interface BookingWithRoom extends Booking {
  room?: Room;
}

@Component({
  selector: 'app-booking-status',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './booking-status.component.html',
  styleUrl: './booking-status.component.scss'
})
export class BookingStatusComponent implements OnInit {
  bookings: BookingWithRoom[] = [];
  hasBookings: boolean = false;
  isLoading: boolean = true;
  errorMessage: string = '';

  // Payment Dialog State
  showPaymentDialog: boolean = false;
  selectedBooking: BookingWithRoom | null = null;
  selectedMethod: string = 'card';
  isProcessingPayment: boolean = false;
  paymentMessage: string = '';

  // Credit Card Form Fields
  cardNumber: string = '';
  expiryDate: string = '';
  cvv: string = '';
  cardName: string = '';
  cardFormValid: boolean = false;

  // Fallback room data for when API is unavailable
  private fallbackRooms: { [key: number]: Room } = {
    1: {
      _id: '1',
      name: 'Standard Room',
      type: 'Standard',
      price: 99,
      capacity: 2,
      size: 25,
      image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800',
      images: [],
      description: 'A comfortable standard room with all essential amenities.',
      amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar'],
      rating: 4.2,
      isAvailable: true
    },
    2: {
      _id: '2',
      name: 'Deluxe Room',
      type: 'Deluxe',
      price: 149,
      capacity: 2,
      size: 35,
      image: 'https://images.unsplash.com/photo-1618773928121-c32242e63f39?w=800',
      images: [],
      description: 'Elevated comfort with extra space and premium amenities.',
      amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View'],
      rating: 4.5,
      isAvailable: true
    },
    3: {
      _id: '3',
      name: 'Family Suite',
      type: 'Suite',
      price: 199,
      capacity: 4,
      size: 55,
      image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800',
      images: [],
      description: 'Spacious suite perfect for families.',
      amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony'],
      rating: 4.7,
      isAvailable: true
    },
    4: {
      _id: '4',
      name: 'Executive Suite',
      type: 'Suite',
      price: 299,
      capacity: 2,
      size: 65,
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      images: [],
      description: 'The ultimate in luxury accommodation.',
      amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony', 'Spa'],
      rating: 4.9,
      isAvailable: true
    },
    5: {
      _id: '5',
      name: 'Presidential Suite',
      type: 'Presidential',
      price: 499,
      capacity: 6,
      size: 120,
      image: 'https://images.unsplash.com/photo-1897089878714-4a638336e613?w=800',
      images: [],
      description: 'The pinnacle of luxury living.',
      amenities: ['WiFi', 'Air Conditioning', 'TV', 'Mini Bar', 'Ocean View', 'Balcony', 'Spa', 'Private Pool'],
      rating: 5.0,
      isAvailable: true
    }
  };

  constructor(
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    this.loadBookings();
  }

  loadBookings() {
    // Try to get email from userEmail or from hotelUser object
    let userEmail = localStorage.getItem('userEmail');
    
    // If userEmail is not set, try to get from hotelUser
    if (!userEmail) {
      const hotelUser = localStorage.getItem('hotelUser');
      if (hotelUser) {
        try {
          const user = JSON.parse(hotelUser);
          userEmail = user.email;
        } catch (e) {
          console.error('Error parsing hotelUser:', e);
        }
      }
    }
    
    console.log('User email:', userEmail);
    
    if (userEmail) {
      this.apiService.getUserBookings(userEmail).subscribe({
        next: (bookings) => {
          console.log('Bookings from API:', bookings);
          this.bookings = bookings.map(booking => ({
            ...booking,
            room: this.fallbackRooms[booking.roomId] || this.fallbackRooms[1]
          }));
          this.hasBookings = bookings.length > 0;
          this.isLoading = false;
        },
        error: (error) => {
          console.error('Error loading bookings:', error);
          // Try to load from localStorage as fallback
          this.loadFromLocalStorage();
        }
      });
    } else {
      // Try localStorage fallback
      this.loadFromLocalStorage();
    }
  }

  loadFromLocalStorage() {
    const bookingData = localStorage.getItem('hotelBooking');
    if (bookingData) {
      try {
        const booking = JSON.parse(bookingData);
        this.bookings = [{
          ...booking,
          _id: 'local-' + Date.now(),
          status: 'confirmed',
          paymentStatus: 'pending',  // Demo pending payment
          createdAt: booking.bookingDate || new Date().toISOString(),
          roomId: booking.roomId || 1,
          room: this.fallbackRooms[booking.roomId || 1] || this.fallbackRooms[1]
        }];
        this.hasBookings = this.bookings.length > 0;
      } catch (e) {
        this.bookings = [];
        this.hasBookings = false;
      }
    } else {
      this.bookings = [];
      this.hasBookings = false;
    }
    this.isLoading = false;
  }

  getNights(checkIn: string | Date, checkOut: string | Date): number {
    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    return Math.ceil((checkOutDate.getTime() - checkInDate.getTime()) / (1000 * 60 * 60 * 24));
  }

  getRoom(booking: BookingWithRoom): Room | undefined {
    return booking.room || this.fallbackRooms[booking.roomId] || this.fallbackRooms[1];
  }

  cancelBooking(bookingId: string) {
    if (confirm('Are you sure you want to cancel this booking?')) {
      // Reload bookings to show updated list
      this.loadBookings();
    }
  }

  formatDate(dateString: string | Date | undefined): string {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getStatusClass(status: string | undefined): string {
    switch (status) {
      case 'confirmed': return 'status-confirmed';
      case 'pending': return 'status-pending';
      case 'cancelled': return 'status-cancelled';
      case 'completed': return 'status-completed';
      default: return 'status-pending';
    }
  }

  getPaymentClass(paymentStatus: string | undefined): string {
    switch (paymentStatus) {
      case 'completed': return 'payment-completed';
      case 'pending': return 'payment-pending';
      case 'refunded': return 'payment-refunded';
      default: return 'payment-pending';
    }
  }

  // Payment Dialog Methods
  openPaymentDialog(booking: BookingWithRoom): void {
    this.selectedBooking = booking;
    this.showPaymentDialog = true;
    this.selectedMethod = 'card';
  }

  closePaymentDialog(): void {
    this.showPaymentDialog = false;
    this.selectedBooking = null;
    this.selectedMethod = 'card';
    this.isProcessingPayment = false;
    this.paymentMessage = '';
    
    // Reset form fields
    this.cardNumber = '';
    this.expiryDate = '';
    this.cvv = '';
    this.cardName = '';
    this.cardFormValid = false;
  }

  selectPaymentMethod(method: string): void {
    this.selectedMethod = method;
    this.cardFormValid = false;
  }

  validateCardForm(): boolean {
    if (this.selectedMethod !== 'card') return true;

    // Basic validation
    const cardNumberClean = this.cardNumber.replace(/\s/g, '');
    const expiryClean = this.expiryDate.replace(/\//g, '');

    if (cardNumberClean.length < 13 || cardNumberClean.length > 19) return false;
    if (expiryClean.length !== 4) return false;
    if (this.cvv.length < 3 || this.cvv.length > 4) return false;
    if (this.cardName.trim().length < 2) return false;

    // Check if expiry date is valid (MMYY format)
    const month = parseInt(expiryClean.substring(0, 2));
    const year = parseInt('20' + expiryClean.substring(2, 4));
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    const currentMonth = currentDate.getMonth() + 1;

    if (month < 1 || month > 12) return false;
    if (year < currentYear || (year === currentYear && month < currentMonth)) return false;

    return true;
  }

  onCardFormChange(): void {
    this.cardFormValid = this.validateCardForm();
  }

  formatCardNumber(event: any): void {
    let value = event.target.value.replace(/\s/g, '');
    value = value.replace(/\D/g, ''); // Remove non-digits
    value = value.substring(0, 16); // Limit to 16 digits
    
    // Add spaces every 4 digits
    value = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    
    this.cardNumber = value;
    this.onCardFormChange();
  }

  formatExpiryDate(event: any): void {
    let value = event.target.value.replace(/\D/g, ''); // Remove non-digits
    value = value.substring(0, 4); // Limit to 4 digits
    
    // Add slash after 2 digits
    if (value.length >= 2) {
      value = value.substring(0, 2) + '/' + value.substring(2);
    }
    
    this.expiryDate = value;
    this.onCardFormChange();
  }

  formatCVV(event: any): void {
    let value = event.target.value.replace(/\D/g, ''); // Remove non-digits
    value = value.substring(0, 4); // Limit to 4 digits
    
    this.cvv = value;
    this.onCardFormChange();
  }

  confirmPayment(): void {
    if (!this.selectedBooking?._id) {
      this.paymentMessage = 'Booking ID not found';
      return;
    }

    // Validate form based on payment method
    if (this.selectedMethod === 'card' && !this.validateCardForm()) {
      this.paymentMessage = 'Please fill in all credit card details correctly';
      return;
    }

    this.isProcessingPayment = true;
    this.paymentMessage = 'Processing payment...';

    const bookingId = this.selectedBooking._id;

    // Simulate payment processing delay
    setTimeout(() => {
      // Update payment status to 'completed' using user endpoint
      this.apiService.updatePaymentStatusUser(bookingId, 'completed').subscribe({
        next: () => {
          // Also update booking status to 'confirmed' when payment is made using user endpoint
          this.apiService.updateBookingStatusUser(bookingId, 'confirmed').subscribe({
            next: () => {
              this.isProcessingPayment = false;
              this.paymentMessage = `Payment successful via ${this.selectedMethod}!`;
              
              // Show success message for 2 seconds
              setTimeout(() => {
                this.closePaymentDialog();
                this.loadBookings(); // Reload bookings to show updated status
              }, 2000);
            },
            error: (err) => {
              console.error('Error updating booking status:', err);
              this.isProcessingPayment = false;
              this.paymentMessage = 'Payment processed, but could not update booking status';
            }
          });
        },
        error: (err) => {
          console.error('Error processing payment:', err);
          this.isProcessingPayment = false;
          this.paymentMessage = 'Payment failed. Please try again.';
        }
      });
    }, 2000); // 2 second delay to simulate processing
  }
}


