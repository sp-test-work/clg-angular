import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RoomService } from '../../services/room.service';
import { ApiService } from '../../services/api.service';
import { AuthService } from '../../services/auth.service';
import { Room } from '../../models/room.model';

@Component({
  selector: 'app-room-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './room-detail.component.html',
  styleUrl: './room-detail.component.scss'
})
export class RoomDetailComponent implements OnInit {
  room: Room | undefined;
  selectedImageIndex: number = 0;
  checkInDate: string = '';
  checkOutDate: string = '';
  guests: number = 2;
  totalPrice: number = 0;
  showBookingSuccess: boolean = false;
  bookingError: boolean = false;
  bookingErrorMessage: string = '';
  guestName: string = '';
  guestEmail: string = '';
  guestPhone: string = '';
  isLoggedIn: boolean = false;
  currentUser: any = null;

  readonly imageBaseUrl = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private roomService: RoomService,
    private apiService: ApiService,
    private authService: AuthService
  ) {}

  ngOnInit() {
    // Check if user is logged in
    this.isLoggedIn = this.authService.isLoggedIn();
    this.currentUser = this.authService.getCurrentUser();
    
    if (this.isLoggedIn && this.currentUser) {
      this.guestName = this.currentUser.name || '';
      this.guestEmail = this.currentUser.email || '';
      this.guestPhone = this.currentUser.phone || '';
    }

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.roomService.getRoomById(id).subscribe({
        next: (room) => {
          if (room) {
            // Ensure images array always has at least one value
            if (!room.images || room.images.length === 0) {
              room.images = [room.image || ''];
            }
            this.room = room;
            this.calculateTotalPrice();
          } else {
            this.router.navigate(['/rooms']);
          }
        },
        error: () => {
          this.router.navigate(['/rooms']);
        }
      });
    } else {
      this.router.navigate(['/rooms']);
    }
  }

  selectImage(index: number) {
    this.selectedImageIndex = index;
  }

  calculateTotalPrice() {
    if (this.checkInDate && this.checkOutDate && this.room) {
      const checkIn = new Date(this.checkInDate);
      const checkOut = new Date(this.checkOutDate);
      const nights = Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
      if (nights > 0) {
        this.totalPrice = nights * this.room.price;
      } else {
        this.totalPrice = 0;
      }
    } else {
      this.totalPrice = 0;
    }
  }

  onDateChange() {
    this.calculateTotalPrice();
  }

  submitBooking() {
    // Auto-fill details from logged in user if not already set
    if (!this.guestPhone || !this.guestName || !this.guestEmail) {
      this.isLoggedIn = this.authService.isLoggedIn();
      this.currentUser = this.authService.getCurrentUser();
      if (this.currentUser) {
        this.guestName = this.guestName || this.currentUser.name || '';
        this.guestEmail = this.guestEmail || this.currentUser.email || '';
        this.guestPhone = this.guestPhone || this.currentUser.phone || '';
      }
    }

    if (this.checkInDate && this.checkOutDate && this.room && this.guestPhone && this.guestName && this.guestEmail) {
      // Use the room index/id from the route parameter or default to 1
      const roomIdFromRoute = this.route.snapshot.paramMap.get('id');
      const roomId = roomIdFromRoute ? parseInt(roomIdFromRoute) : 1;
      
      const booking = {
        roomId: roomId,
        roomName: this.room.name,
        guestName: this.guestName,
        guestEmail: this.guestEmail,
        guestPhone: this.guestPhone,
        checkIn: new Date(this.checkInDate).toISOString(),
        checkOut: new Date(this.checkOutDate).toISOString(),
        guests: this.room.capacity,
        totalPrice: this.totalPrice
      };

      this.apiService.createBooking(booking).subscribe({
        next: (createdBooking) => {
          // Store booking reference in localStorage
          localStorage.setItem('hotelBooking', JSON.stringify(createdBooking));
          
          // Show success message
          this.showBookingSuccess = true;
          
          // Reset form
          this.checkInDate = '';
          this.checkOutDate = '';
          this.totalPrice = 0;
          
          // Hide success message after 5 seconds
          setTimeout(() => {
            this.showBookingSuccess = false;
          }, 5000);
        },
        error: (error) => {
          console.error('Booking error:', error);
          this.bookingError = true;
          
          // Extract error message from server response
          if (error.error && error.error.error) {
            this.bookingErrorMessage = error.error.error;
          } else if (error.error && error.error.message) {
            this.bookingErrorMessage = error.error.message;
          } else {
            this.bookingErrorMessage = 'There was an error processing your booking. Please try again.';
          }
          
          setTimeout(() => {
            this.bookingError = false;
            this.bookingErrorMessage = '';
          }, 5000);
        }
      });
    }
  }

  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  getImageUrl(imagePath: string): string {
    if (!imagePath) {
      return '/assets/images/placeholder-room.svg';
    }

    if (imagePath.startsWith('http')) {
      return imagePath;
    }

    return imagePath.startsWith('/') ? imagePath : '/' + imagePath;
  }

  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = '/assets/images/placeholder-room.svg';
  }

  getNights(): number {
    if (this.checkInDate && this.checkOutDate) {
      const checkIn = new Date(this.checkInDate);
      const checkOut = new Date(this.checkOutDate);
      return Math.ceil((checkOut.getTime() - checkIn.getTime()) / (1000 * 60 * 60 * 24));
    }
    return 0;
  }
}

