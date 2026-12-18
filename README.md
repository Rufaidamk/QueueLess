# QueueLess 🏥

**Smart Hospital Appointment Booking & Live Queue Management System**

QueueLess is a MERN stack web application designed to simplify hospital appointments and reduce unnecessary waiting time. Patients can book appointments, track their queue position, and receive real-time updates about doctor availability.

##  Live Demo

[Open QueueLess](https://queueless-frontend-six.vercel.app/)

## Features

### Patient
- Patient registration and login
- Browse doctors and their availability
- Book and cancel appointments
- Get appointment token numbers
- Track queue position and estimated waiting time
- Receive live queue and doctor status updates

### Doctor
- Secure doctor login
- View and manage appointments
- Update availability and current status
- Complete or mark appointments as missed
- Manage profile details, qualifications and profile picture

### Admin
- Admin authentication
- Add and manage doctors
- View registered doctors

### General
- Responsive design for desktop and mobile
- Role-based access control
- Real-time updates using Socket.IO
- Cloudinary profile image uploads

## Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Axios
- React Router
- Socket.IO Client

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcrypt
- Socket.IO
- Cloudinary
- Multer

**Deployment**
- Vercel
- MongoDB Atlas

## Project Structure

```text
QueueLess/
├── frontend/
│   ├── public/
│   └── src/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   └── routes/
└── README.md
```

##  Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Rufaidamk/QueueLess.git
cd QueueLess
```

### 2. Install frontend dependencies

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

### 3. Install backend dependencies

Open another terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder with the required environment variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
ADMIN_EMAIL=your_admin_email
ADMIN_PASSWORD=your_admin_password

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

FRONTEND_URL=http://localhost:5173
```

Start the backend:

```bash
npm run server
```

*Use the actual backend start script defined in your package.json if it differs.*

##  Security

- Password hashing with bcrypt
- JWT-based authentication
- Role-based protected routes
- Environment variables for sensitive credentials

## Screenshots

### Homepage
![QueueLess Homepage](screenshots/Homepage.png)

### Patient Dashboard
![Patient Dashboard](screenshots/patient-dashboard.png)

### Doctor Dashboard
![Doctor Dashboard](screenshots/doctor-dashboard.png)

##  Author

**Rufaida M K**

GitHub: [Rufaidamk](https://github.com/Rufaidamk)

---

Built with using the MERN Stack.
