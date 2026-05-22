import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { RoomService } from '../../services/room.service';
import { Room } from '../../models/room.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  featuredRooms: Room[] = [];
  amenities = [
    { icon: '🏨', title: 'Luxury Rooms', desc: 'Elegantly designed rooms with premium amenities' },
    { icon: '🍽️', title: 'Fine Dining', desc: 'Award-winning restaurants with world-class cuisine' },
    { icon: '💆', title: 'Spa & Wellness', desc: 'Rejuvenate your body and mind' },
    { icon: '🏊', title: 'Pool & Fitness', desc: 'State-of-the-art facilities for your stay' }
  ];

  testimonials = [
    {
      name: 'Sarah Johnson',
      role: 'Business Traveler',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
      text: 'Exceptional service and beautiful surroundings. The staff went above and beyond to make my stay memorable.'
    },
    {
      name: 'Michael Chen',
      role: 'Family Vacationer',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
      text: 'Perfect for families! The kids loved the pool and we enjoyed the peaceful atmosphere.'
    },
    {
      name: 'Emma Williams',
      role: 'Honeymooner',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150',
      text: 'Our honeymoon was absolutely magical. The Presidential Suite exceeded all our expectations!'
    }
  ];

  readonly imageBaseUrl = '';

  constructor(private roomService: RoomService) {}

  ngOnInit() {
    this.roomService.getFeaturedRooms().subscribe(rooms => {
      this.featuredRooms = rooms;
    });
  }

  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src = '/assets/images/placeholder-room.svg';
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
}

