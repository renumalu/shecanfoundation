import fs from 'fs';
import path from 'path';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const DATA_DIR = path.join(process.cwd(), 'data');
const JSON_DB_PATH = path.join(DATA_DIR, 'db_local.json');

// Interface representation for local records
interface LocalDB {
  users: any[];
  volunteers: any[];
  contacts: any[];
  activities: any[];
}

// Global state for MongoDB connection
let isMongoConnected = false;

// 1. Mongoose Schemas (Only declared / initialized if mongo Uri is present, or compiled generally)
const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  createdAt: { type: Date, default: Date.now }
});

const VolunteerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  skills: { type: String, required: true },
  availability: { type: String, required: true },
  motivation: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const ContactSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  subject: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['unread', 'read', 'replied'], default: 'unread' },
  createdAt: { type: Date, default: Date.now }
});

const MongoUser = mongoose.models.User || mongoose.model('User', UserSchema);
const MongoVolunteer = mongoose.models.Volunteer || mongoose.model('Volunteer', VolunteerSchema);
const MongoContact = mongoose.models.Contact || mongoose.model('Contact', ContactSchema);

// Cast to any to bypass strict query signature mismatch from mongoose compiler
const UserStore = MongoUser as any;
const VolunteerStore = MongoVolunteer as any;
const ContactStore = MongoContact as any;

// 2. Local JSON Database Implementation
function initLocalDB(): LocalDB {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  if (fs.existsSync(JSON_DB_PATH)) {
    try {
      const content = fs.readFileSync(JSON_DB_PATH, 'utf-8');
      return JSON.parse(content);
    } catch (e) {
      console.error('Error reading JSON DB, reinitializing:', e);
    }
  }

  // Create default admin user seeded
  const salt = bcrypt.genSaltSync(10);
  const hashedPassword = bcrypt.hashSync('Admin@123', salt);

  const defaultAdmin = {
    _id: 'admin-seeded-id',
    name: 'Foundation Manager',
    email: 'admin@shecanfoundation.org',
    password: hashedPassword,
    role: 'admin',
    createdAt: new Date().toISOString()
  };

  const initialDB: LocalDB = {
    users: [defaultAdmin],
    volunteers: [],
    contacts: [],
    activities: [
      {
        id: 'act-1',
        type: 'user',
        title: 'Admin Created',
        description: 'System seeded admin account admin@shecanfoundation.org',
        timestamp: new Date().toISOString()
      }
    ]
  };

  fs.writeFileSync(JSON_DB_PATH, JSON.stringify(initialDB, null, 2));
  return initialDB;
}

function writeLocalDB(data: LocalDB) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(JSON_DB_PATH, JSON.stringify(data, null, 2));
  } catch (err) {
    console.error('Error writing to local JSON DB:', err);
  }
}

// 3. Main DB Connection Bootstrapper
export async function connectDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('mongodb+srv://...')) {
    console.log('💡 No valid MONGODB_URI found. Utilizing high-performance persistent JSON storage: data/db_local.json');
    initLocalDB();
    isMongoConnected = false;
    return;
  }

  try {
    await mongoose.connect(uri);
    isMongoConnected = true;
    console.log('✅ Successfully connected to MongoDB Atlas! Data persistence via clean models.');

    // Seed default admin in Mongo if not exists
    const adminExists = await UserStore.findOne({ email: 'admin@shecanfoundation.org' });
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Admin@123', salt);
      await UserStore.create({
        name: 'Foundation Manager',
        email: 'admin@shecanfoundation.org',
        password: hashedPassword,
        role: 'admin',
        createdAt: new Date()
      });
      console.log('🌱 Seeded default MongoDB admin account: admin@shecanfoundation.org');
    }
  } catch (error) {
    console.error('❌ Failed to connect to MongoDB Atlas, falling back to local JSON persistence.', error);
    initLocalDB();
    isMongoConnected = false;
  }
}

