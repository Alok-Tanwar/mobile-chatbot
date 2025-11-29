# Express Server Template

A basic Node.js Express server with MVC architecture.

## Project Structure

```
├── config/          # Configuration files
├── controllers/     # Route controllers
├── middleware/      # Custom middleware
├── models/          # Data models
├── routes/          # API routes
├── utils/           # Utility functions
├── .env             # Environment variables
├── .gitignore       # Git ignore file
├── package.json     # Project dependencies
├── server.js        # Main application file
└── README.md        # Project documentation
```

## Installation

```bash
npm install
```

## Running the Server

Development mode with auto-restart:
```bash
npm run dev
```

Production mode:
```bash
npm start
```

## API Endpoints

### Users
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

## Environment Variables

Create a `.env` file in the root directory:
```
PORT=3000
NODE_ENV=development
```
