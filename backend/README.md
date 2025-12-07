# Express Backend Service

A Node.js Express backend service with MongoDB integration.

## Getting Started

### Prerequisites

- Node.js (v14 or higher)
- MongoDB (local installation or MongoDB Atlas)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env` and configure your environment variables:
   ```bash
   cp .env.example .env
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

   Or start the production server:
   ```bash
   npm start
   ```

## Project Structure

```
src/
├── controllers/    # Business logic
├── models/        # Database models
├── routes/        # API routes
└── web.js         # Main application file
```

## Environment Variables

- `PORT` - Server port (default: 3000)
- `MONGODB_URI` - MongoDB connection string
- `NODE_ENV` - Environment mode (development/production)

## API Endpoints

- `GET /` - Health check endpoint

## License

MIT