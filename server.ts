import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { createServer as createViteServer } from 'vite';
import { db, connectDB } from './server/db.js';

// Extend Express Request interface to include 'user' properties
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: string;
        name: string;
        email: string;
        role: 'admin' | 'user';
      };
    }
  }
}

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'she_can_foundation_platform_secret_2026';

// 1. Core Middlewares
app.use(cors());
app.use(express.json());

// Logger middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// 2. Auth Middlewares
function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Access denied. Unauthenticated request.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const verified = jwt.verify(token, JWT_SECRET) as any;
    req.user = {
      id: verified.id,
      name: verified.name,
      email: verified.email,
      role: verified.role
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid or expired session token.' });
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    if (req.user && req.user.role === 'admin') {
      next();
    } else {
      res.status(403).json({ error: 'Access denied. Administrative authority required.' });
    }
  });
}

// 3. API Routes

// --- Auth Endpoints ---

// POST /api/auth/register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({ error: 'Passwords do not match.' });
    }

    // Check pre-existing email
    const existing = await db.users.findByEmail(email);
    if (existing) {
      return res.status(400).json({ error: 'An account with this email already exists.' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Default first user to admin, others to regular user unless specified (or keep strictly standard admin role)
    // To support simple first-time use experience
    const allUsersCount = await db.users.list();
    const role = (allUsersCount.length === 0) ? 'admin' : 'user';

    const user = await db.users.create({
      name,
      email: email.toLowerCase(),
      password: hashedPassword,
      role
    });

    const token = jwt.sign({
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }, JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (err: any) {
    console.error('Registration Error:', err);
    res.status(500).json({ error: err.message || 'Server error. Unable to register.' });
  }
});

// POST /api/auth/login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await db.users.findByEmail(email);
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password credentials.' });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ error: 'Invalid email or password credentials.' });
    }

    const token = jwt.sign({
      id: user._id || user.id,
      name: user.name,
      email: user.email,
      role: user.role
    }, JWT_SECRET, { expiresIn: '7d' });

    res.json({
      token,
      user: {
        id: user._id || user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt
      }
    });
  } catch (err: any) {
    console.error('Login Error:', err);
    res.status(500).json({ error: err.message || 'Server error. Unable to log in.' });
  }
});

// GET /api/auth/me
app.get('/api/auth/me', requireAuth, (req, res) => {
  res.json({ user: req.user });
});


// --- Contact Form Endpoints ---

// POST /api/contact (Public)
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;

    // Direct Validation rules
    if (!name || name.trim().length < 3) {
      return res.status(400).json({ error: 'Full name is required and must be at least 3 characters.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    const phoneClean = (phone || '').replace(/\D/g, '');
    if (!phone || phoneClean.length < 10) {
      return res.status(400).json({ error: 'Phone number must have at least 10 digits.' });
    }
    if (!subject || subject.trim().length === 0) {
      return res.status(400).json({ error: 'Subject is required.' });
    }
    if (!message || message.trim().length < 10) {
      return res.status(400).json({ error: 'Message must be at least 10 characters long.' });
    }

    const savedMsg = await db.contacts.create({
      name,
      email,
      phone,
      subject,
      message,
      status: 'unread'
    });

    res.status(201).json({
      success: true,
      message: 'Form Submitted Successfully',
      data: savedMsg
    });
  } catch (err: any) {
    console.error('Contact Submit Error:', err);
    res.status(500).json({ error: 'Unable to submit your contact message. Please try again.' });
  }
});

// GET /api/contact (Admin Only)
app.get('/api/contact', requireAdmin, async (req, res) => {
  try {
    const contacts = await db.contacts.list();
    res.json(contacts);
  } catch (err) {
    res.status(500).json({ error: 'Unable to load contact messages.' });
  }
});

// PATCH /api/contact/:id (Admin Only - Update Status)
app.patch('/api/contact/:id', requireAdmin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['unread', 'read', 'replied'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status type.' });
    }

    const updated = await db.contacts.updateStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Message not found.' });
    }

    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Unable to update message status.' });
  }
});

