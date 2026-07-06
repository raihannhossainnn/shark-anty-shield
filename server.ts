import express from 'express';
import cors from 'cors';
import path from 'path';
import { sharkApiRouter } from './core/shark_api'; // ইম্পোর্ট রাউটার

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors()); // ক্রস-অরিজিন রিকোয়েস্ট হ্যান্ডেল করার জন্য
app.use(express.json());

// Shark Human Typing API রুট মাউন্ট করা হলো
app.use('/api/shark', sharkApiRouter);

// ========================================
// 🔧 ফিক্স: ফ্রন্টএন্ড স্ট্যাটিক ফাইল সার্ভিং
// ========================================

// প্রোডাকশন বিল্ডের স্ট্যাটিক ফাইল সার্ভ করুন
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
app.use(express.static(frontendDistPath));

// SPA ফলব্যাক - সব অজানা রুট index.html-এ পাঠান
app.get('*', (req, res) => {
  const indexPath = path.join(frontendDistPath, 'index.html');
  res.sendFile(indexPath, (err) => {
    if (err) {
      console.error('Error serving index.html:', err);
      res.status(500).json({ error: 'Could not serve frontend' });
    }
  });
});

// আপনার সার্ভারের অন্যান্য কোডসমূহ...
app.listen(PORT, () => {
  console.log(`🦈 Shark Engine Server running on http://127.0.0.1:${PORT}`);
  console.log(`📋 License API ready at http://127.0.0.1:${PORT}/api/license/generate`);
});
