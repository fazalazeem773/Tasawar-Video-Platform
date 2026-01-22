# Tasawar - Islamic Video Platform

An Islamic video sharing platform dedicated to spreading beneficial knowledge. Completely ad-free and supported entirely by community donations.

## Mission

Tasawar aims to be a Sadaqah Jariyah (ongoing charity) platform where Muslims can share Islamic knowledge that continues to benefit the Ummah. Content creators share for the sake of Allah, not for monetary gain.

## Features

- **User Authentication**: Register, login, JWT-based sessions
- **Video Management**: Upload, transcode (requires FFmpeg), custom thumbnails
- **Custom Video Player**: Quality selection, playback speed, fullscreen
- **Channels**: Profile pages, banners, subscription system
- **Engagement**: Likes, dislikes, comments with replies
- **Playlists**: Create and manage video playlists
- **Search & Discovery**: Full-text search, Islamic categories, trending videos
- **Notifications**: New videos, comments, subscriptions
- **Content Moderation**: Manual review workflow for Islamic compliance
- **Admin Dashboard**: Approve/reject videos, manage reports, user management

## Islamic Categories

- Quran Recitation
- Islamic Lectures
- Nasheeds
- Islamic History
- Hadith & Sunnah
- Fiqh & Rulings
- Dawah
- Family & Parenting
- Youth & Education
- Ramadan & Eid
- Hajj & Umrah
- Islamic Reminders
- Converts & New Muslims

## Tech Stack

- **Frontend**: React 18, Vite, TailwindCSS, Redux Toolkit
- **Backend**: Node.js, Express.js
- **Database**: MongoDB with Mongoose
- **Storage**: Local filesystem (configurable for cloud)

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- FFmpeg (optional, for video transcoding)

## Installation

### 1. Clone and Setup

```bash
cd tasawar
```

### 2. Backend Setup

```bash
cd server
npm install
```

Edit `.env` file if needed:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/tasawar
JWT_SECRET=your-secure-secret-key
JWT_EXPIRES_IN=7d
```

### 3. Frontend Setup

```bash
cd ../client
npm install
```

### 4. Run the Application

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

Access the app at: http://localhost:5173

## Content Guidelines

All content must:
- Be Islamic in nature and beneficial to the Ummah
- Adhere to Islamic principles of modesty
- Not contain music with instruments (nasheeds without instruments are permitted)
- Not promote any haram activities
- Be respectful and free from offensive language

## Donation Model

Tasawar operates entirely on donations:
- **No advertisements** - The platform is completely ad-free
- **No creator payments** - Content creators upload for Sadaqah Jariyah
- **Community supported** - The platform runs on voluntary donations

## Creating an Admin User

After registering a user, run the admin script:

```bash
cd server
node scripts/setAdmin.js admin@example.com
```

## Project Structure

```
tasawar video platform/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── features/       # Redux slices
│   │   ├── services/       # API calls
│   │   └── utils/          # Helpers
│   └── public/
├── server/                 # Express backend
│   ├── controllers/        # Route handlers
│   ├── models/             # Mongoose schemas
│   ├── routes/             # API routes
│   ├── middleware/         # Auth, upload, error handling
│   └── config/             # Database config
└── uploads/                # Video & image storage
    ├── videos/
    ├── thumbnails/
    └── avatars/
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Videos
- `GET /api/videos` - Browse videos
- `POST /api/videos/upload` - Upload video
- `GET /api/videos/:id` - Get video details
- `POST /api/videos/:id/like` - Like video
- `POST /api/videos/:id/dislike` - Dislike video

### Channels
- `GET /api/channels/:id` - Get channel
- `POST /api/channels/:id/subscribe` - Subscribe/unsubscribe

### Admin
- `GET /api/admin/pending` - Get pending videos
- `PUT /api/admin/videos/:id/approve` - Approve video
- `PUT /api/admin/videos/:id/reject` - Reject video

## Support the Platform

If you benefit from Tasawar, please consider donating to help cover server costs and keep the platform running. All donations go directly to maintaining the platform.

May Allah reward all contributors and make this platform a source of ongoing benefit for the Ummah.

## License

Private - All rights reserved
