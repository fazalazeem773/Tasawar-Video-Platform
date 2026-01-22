const mongoose = require('mongoose');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const User = require('../models/User');

const setAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    const email = process.argv[2] || 'fazalazeem773@gmail.com';

    const user = await User.findOneAndUpdate(
      { email },
      { role: 'admin' },
      { new: true }
    );

    if (user) {
      console.log(`Success! ${user.email} is now an admin.`);
      console.log(`Username: ${user.username}`);
      console.log(`Role: ${user.role}`);
    } else {
      console.log(`User with email ${email} not found.`);
      console.log('Make sure to register this account first.');
    }

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

setAdmin();
