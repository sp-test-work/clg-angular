import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss'
})
export class ContactComponent {
  contactInfo = {
    address: '123 Luxury Avenue, Paradise City, PC 12345',
    phone: '+91 9408450288',
    email: 'reservations@luxuryhotel.com',
    hours: '24/7 Customer Support'
  };

  formData = {
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  };

  submitted: boolean = false;

  onSubmit() {
    // Store contact form data in localStorage
    localStorage.setItem('hotelContact', JSON.stringify(this.formData));
    this.submitted = true;
    
    // Reset form
    this.formData = {
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    };

    // Hide success message after 5 seconds
    setTimeout(() => {
      this.submitted = false;
    }, 5000);
  }
}

