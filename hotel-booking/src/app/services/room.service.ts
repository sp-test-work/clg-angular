import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Room } from '../models/room.model';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root'
})
export class RoomService {

  constructor(private apiService: ApiService) {}

  getRooms(): Observable<Room[]> {
    return this.apiService.getRooms();
  }

  getRoomById(id: string): Observable<Room | undefined> {
    return this.apiService.getRoom(id);
  }

  getRoomsByType(type: string): Observable<Room[]> {
    if (type === 'all') {
      return this.apiService.getRooms();
    }
    return this.apiService.getRooms();
  }

  getFeaturedRooms(): Observable<Room[]> {
    return this.apiService.getRooms();
  }
}

