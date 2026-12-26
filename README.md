# StreamNest

A video sharing app in the style of YouTube. The backend is a REST API built with Express and MongoDB, and the frontend is a React app. Videos and images are stored on Cloudinary.

## Features

**Accounts**
- Sign up with a profile picture and an optional cover image
- Log in with a username or email, and log out
- Access and refresh tokens in httpOnly cookies, renewed automatically
- Change your password, name, email, picture and cover

**Videos**
- Upload a video (up to 100 MB) with a thumbnail, with a progress bar and a cancel button
- Edit the title, description and thumbnail, make a video public or private, or delete it
- Player with play and pause, seeking, mute and full screen
- View counts and watch history

**Social**
- Like videos, comments and tweets, and see how many likes each has
- Comment on videos, and edit or delete your own comments
- Post short text updates (tweets), and edit or delete them
- Subscribe to channels

**Browsing**
- Home page with the newest videos and the latest tweets from channels you follow, or from everyone if you follow none
- Sort by newest or most viewed, and search by title, description or channel
- Channel pages with videos, playlists, tweets, subscribers and subscriptions
- Playlists, liked videos and a subscriptions page
- Dashboard with your total views, likes, subscribers and videos
- Layouts for both desktop and phone screens

Search and sorting run in the browser on the loaded list of videos.

## Built with

| Part | Tools |
|---|---|
| Backend | Node.js, Express 5, MongoDB, Mongoose 9 |
| Authentication | JSON Web Tokens, bcrypt |
| File uploads | Multer, Cloudinary |
| Frontend | React 19, React Router 7, Vite 8, plain CSS |

## Getting started

You need:
- Node.js 20.19 or newer (on version 22, 22.12 or newer)
- A MongoDB database, either local or on MongoDB Atlas
- A Cloudinary account

### 1. Install

```bash
git clone https://github.com/PranavThaker/StreamNest.git
cd StreamNest
npm install
cd frontend
npm install
```

### 2. Configure

Create a file named `.env` in the project root:

```env
PORT=8000
MONGODB_URI=mongodb://127.0.0.1:27017
CORS_ORIGIN=http://localhost:5173

ACCESS_TOKEN_SECRET=a-long-random-string
ACCESS_TOKEN_EXPIRY=1d
REFRESH_TOKEN_SECRET=another-long-random-string
REFRESH_TOKEN_EXPIRY=10d

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

Leave the database name off `MONGODB_URI`. The app adds it (`full_stack_project`).

The frontend expects the API at `http://localhost:8000/api/v1`. If yours is somewhere else, copy `frontend/.env.example` to `frontend/.env` and change the address.

### 3. Run

Start the backend from the project root:

```bash
npm run dev
```

In a second terminal, start the frontend:

```bash
cd frontend
npm run dev
```

Open http://localhost:5173. Use `localhost` rather than `127.0.0.1`, because the backend only accepts requests from the address in `CORS_ORIGIN`.

To build the frontend for production, run `npm run build` inside `frontend`.

## API

All paths start with `/api/v1`. Every route except register, login, refresh token and health check needs a logged in user, identified by the `accessToken` cookie or an `Authorization: Bearer <token>` header.

### Users

| Method | Path | What it does |
|---|---|---|
| POST | `/users/register` | Create an account |
| POST | `/users/login` | Log in |
| POST | `/users/logout` | Log out |
| POST | `/users/refresh-token` | Get new tokens |
| POST | `/users/change-password` | Change password |
| GET | `/users/current-user` | The logged in user |
| PATCH | `/users/update-account` | Change name and email |
| PATCH | `/users/avatar` | Change profile picture |
| PATCH | `/users/cover-image` | Change cover image |
| GET | `/users/c/:username` | A channel's profile |
| GET | `/users/history` | Watch history |

### Videos

| Method | Path | What it does |
|---|---|---|
| GET | `/videos` | All public videos, newest first |
| POST | `/videos` | Upload a video |
| GET | `/videos/:videoId` | One video. Counts a view and adds it to history |
| PATCH | `/videos/:videoId` | Edit title, description or thumbnail |
| DELETE | `/videos/:videoId` | Delete a video |
| PATCH | `/videos/toggle/publish/:videoId` | Switch between public and private |

### Comments and tweets

| Method | Path | What it does |
|---|---|---|
| GET | `/comments/:videoId?page=1&limit=10` | A video's comments, newest first |
| POST | `/comments/:videoId` | Add a comment |
| PATCH | `/comments/c/:commentId` | Edit a comment |
| DELETE | `/comments/c/:commentId` | Delete a comment |
| POST | `/tweets` | Post a tweet |
| GET | `/tweets/latest` | Five latest tweets from channels you follow, or from everyone else |
| GET | `/tweets/user/:userId` | A user's tweets |
| PATCH | `/tweets/:tweetId` | Edit a tweet |
| DELETE | `/tweets/:tweetId` | Delete a tweet |

### Likes and subscriptions

| Method | Path | What it does |
|---|---|---|
| POST | `/likes/toggle/v/:videoId` | Like or unlike a video |
| POST | `/likes/toggle/c/:commentId` | Like or unlike a comment |
| POST | `/likes/toggle/t/:tweetId` | Like or unlike a tweet |
| GET | `/likes/videos` | Videos you liked |
| POST | `/subscriptions/c/:channelId` | Subscribe or unsubscribe |
| GET | `/subscriptions/c/:userId` | Channels a user subscribes to |
| GET | `/subscriptions/u/:channelId` | A channel's subscribers |

### Playlists

| Method | Path | What it does |
|---|---|---|
| POST | `/playlist` | Create a playlist |
| GET | `/playlist/user/:userId` | A user's playlists |
| GET | `/playlist/:playlistId` | One playlist |
| PATCH | `/playlist/:playlistId` | Change name and description |
| DELETE | `/playlist/:playlistId` | Delete a playlist |
| PATCH | `/playlist/add/:videoId/:playlistId` | Add a video |
| PATCH | `/playlist/remove/:videoId/:playlistId` | Remove a video |

### Dashboard and health

| Method | Path | What it does |
|---|---|---|
| GET | `/dashboard/stats` | Your total videos, views, likes and subscribers |
| GET | `/dashboard/videos` | All your videos, including private ones |
| GET | `/healthcheck` | Check that the server is running |

## Project structure

```
src/                  Backend
  controllers/        Request handlers
  models/             Mongoose schemas
  routes/             API routes
  middlewares/        Login check and file uploads
  utils/              Error, response and Cloudinary helpers
  db/                 Database connection
frontend/src/         Frontend
  pages/              One file per page
  components/         Pieces shared between pages
  api.js              Every call to the backend
  auth.jsx            Who is logged in
  styles.css          All styling
```
