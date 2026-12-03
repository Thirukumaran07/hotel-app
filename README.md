# Hotel List App

CRUD app for hotels made with React, Redux, Node, Express and PostgreSQL.

## How to run

You need Node 18+ and PostgreSQL installed.

1. Create a database
   ```
   createdb -U postgres hoteldb
   ```
2. Backend
   ```
   cd backend
   cp .env.example .env     (change the password if yours is different)
   npm install
   npm run setup            (creates table and dummy data)
   npm start
   ```
3. Frontend (in another terminal)
   ```
   cd frontend
   npm install
   npm run dev
   ```
4. Open http://localhost:5173

## APIs

| Method | URL | Use |
|---|---|---|
| GET | /api/hotels?title=&minPrice=&maxPrice=&limit=&offset= | list with filters |
| GET | /api/hotels/:id | single hotel |
| POST | /api/hotels | add (form-data) |
| PUT | /api/hotels/:id | edit |
| DELETE | /api/hotels/:id | delete (add ?deleteImage=false to keep the image) |

## Note
The dummy hotels have no photos, so a placeholder is shown. Edit a hotel to upload one.
