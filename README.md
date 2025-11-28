# MERN Stack Email Scheduler

## Installation

1. **Clone the repository**
   ```bash
   git clone <your-repository-url>
   cd mern-test
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd client
   npm install
   cd ..
   ```

4. **Configure environment variables**

   Update the `.env` file with your credentials:
   ```env
   PORT=5000
   MONGODB_URI=your-mongodb-connection-string
   NODE_ENV=development
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_USER=your-email@gmail.com
   SMTP_PASS=your-app-password
   ```

## Running the Application

### Development mode (both frontend and backend):
```bash
npm run dev
```

### Backend only:
```bash
npm run server
```

### Frontend only:
```bash
npm run client
```

The backend will run on `http://localhost:5001` and the frontend on `http://localhost:3000`.
