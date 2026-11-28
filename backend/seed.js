// Creates the coordinator account (coordinators cannot self-register).
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const email = process.env.COORDINATOR_EMAIL;
  if (await User.findOne({ email })) { console.log('Coordinator already exists'); return process.exit(0); }
  await User.create({
    name: 'Coordinator', email, role: 'coordinator',
    password: await bcrypt.hash(process.env.COORDINATOR_PASSWORD, 10),
  });
  console.log('Coordinator created:', email);
  process.exit(0);
})();
