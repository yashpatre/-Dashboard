require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const multer = require('multer');
const XLSX = require('xlsx');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve static files
const frontendPath = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendPath));

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ MongoDB error:', err));

// User schema
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  isAdmin: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false }
});
const User = mongoose.model('User', userSchema);

// History schema
const historySchema = new mongoose.Schema({
  userEmail: String,
  filename: String,
  timestamp: { type: Date, default: Date.now }
});
const History = mongoose.model('History', historySchema);

// Multer config
const storage = multer.memoryStorage();
const upload = multer({ storage });

// Register route
app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;
  const hashed = await bcrypt.hash(password, 10);
  try {
    const newUser = new User({ name, email, password: hashed });
    await newUser.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    res.status(400).json({ error: 'Email already exists' });
  }
});

// Login route
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  // Check for default admin
  if (email === 'admin@gmail.com' && password === 'admin') {
    return res.json({ isAdmin: true, message: 'Admin login successful!' });
  }

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });
  if (user.isBlocked) return res.status(403).json({ error: 'User is blocked' });

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) return res.status(401).json({ error: 'Invalid email or password' });

  res.json({
    message: `Login successful! Welcome ${user.name}`,
    username: user.name,
    email: user.email,
    isAdmin: user.isAdmin
  });
});

// Excel upload route
app.post('/api/upload', upload.single('file'), async (req, res) => {
  const { email } = req.body;
  try {
    const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonData = XLSX.utils.sheet_to_json(sheet);

    await History.create({ userEmail: email, filename: req.file.originalname });

    res.json({ data: jsonData });
  } catch (err) {
    res.status(500).json({ message: 'File processing error' });
  }
});

// Get history for user
app.get('/api/history', async (req, res) => {
  const { email } = req.query;
  const history = await History.find({ userEmail: email }).sort({ timestamp: -1 });
  res.json(history);
});

// Admin: get all users
app.get('/api/admin/users', async (req, res) => {
  const users = await User.find().select('-password');
  res.json(users);
});

// Admin: block/unblock user
app.post('/api/admin/block', async (req, res) => {
  const { email, block } = req.body;
  await User.updateOne({ email }, { isBlocked: block });
  res.json({ message: `User ${block ? 'blocked' : 'unblocked'} successfully.` });
});

// Admin: promote to admin
app.post('/api/admin/promote', async (req, res) => {
  const { email } = req.body;
  await User.updateOne({ email }, { isAdmin: true });
  res.json({ message: 'User promoted to admin.' });
});

// Admin: delete user
app.post('/api/admin/delete', async (req, res) => {
  const { email } = req.body;
  await User.deleteOne({ email });
  res.json({ message: 'User deleted.' });
});

// Routes
app.get('/', (req, res) => res.sendFile(path.join(frontendPath, 'index.html')));
app.get('/dashboard', (req, res) => res.sendFile(path.join(frontendPath, 'dashboard.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(frontendPath, 'admin.html')));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`✅ Server running on http://localhost:${PORT}`));
