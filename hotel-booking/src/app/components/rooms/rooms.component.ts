import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { RoomService } from '../../services/room.service';
import { Room } from '../../models/room.model';

@Component({
  selector: 'app-rooms',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './rooms.component.html',
  styleUrl: './rooms.component.scss'
})
export class RoomsComponent implements OnInit {
  rooms: Room[] = [];
  filteredRooms: Room[] = [];
  selectedType: string = 'all';
  priceRange: number = 600;
  minPrice: number = 0;
  maxPrice: number = 600;

  readonly imageBaseUrl = '';

  roomTypes = ['all', 'Standard', 'Deluxe', 'Suite', 'Presidential'];

  constructor(private roomService: RoomService) {}

  ngOnInit() {
    this.roomService.getRooms().subscribe(rooms => {
      this.rooms = rooms;
      this.filteredRooms = rooms;
    });
  }

  filterRooms() {
    this.filteredRooms = this.rooms.filter(room => {
      const matchesType = this.selectedType === 'all' || room.type === this.selectedType;
      const matchesPrice = room.price <= this.priceRange;
      return matchesType && matchesPrice;
    });
  }

  onTypeChange(type: string) {
    this.selectedType = type;
    this.filterRooms();
  }

  onPriceChange() {
    this.filterRooms();
  }

  onImageError(event: Event, room: Room) {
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

