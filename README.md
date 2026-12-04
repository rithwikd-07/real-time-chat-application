# Real-Time Chat Application

A real-time chat app with a React and Vite client and an Express, Socket.IO server. Users can join with a display name, exchange messages, and see who is currently connected.

## Requirements

- Node.js 20.19+ or 22.12+
- npm

## Run locally

Open two terminals from the project root.

### Start the server

```powershell
cd server
npm install
npm start
```

The Socket.IO server listens on `http://localhost:5000`.

### Start the client

```powershell
cd client
npm install
npm run dev
```

Open the Vite URL shown in the terminal (usually `http://localhost:5173`). The client connects to the local server at `http://localhost:5000`.

## Project structure

- `client/` — React UI and Vite configuration
- `server/` — Express and Socket.IO server

