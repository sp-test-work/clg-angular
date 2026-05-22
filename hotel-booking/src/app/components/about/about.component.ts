import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss'
})
export class AboutComponent {
  stats = [
    { number: '35+', label: 'Years of Excellence' },
    { number: '500+', label: 'Luxury Rooms' },
    { number: '50k+', label: 'Happy Guests' },
    { number: '25+', label: 'World-Class Amenities' }
  ];

  team = [
    {
      name: 'Robert Martinez',
      role: 'General Manager',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=400'
    },
    {
      name: 'Jennifer Lee',
      role: 'Head of Guest Services',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400'
    },
    {
      name: 'David Chen',
      role: 'Executive Chef',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400'
    },
    {
      name: 'Sarah Williams',
      role: 'Spa & Wellness Director',
      image: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400'
    }
  ];
}

