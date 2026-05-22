const http = require('http');
const mongoose = require('mongoose');

const fetchFromApi = () => new Promise((resolve, reject) => {
  http.get('http://localhost:3000/api/rooms', (res) => {
    let body = '';
    res.on('data', (chunk) => body += chunk);
    res.on('end', () => {
      try {
        resolve(JSON.parse(body));
      } catch (e) {
        reject(e);
      }
    });
  }).on('error', reject);
});

(async () => {
  try {
    const apiRooms = await fetchFromApi();
    console.log('--- API rooms ---');
    apiRooms.forEach(r => console.log(r.name, '->', r.image));

    await mongoose.connect('mongodb://localhost:27017/hotel-booking');
    const Room = mongoose.model('Room', new mongoose.Schema({}, { strict: false }));
    const dbRooms = await Room.find({}, { name: 1, image: 1, images: 1 }).lean();
    console.log('--- DB rooms ---');
    dbRooms.forEach(r => console.log(r.name, '->', r.image));
    process.exit(0);
  } catch (e) {
    console.error('ERROR', e);
    process.exit(1);
  }
})();
