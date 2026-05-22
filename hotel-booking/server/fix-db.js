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

async function fixImages() {
  try {
    // Update rooms with missing images to use existing files or Unsplash URLs
    const updates = [
      {
        name: 'Classroom ',
        image: 'http://localhost:3000/uploads/images/image-1773331750732-589152943.jpeg',
        images: ['http://localhost:3000/uploads/images/image-1773331750732-589152943.jpeg']
      },
      {
        name: 'Deluxe Room',
        image: 'http://localhost:3000/uploads/images/image-1773332838572-30116327.jpeg',
        images: ['http://localhost:3000/uploads/images/image-1773332838572-30116327.jpeg']
      }
    ];

    for (const update of updates) {
      await Room.findOneAndUpdate(
        { name: update.name },
        { image: update.image, images: update.images }
      );
      console.log(`Updated ${update.name} with image: ${update.image}`);
    }

    console.log('Database updated successfully');
  } catch (error) {
    console.error('Error:', error);
  } finally {
    mongoose.connection.close();
  }
}

fixImages();