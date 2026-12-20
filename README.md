# CampusGram
Instagram-style app limited to one college (users are grouped by email domain). MERN.
Features: photo posts, video reels (vertical snap-scroll), likes, comments, follow, profiles with photo/bio, people search.

## Run
1. Start MongoDB (or use an Atlas URI in `server/.env`).
2. `cd server && cp .env.example .env && npm install && npm run dev`
3. `cd client && npm install && npm run dev`
4. Open http://localhost:5173

Uploads are saved in `server/uploads` (use Cloudinary or S3 when you deploy).
Set `ALLOW_ANY_EMAIL=false` before launch so only college emails can join.
