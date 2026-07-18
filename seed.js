import mongoose from 'mongoose';
import dotenv from 'dotenv';
import connectDB from './backend/config/db.js';
import User from './backend/models/User.js';
import Product from './backend/models/Product.js';

dotenv.config();

connectDB();

const importData = async () => {
  try {
    await Product.deleteMany();
    await User.deleteMany();

    const createdUsers = await User.insertMany([
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'password123',
        isAdmin: true,
      }
    ]);

    const adminUser = createdUsers[0]._id;

    const sampleProducts = [
      {
        name: 'Sony PlayStation 5 Console',
        image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&q=80&w=600',
        description: 'The PS5 console unleashes new gaming possibilities that you never anticipated. Experience lightning fast loading with an ultra-high speed SSD.',
        brand: 'Sony',
        category: 'Electronics',
        price: 499.99,
        countInStock: 10,
        rating: 4.8,
        numReviews: 12,
        user: adminUser,
      },
      {
        name: 'Apple iPhone 14 Pro',
        image: 'https://images.unsplash.com/photo-1678652197831-2d180705cd2c?auto=format&fit=crop&q=80&w=600',
        description: 'A magical new way to interact with iPhone. A vital new safety feature designed to save lives. And an innovative 48MP camera.',
        brand: 'Apple',
        category: 'Electronics',
        price: 999.99,
        countInStock: 7,
        rating: 4.9,
        numReviews: 24,
        user: adminUser,
      },
      {
        name: 'Canon EOS R5 Mirrorless Camera',
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=600',
        description: 'Re-think what a camera can do. 45 megapixel full-frame sensor, 8K video, 20 fps continuous shooting.',
        brand: 'Canon',
        category: 'Electronics',
        price: 3899.00,
        countInStock: 5,
        rating: 4.7,
        numReviews: 8,
        user: adminUser,
      },
      {
        name: 'Nike Air Max 270',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&q=80&w=600',
        description: 'Nike\'s first lifestyle Air Max brings you style, comfort and big attitude in the Nike Air Max 270.',
        brand: 'Nike',
        category: 'Fashion',
        price: 150.00,
        countInStock: 25,
        rating: 4.5,
        numReviews: 41,
        user: adminUser,
      },
      {
        name: 'Samsung 49" Odyssey G9 Gaming Monitor',
        image: 'https://images.unsplash.com/photo-1527443195645-1133f7f28990?auto=format&fit=crop&q=80&w=600',
        description: 'Get your head in the game with the 49 inch Odyssey G9, which matches the curve of the human eye.',
        brand: 'Samsung',
        category: 'Electronics',
        price: 1399.99,
        countInStock: 3,
        rating: 4.9,
        numReviews: 18,
        user: adminUser,
      },
      {
        name: 'Premium Leather Smart Watch Band',
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=600',
        description: 'Crafted from premium genuine leather with high quality stainless steel buckle.',
        brand: 'Generic',
        category: 'Accessories',
        price: 49.99,
        countInStock: 50,
        rating: 4.2,
        numReviews: 7,
        user: adminUser,
      }
    ];

    await Product.insertMany(sampleProducts);

    console.log('Data Imported!');
    process.exit();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exit(1);
  }
};

importData();
