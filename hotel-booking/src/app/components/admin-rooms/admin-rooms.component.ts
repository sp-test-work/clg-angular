import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { Room } from '../../models/room.model';

@Component({
  selector: 'app-admin-rooms',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-rooms.component.html',
  styleUrl: './admin-rooms.component.scss'
})
export class AdminRoomsComponent implements OnInit {
  rooms: Room[] = [];
  isLoading = true;
  showModal = false;
  showDetailModal = false;
  editingRoom: Room | null = null;
  selectedRoom: Room | null = null;
  
  roomForm: any = {
    name: '',
    type: 'Standard',
    price: 0,
    capacity: 2,
    size: 0,
    imageFile: null as File | null,
    imageUrl: '',
    description: '',
    amenities: [] as string[],
    isAvailable: true
  };
  
  amenityInput = '';
  roomTypes = ['Standard', 'Deluxe', 'Suite', 'Presidential'];
  selectedImageFile: File | null = null;
  imagePreviewUrl = '';


  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadRooms();
    this.startPolling();
  }

  loadRooms() {
    this.isLoading = true;
    this.apiService.getRooms().subscribe({
      next: (data) => {
        this.rooms = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading rooms:', err);
        this.isLoading = false;
      }
    });
  }

  openAddModal() {
    this.editingRoom = null;
    this.roomForm = {
      name: '',
      type: 'Standard',
      price: 0,
      capacity: 2,
      size: 0,
      imageFile: null,
      imageUrl: '/assets/images/placeholder-room.svg',
      description: '',
      amenities: [],
      isAvailable: true
    };
    this.selectedImageFile = null;
    this.imagePreviewUrl = '/assets/images/placeholder-room.svg';
    this.showModal = true;
  }

  openEditModal(room: Room) {
    this.editingRoom = room;
    this.roomForm = {
      name: room.name,
      type: room.type,
      price: room.price,
      capacity: room.capacity,
      size: room.size,
      imageFile: null,
      imageUrl: room.image,
      description: room.description,
      amenities: [...room.amenities],
      isAvailable: room.isAvailable
    };
    this.selectedImageFile = null;
    this.imagePreviewUrl = room.image;
    this.showModal = true;
  }

  closeModal() {
    this.showModal = false;
    this.editingRoom = null;
  }

  viewRoomDetails(room: Room) {
    this.selectedRoom = room;
    this.showDetailModal = true;
  }

  closeDetailModal() {
    this.showDetailModal = false;
    this.selectedRoom = null;
  }

  onImageUrlChange(event: any) {
    // Preview updates automatically via ngModel
    // Optional: prefill common placeholder if empty
  }

  addAmenity() {
    if (this.amenityInput.trim() && !this.roomForm.amenities.includes(this.amenityInput.trim())) {
      this.roomForm.amenities.push(this.amenityInput.trim());
      this.amenityInput = '';
    }
  }

  removeAmenity(amenity: string) {
    this.roomForm.amenities = this.roomForm.amenities.filter((a: string) => a !== amenity);
  }

  validateImageUrl(url: string): boolean {
    if (!url || url === '/assets/images/placeholder-room.svg') return true;
    
    // Accept any http(s) URL or data URI (copy image address)
    const imageUrlPattern = /^(https?:\/\/|data:).*$/i;
    return imageUrlPattern.test(url);
  }

  saveRoom() {
    if (!this.roomForm.name || !this.roomForm.price || !this.roomForm.description) {
      alert('Please fill in all required fields');
      return;
    }

    const formData = new FormData();
    formData.append('name', this.roomForm.name);
    formData.append('type', this.roomForm.type);
    formData.append('price', this.roomForm.price.toString());
    formData.append('capacity', this.roomForm.capacity.toString());
    formData.append('size', this.roomForm.size.toString());
    formData.append('description', this.roomForm.description);
    formData.append('isAvailable', this.roomForm.isAvailable.toString());
    
    // Serialize amenities array
    this.roomForm.amenities.forEach((amenity: string) => {
      formData.append('amenities[]', amenity);
    });

    if (this.selectedImageFile) {
      formData.append('image', this.selectedImageFile);
    } else {
      // formData.append('image', this.selectedImageFile ? this.selectedImageFile.name : '/assets/images/placeholder-room.svg');
    }

    if (this.editingRoom) {
      // Update existing room
      this.apiService.updateRoom(this.editingRoom._id!, formData).subscribe({
        next: () => {
          this.loadRooms();
          this.closeModal();
        },
        error: (err) => {
          console.error('Error updating room:', err);
          alert('Update failed: ' + (err.error?.message || err.message));
        }
      });
    } else {
      // Create new room
      this.apiService.createRoom(formData).subscribe({
        next: () => {
          this.loadRooms();
          this.closeModal();
        },
        error: (err) => {
          console.error('Error creating room:', err);
          alert('Create failed: ' + (err.error?.message || err.message));
        }
      });
    }
  }

  deleteRoom(room: Room) {
    if (confirm(`Are you sure you want to delete "${room.name}"?`)) {
      this.apiService.deleteRoom(room._id!).subscribe({
        next: () => this.loadRooms(),
        error: (err) => console.error('Error deleting room:', err)
      });
    }
  }

  toggleAvailability(room: Room) {
    const formData = new FormData();
    formData.append('isAvailable', (!room.isAvailable).toString());

    this.apiService.updateRoom(room._id!, formData).subscribe({
      next: () => this.loadRooms(),
      error: (err) => console.error('Error updating room:', err)
    });
  }

  private pollInterval: any;

  ngOnDestroy() {
    if (this.pollInterval) {
      clearInterval(this.pollInterval);
    }
  }

  startPolling() {
    this.pollInterval = setInterval(() => {
      this.loadRooms();
    }, 5000);
  }

  onImageSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedImageFile = file;
      this.roomForm.imageFile = file;
      
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreviewUrl = e.target?.result as string;
      };
      reader.readAsDataURL(file);
      (event.target as HTMLInputElement).value = '';
    }
  }
}

