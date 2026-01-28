/*
  One-time admin seed script.
  Run: node seedAdmin.js

  Notes:
  - This script is NOT exposed via HTTP. It's a standalone script.
  - It will create an admin user with email admin@shopx.com and password admin123
    only if a user with that email does not already exist.
  - Password is hashed using bcrypt before insertion.
*/

const dotenv = require('dotenv');
dotenv.config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI){
  console.error('MONGODB_URI is not set. See .env.example');
  process.exit(1);
}

async function run(){
  try{
    await mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB');

    const email = 'admin@shopx.com';
    const normalized = String(email).toLowerCase().trim();

    const existing = await User.findOne({ email: normalized });
    if (existing){
      console.log('Admin user already exists:', normalized);
      await mongoose.disconnect();
      return process.exit(0);
    }

    const plain = 'admin123';
    const hashed = await bcrypt.hash(plain, 10);

    // Insert directly into the collection to avoid model pre-save hooks double-hashing.
    const now = new Date();
    const doc = { name: 'admin', email: normalized, password: hashed, role: 'admin', createdAt: now, updatedAt: now };
    const col = mongoose.connection.collection(User.collection.name);
    await col.insertOne(doc);
    console.log('Admin user created:', normalized);
    await mongoose.disconnect();
    process.exit(0);
  } catch(err){
    console.error('Failed to seed admin user', err);
    try{ await mongoose.disconnect(); }catch(e){}
    process.exit(1);
  }
}

run();
