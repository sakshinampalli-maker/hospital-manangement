require('dotenv').config();
const connectDB = require('../config/db');
const seedDatabase = require('./seedData');

const run = async () => {
  await connectDB();
  await seedDatabase({ force: true });
  console.log('Database seed complete.');
  process.exit(0);
};

run().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
