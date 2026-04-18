const User = require('./models/User');
const Hospital = require('./models/Hospital');
const Vaccine = require('./models/Vaccine');
const Slot = require('./models/Slot');

const seedDB = async () => {
  const adminExists = await User.findOne({ email: 'admin@hospital.com' });
  if (adminExists) return;

  console.log('Seeding initial data...');

  const apollo = await Hospital.create({
    name: 'Apollo Hospital',
    city: 'Mumbai',
    pincode: '400001'
  });

  const fortis = await Hospital.create({
    name: 'Fortis Hospital',
    city: 'Delhi',
    pincode: '110001'
  });

  const max = await Hospital.create({
    name: 'Max Healthcare',
    city: 'Mumbai',
    pincode: '400050'
  });

  const manipal = await Hospital.create({
    name: 'Manipal Hospital',
    city: 'Bangalore',
    pincode: '560001'
  });

  await User.create({
    name: 'Admin Apollo',
    email: 'admin@hospital.com',
    password: 'password123',
    role: 'admin',
    hospital: apollo._id
  });

  await User.create({
    name: 'Admin Fortis',
    email: 'admin.fortis@hospital.com',
    password: 'password123',
    role: 'admin',
    hospital: fortis._id
  });

  await User.create({
    name: 'Citizen',
    email: 'citizen@example.com',
    password: 'password123',
    role: 'citizen'
  });

  const covishield = await Vaccine.create({ name: 'Covishield', description: 'Oxford-AstraZeneca vaccine' });
  const covaxin = await Vaccine.create({ name: 'Covaxin', description: 'Bharat Biotech vaccine' });
  const sputnik = await Vaccine.create({ name: 'Sputnik V', description: 'Gamaleya Research Institute' });
  const pfizer = await Vaccine.create({ name: 'Pfizer-BioNTech', description: 'mRNA based COVID-19 vaccine' });
  const moderna = await Vaccine.create({ name: 'Moderna', description: 'mRNA based COVID-19 vaccine' });

  // Dates
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const dayAfter = new Date(Date.now() + 172800000).toISOString().split('T')[0];

  // Apollo Slots
  await Slot.create({ hospital: apollo._id, vaccine: covishield._id, date: today, price: 780, capacity: 50, booked: 10 });
  await Slot.create({ hospital: apollo._id, vaccine: covaxin._id, date: today, price: 1200, capacity: 0 }); // Out of stock
  await Slot.create({ hospital: apollo._id, vaccine: covishield._id, date: tomorrow, price: 780, capacity: 100 });
  await Slot.create({ hospital: apollo._id, vaccine: pfizer._id, date: dayAfter, price: 1500, capacity: 20 });

  // Fortis Slots
  await Slot.create({ hospital: fortis._id, vaccine: covaxin._id, date: today, price: 1150, capacity: 100, booked: 95 });
  await Slot.create({ hospital: fortis._id, vaccine: sputnik._id, date: today, price: 950, capacity: 30 });
  await Slot.create({ hospital: fortis._id, vaccine: covaxin._id, date: tomorrow, price: 1150, capacity: 200 });

  // Max Slots
  await Slot.create({ hospital: max._id, vaccine: moderna._id, date: today, price: 1800, capacity: 50, booked: 50 }); // Fully booked
  await Slot.create({ hospital: max._id, vaccine: pfizer._id, date: today, price: 1600, capacity: 40, booked: 10 });
  await Slot.create({ hospital: max._id, vaccine: covishield._id, date: tomorrow, price: 780, capacity: 150 });

  // Manipal Slots
  await Slot.create({ hospital: manipal._id, vaccine: covishield._id, date: today, price: 750, capacity: 200, booked: 50 });
  await Slot.create({ hospital: manipal._id, vaccine: covaxin._id, date: today, price: 1100, capacity: 100 });
  await Slot.create({ hospital: manipal._id, vaccine: covishield._id, date: tomorrow, price: 750, capacity: 300 });

  console.log('Massive data seeded successfully!');
};

module.exports = seedDB;