// 4. Abstract DB Access Methods (Type safe wrappers)
export const db = {
  // Check if mongo is live
  isMongo: () => isMongoConnected,

  // Users Operations
  users: {
    async findByEmail(email: string) {
      if (isMongoConnected) {
        return await UserStore.findOne({ email: email.toLowerCase() });
      } else {
        const local = initLocalDB();
        return local.users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
      }
    },

    async findById(id: string) {
      if (isMongoConnected) {
        return await UserStore.findById(id);
      } else {
        const local = initLocalDB();
        return local.users.find(u => u._id === id) || null;
      }
    },

    async create(userData: any) {
      const formattedEmail = userData.email.toLowerCase();
      if (isMongoConnected) {
        const newUser = await UserStore.create({
          ...userData,
          email: formattedEmail,
          createdAt: new Date()
        });
        db.activities.add('user', 'New Account Registered', `${userData.name} joined the platform.`);
        return newUser;
      } else {
        const local = initLocalDB();
        const newUser = {
          _id: 'usr_' + Math.random().toString(36).substr(2, 9),
          ...userData,
          email: formattedEmail,
          createdAt: new Date().toISOString()
        };
        local.users.push(newUser);
        writeLocalDB(local);
        db.activities.add('user', 'New Account Registered', `${userData.name} joined the platform.`);
        return newUser;
      }
    },

    async list() {
      if (isMongoConnected) {
        return await UserStore.find({}, '-password').sort({ createdAt: -1 });
      } else {
        const local = initLocalDB();
        return local.users.map(({ password, ...u }) => u);
      }
    },

    async updateRole(id: string, role: 'admin' | 'user') {
      if (isMongoConnected) {
        return await UserStore.findByIdAndUpdate(id, { role }, { new: true });
      } else {
        const local = initLocalDB();
        const user = local.users.find(u => u._id === id);
        if (user) {
          user.role = role;
          writeLocalDB(local);
          db.activities.add('user', 'User Role Adjusted', `${user.name} is now representing ${role}.`);
          return user;
        }
        return null;
      }
    }
  },

  // Volunteers Operations
  volunteers: {
    async create(volunteerData: any) {
      if (isMongoConnected) {
        const newVol = await VolunteerStore.create({
          ...volunteerData,
          createdAt: new Date()
        });
        db.activities.add('volunteer', 'New Volunteer Signup', `${volunteerData.name} registered to assist!`);
        return newVol;
      } else {
        const local = initLocalDB();
        const newVol = {
          _id: 'vol_' + Math.random().toString(36).substr(2, 9),
          ...volunteerData,
          createdAt: new Date().toISOString()
        };
        local.volunteers.push(newVol);
        writeLocalDB(local);
        db.activities.add('volunteer', 'New Volunteer Signup', `${volunteerData.name} registered to assist!`);
        return newVol;
      }
    },

    async list() {
      if (isMongoConnected) {
        return await VolunteerStore.find().sort({ createdAt: -1 });
      } else {
        const local = initLocalDB();
        return [...local.volunteers].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    },

    async delete(id: string) {
      if (isMongoConnected) {
        return await VolunteerStore.findByIdAndDelete(id);
      } else {
        const local = initLocalDB();
        const idx = local.volunteers.findIndex(v => v._id === id);
        if (idx !== -1) {
          const removed = local.volunteers.splice(idx, 1)[0];
          writeLocalDB(local);
          db.activities.add('volunteer', 'Volunteer Released', `${removed.name} record deleted.`);
          return removed;
        }
        return null;
      }
    }
  },

  // Contact Messages Operations
  contacts: {
    async create(contactData: any) {
      if (isMongoConnected) {
        const newMsg = await ContactStore.create({
          ...contactData,
          status: 'unread',
          createdAt: new Date()
        });
        db.activities.add('message', 'New Contact Message Received', `${contactData.name}: "${contactData.subject}"`);
        return newMsg;
      } else {
        const local = initLocalDB();
        const newMsg = {
          _id: 'msg_' + Math.random().toString(36).substr(2, 9),
          ...contactData,
          status: 'unread',
          createdAt: new Date().toISOString()
        };
        local.contacts.push(newMsg);
        writeLocalDB(local);
        db.activities.add('message', 'New Contact Message Received', `${contactData.name}: "${contactData.subject}"`);
        return newMsg;
      }
    },

    async list() {
      if (isMongoConnected) {
        return await ContactStore.find().sort({ createdAt: -1 });
      } else {
        const local = initLocalDB();
        return [...local.contacts].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      }
    },

    async updateStatus(id: string, status: 'unread' | 'read' | 'replied') {
      if (isMongoConnected) {
        return await ContactStore.findByIdAndUpdate(id, { status }, { new: true });
      } else {
        const local = initLocalDB();
        const msg = local.contacts.find(m => m._id === id);
        if (msg) {
          msg.status = status;
          writeLocalDB(local);
          return msg;
        }
        return null;
      }
    },

    async delete(id: string) {
      if (isMongoConnected) {
        return await ContactStore.findByIdAndDelete(id);
      } else {
        const local = initLocalDB();
        const idx = local.contacts.findIndex(m => m._id === id);
        if (idx !== -1) {
          const removed = local.contacts.splice(idx, 1)[0];
          writeLocalDB(local);
          return removed;
        }
        return null;
      }
    }
  },

  // Log Activities Tracker for Dashboard UI
  activities: {
    async list() {
      if (isMongoConnected) {
        // Return structured events based on DB elements dynamically
        const users = await UserStore.find().sort({ createdAt: -1 }).limit(5);
        const volunteers = await VolunteerStore.find().sort({ createdAt: -1 }).limit(5);
        const messages = await ContactStore.find().sort({ createdAt: -1 }).limit(5);

        const activities: any[] = [];
        users.forEach((u: any) => {
          activities.push({
            id: `usr-act-${u._id}`,
            type: 'user',
            title: 'User Onboarded',
            description: `${u.name} registered on the portal.`,
            timestamp: u.createdAt.toISOString()
          });
        });
        volunteers.forEach((v: any) => {
          activities.push({
            id: `vol-act-${v._id}`,
            type: 'volunteer',
            title: 'Volunteer Signup',
            description: `${v.name} offered to support programs.`,
            timestamp: v.createdAt.toISOString()
          });
        });
        messages.forEach((c: any) => {
          activities.push({
            id: `msg-act-${c._id}`,
            type: 'message',
            title: 'Contact Inquiry',
            description: `Message: "${c.subject}" by ${c.name}.`,
            timestamp: c.createdAt.toISOString()
          });
        });

        return activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 10);
      } else {
        const local = initLocalDB();
        return (local.activities || []).sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 10);
      }
    },

    add(type: 'user' | 'volunteer' | 'message', title: string, description: string) {
      if (!isMongoConnected) {
        const local = initLocalDB();
        if (!local.activities) local.activities = [];
        local.activities.unshift({
          id: 'act_' + Math.random().toString(36).substr(2, 9),
          type,
          title,
          description,
          timestamp: new Date().toISOString()
        });
        writeLocalDB(local);
      }
    }
  }
};
