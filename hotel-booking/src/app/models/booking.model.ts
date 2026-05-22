export interface Booking {
  _id?: string;
  roomId: number;
  roomName: string;
  guestName?: string;
  guestEmail?: string;
  guestPhone: string;
  checkIn: Date | string;
  checkOut: Date | string;
  guests: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  paymentStatus: 'pending' | 'completed' | 'refunded';
  specialRequests?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