// DELETE /api/contact/:id (Admin Only)
app.delete('/api/contact/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await db.contacts.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Message not found.' });
    }
    res.json({ success: true, message: 'Message deleted successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to delete message.' });
  }
});


// --- Volunteer Endpoints ---

// POST /api/volunteers (Public)
app.post('/api/volunteers', async (req, res) => {
  try {
    const { name, email, phone, skills, availability, motivation } = req.body;

    if (!name || name.trim().length === 0) {
      return res.status(400).json({ error: 'Full Name is required.' });
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email || !emailRegex.test(email)) {
      return res.status(400).json({ error: 'Valid email is required.' });
    }
    if (!phone || phone.trim().length === 0) {
      return res.status(400).json({ error: 'Phone number is required.' });
    }
    if (!skills || skills.trim().length === 0) {
      return res.status(400).json({ error: 'Skills criteria is required.' });
    }
    if (!availability || availability.trim().length === 0) {
      return res.status(400).json({ error: 'Please choose availability option.' });
    }
    if (!motivation || motivation.trim().length === 0) {
      return res.status(400).json({ error: 'Motivation statement is required.' });
    }

    const newVol = await db.volunteers.create({
      name,
      email,
      phone,
      skills,
      availability,
      motivation
    });

    res.status(201).json({
      success: true,
      message: 'Volunteer registered successfully!',
      data: newVol
    });
  } catch (err) {
    console.error('Volunteer Registration Error:', err);
    res.status(500).json({ error: 'Could not submit your volunteer registration. Please try again.' });
  }
});

// GET /api/volunteers (Admin Only)
app.get('/api/volunteers', requireAdmin, async (req, res) => {
  try {
    const volunteers = await db.volunteers.list();
    res.json(volunteers);
  } catch (err) {
    res.status(500).json({ error: 'Unable to retrieve volunteers list.' });
  }
});

// DELETE /api/volunteers/:id (Admin Only)
app.delete('/api/volunteers/:id', requireAdmin, async (req, res) => {
  try {
    const deleted = await db.volunteers.delete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ error: 'Volunteer not found.' });
    }
    res.json({ success: true, message: 'Volunteer removed successfully.' });
  } catch (err) {
    res.status(500).json({ error: 'Unable to delete volunteer.' });
  }
});


// --- Users Management Endpoints (Admin Only) ---

// GET /api/users (Admin Only)
app.get('/api/users', requireAdmin, async (req, res) => {
  try {
    const users = await db.users.list();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Unable to fetch user credentials.' });
  }
});

// PATCH /api/users/:id/role (Admin Only)
app.patch('/api/users/:id/role', requireAdmin, async (req, res) => {
  try {
    const { role } = req.body;
    if (!['admin', 'user'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role assignment.' });
    }

    const updatedUser = await db.users.updateRole(req.params.id, role);
    if (!updatedUser) {
      return res.status(404).json({ error: 'User not found.' });
    }

    res.json(updatedUser);
  } catch (err) {
    res.status(500).json({ error: 'Unable to modify role designation.' });
  }
});


// --- Dashboard Stats Endpoints (Admin Only) ---

// GET /api/dashboard/stats (Admin Only)
app.get('/api/dashboard/stats', requireAdmin, async (req, res) => {
  try {
    const users = await db.users.list();
    const volunteers = await db.volunteers.list();
    const messages = await db.contacts.list();
    const activities = await db.activities.list();

    const stats = {
      totalUsers: users.length,
      totalVolunteers: volunteers.length,
      totalMessages: messages.length,
      unreadMessages: messages.filter((m: any) => m.status === 'unread').length,
      isMongo: db.isMongo(),
      recentActivity: activities
    };

    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: 'Unable to calculate system analytics.' });
  }
});


// 4. Vite React Dev / Prod Integration
async function startServer() {
  // Connect to DB (Mongo Atlas or Local File DB)
  await connectDB();

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Mount Vite dev server middleware
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 She Can Foundation Web Portal listening on http://localhost:${PORT}`);
  });
}

startServer();
