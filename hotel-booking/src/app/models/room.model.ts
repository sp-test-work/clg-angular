export interface Room {
  _id?: string;
  id?: number;
  name: string;
  type: 'Standard' | 'Deluxe' | 'Suite' | 'Presidential';
  price: number;
  capacity: number;
  size: number;
  image: string;
  images: string[];
  description: string;
  amenities: string[];
  rating: number;
  isAvailable?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}
