import mongoose from 'mongoose';
import { config } from 'dotenv';

config({ quiet: true });

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://admin:secret@localhost:27017/bank_api?authSource=admin';

async function seedAccounts() {
  try {
    const Account = mongoose.model('Account');
    const User = mongoose.model('User');

    // Check if accounts exist
    const accountCount = await Account.countDocuments();
    if (accountCount > 0) {
      console.log('Accounts already exist, skipping seeding');
      return;
    }

    // Find an existing user (e.g., admin user)
    const adminUser = await User.findOne({ role: 'admin' });
    if (!adminUser) {
      console.log('No admin user found for seeding accounts. Please create a user first.');
      return;
    }

    // Seed test accounts
    const testAccounts = [
      {
        userId: adminUser._id,
        balance: 1000,
        accountNumber: '1234567890',
      },
      {
        userId: adminUser._id,
        balance: 500,
        accountNumber: '0987654321',
      },
    ];

    await Account.insertMany(testAccounts);
    console.log('Successfully seeded accounts:', testAccounts);
  } catch (error) {
    console.error('Error seeding accounts:', error);
  }
}

async function connectDB() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('MongoDB connected');

    // Run seeder after connection
    await seedAccounts();
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

export default connectDB;