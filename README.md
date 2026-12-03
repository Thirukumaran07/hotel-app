# Hotel List App

CRUD app for hotels made with React, Redux, Node, Express and PostgreSQL.

## How to run

1. Create a database
   ```
   createdb -U postgres hoteldb
   ```
2. Backend
   ```
   cd backend
   cp .env     
   npm install
   npm run setup            
   npm start
   ```
3. Frontend (in another terminal)
   ```
   cd frontend
   npm install
   npm run dev
   ```
4. Open http://localhost:5173
