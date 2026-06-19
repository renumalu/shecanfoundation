# She Can Foundation Portal 🌸

A premium, production-ready full-stack Non-Governmental Organization (NGO) Management Web Application for the **She Can Foundation** — a women's empowerment NGO dedicated to providing education support, skill development bootcamps, and leadership coaching.

---

## 🌟 Visual Theme & Design Systems

- **Primary Accent (`#6C63FF`)**: A gorgeous editorial soft violet prioritizing modern tech-forward trust.
- **Secondary Accent (`#FF6B9A`)**: A high-impact rose pink representing feminine resilience and focus.
- **Backgrounds (`#F8F9FA` / `#0F0E17`)**: High-contrast, sleek typography settings supporting fluid transition grids.
- **Aesthetic Pairings**: Clean, elegant **Outfit** displays for main program cards and headers, paired with **Inter** body text and **JetBrains Mono** for developer diagnostics.
- **Glassmorphism**: Backdrop blur overlays with responsive border glowing, interactive counts, and smooth CSS keyframe animations.
- **Dark Mode**: Supports a persistent, customized, site-wide dark mode toggle saving user preferences automatically.

---

## 🛠️ Unified Tech Stack

### Frontend Architecture
- **React 18+ (Vite Integration)**: SPA layout leveraging high-speed interactive rendering.
- **Tailwind CSS**: Direct utility properties with elegant CSS-variables support.
- **Motion (`motion/react`)**: Immersive, stutter-free animations, modal overlays, slide notifications, and tab transitions.
- **Lucide Icons**: Consistent, high-performance typography-aligned SVG icons.

### Backend Routing Services
- **Node.js + Express.js**: Modular routers parsing queries and validating inputs securely.
- **JSON Web Tokens (JWT)**: Cryptographically secured bearer tokens used for role-based sessions (`role: 'admin' | 'user'`).
- **BcryptJS**: 100% pure JavaScript password salting and hashing, guaranteeing cross-device compilation safety.
- **CORS & CORS Proxies**: Safe, authenticated headers managing domain calls.

### Dual Database Engine (`server/db.ts`)
- **Mode A (MongoDB Atlas + Mongoose)**: Production mode. Active connection schema mapping `User`, `Volunteer`, and `Contact` parameters dynamically.
- **Mode B (Local Container File Storage - Fallback)**: Active sandbox layout saving records directly to `/data/db_local.json` inside the container if `MONGODB_URI` is not supplied. This guarantees **instant, out-of-the-box operation and continuous persistence in the AI Studio preview window**!

---

## 🔒 Default Administrator Account

The system automatically initializes a seeded admin account inside whichever database mode is loaded first:

* **Email**: `admin@shecanfoundation.org`
* **Password**: `Admin@123`
* **Role**: `admin`

---

## 🧭 Database Schemas

### 1. User Model
```typescript
interface User {
  id: string;      // MongoDB _id or local uuid-hash
  name: string;    // Registration Full Name
  email: string;   // Unique, normalized to lowercase
  password: string;// Hashed via bcrypt (10 salt rounds)
  role: 'admin' | 'user'; 
  createdAt: Date;
}
```

### 2. Volunteer Model
```typescript
interface Volunteer {
  id: string;
  name: string;
  email: string;
  phone: string;
  skills: string;       // Core competency segments
  availability: string; // 'weekday' | 'weekend' | 'flexible'
  motivation: string;   // Narrative statement
  createdAt: Date;
}
```

### 3. Contact Inquiry Model
```typescript
interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'replied';
  createdAt: Date;
}
```

---

## 📡 REST API Specifications

### Security Middlewares
- `requireAuth`: Inspects `Authorization: Bearer <JWT_TOKEN>`. Rejects invalid or expired sessions.
- `requireAdmin`: Cascades from auth validation; checks if `user.role === 'admin'`. Blocks non-admin callers.

### Endpoints List

#### 1. Session Identity
- `POST /api/auth/register` - Creates a new user account (returns token).
- `POST /api/auth/login` - Verifies password hash and logs in (returns token).
- `GET /api/auth/me` - Resolves token to active user metrics.

#### 2. Public Submissions
- `POST /api/contact` - Publishes a contact message. Form validated inline.
- `POST /api/volunteers` - Registers a new volunteer under the system roster.

#### 3. Administrative Methods (Admin Only)
- `GET /api/contact` - Retrieves all communication entries sorted chronologically.
- `PATCH /api/contact/:id` - Adjusts status level between `unread`, `read`, and `replied`.
- `DELETE /api/contact/:id` - Deletes the contact record permanently.
- `GET /api/volunteers` - Lists all submitted volunteers.
- `DELETE /api/volunteers/:id` - Deletes a volunteer registration.
- `GET /api/users` - Inspects registered accounts.
- `PATCH /api/users/:id/role` - Modifies roles between `user` and `admin`.
- `GET /api/dashboard/stats` - Pulls statistical counts (Total counts, unread inquiries ratio) and structured audit streams.

---

## 📦 Local Installation & Setup

1. **Clone & Setup directory**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables** (`.env`):
   Create a `.env` in the root (matching `.env.example` configurations):
   ```env
   MONGODB_URI="mongodb+srv://<USER>:<PASS>@cluster.mongodb.net/shecan"
   JWT_SECRET="YOUR_SECURE_JWT_KEY_HERE"
   ```
   *(If you omit `MONGODB_URI`, the server will log a tip and boot instantly in local sandbox mode utilizing `data/db_local.json`!)*

3. **Launch Dev Server**:
   ```bash
   npm run dev
   ```
   *The server starts listening on port 3000.*

---

## 🚀 Build & Production Deployment

To bundle both Vite bundles and Express TypeScript:

```bash
npm run build
npm start
```

### Production Build Flow
- Vite compiles client files into a static `/dist` directory.
- `esbuild` bundles, strips types, compiles `/server.ts` into a fast, standalone production executable `dist/server.cjs`.
- Express automatically serves `/dist` assets under static routing, handling React SPA redirections.
- This bundle runs seamlessly inside container frameworks like **Google Cloud Run**, AWS Elastic Container Service, or Heroku Dynos on the assigned entry port.
