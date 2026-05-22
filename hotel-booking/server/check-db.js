const mongoose = require('mongoose');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/hotel-booking', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Room Schema
const roomSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Standard', 'Deluxe', 'Suite', 'Presidential'], required: true },
  price: { type: Number, required: true },
  capacity: { type: Number, required: true },
  size: { type: Number, required: true },
  image: { type: String, required: true },
  images: [{ type: String }],
  description: { type: String, required: true },
  amenities: [{ type: String }],
  rating: { type: Number, default: 4.0 },
  isAvailable: { type: Boolean, default: true }
}, { timestamps: true });

const Room = mongoose.model('Room', roomSchema);

async function checkImages() {
  try {
    const rooms = await Room.find().sort({ createdAt: -1 });
    console.log('Room images in database:');
    rooms.forEach((room, index) => {
      console.log(`${index + 1}. ${room.name}: ${room.image}`);
      if (room.images && room.images.length > 0) {
        console.log(`   Images array: ${room.images.join(', ')}`);
      }
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

checkImages();