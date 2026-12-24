
# 🛡️ SafeHer – Women Safety Web Application

SafeHer is a women safety web application designed to help users stay aware, connected and safer during travel and everyday activities.

It provides emergency contact management, SOS assistance, live location tracking, nearby help services and an AI-powered safety assistant.

## 🌸 Project Overview

SafeHer aims to make personal safety support more accessible through a simple and user-friendly web application.

The application combines location services, emergency support features and AI-based safety guidance in one platform.

## ✨ Key Features

### 1. User Authentication
- User Registration
- Secure Login
- JWT-based authentication

### 2. SOS Emergency Assistance
- SOS confirmation panel
- Quick access to emergency helpline 112
- Current location link
- SMS message preparation for trusted contacts

### 3. Live Location
- Get current geographical location
- Display latitude and longitude
- Show location accuracy
- View current location on Google Maps

### 4. Emergency Contacts
- Add trusted emergency contacts
- View saved contacts
- Delete contacts
- Store contacts in MongoDB

### 5. Nearby Help
- Find nearby police stations
- Find hospitals and clinics
- Find pharmacies
- Find public parks
- Search nearby places within approximately 35 km

### 6. AI Safety Assistant
- AI-powered safety guidance using Gemini
- Hindi and English responses
- Travel safety suggestions
- Personal safety and cyber safety guidance

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite
- React Router

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication

### AI Integration
- Google Gemini API

### Other Services
- Browser Geolocation API
- Google Maps
- OpenStreetMap / Overpass API

## 📁 Project Structure

```text
SafeHer/
│
├── backend/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### Prerequisites

Install the following before running the project:

- Node.js
- MongoDB
- Git
- VS Code

### Step 1: Clone the Repository

```bash
git clone https://github.com/Ratna-22/SafeHer.git
```

### Step 2: Setup Backend

```bash
cd SafeHer/backend
npm install
```

Create a `.env` file inside the backend folder.

Add your own configuration:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/safeher
JWT_SECRET=your_private_secret
GEMINI_API_KEY=your_gemini_api_key
```

Never upload your actual API keys or `.env` file to GitHub.

Start the backend:

```bash
node server.js
```

### Step 3: Setup Frontend

Open another terminal:

```bash
cd SafeHer/frontend
npm install
npm run dev
```

Open the local URL shown in the terminal, usually:

```text
http://localhost:5173
```

## 🔐 Safety and Privacy Notes

- Location access requires browser permission.
- Location is displayed on the page and is not automatically shared.
- SOS SMS messages are prepared for the user to send manually.
- The application does not automatically contact emergency services.
- AI responses are informational and should not replace professional or emergency assistance.
- For immediate danger in India, call 112.

## 🚀 Future Improvements

- Automatic emergency alert integration through an authorized service
- Real-time location sharing with trusted contacts
- Improved emergency notification system
- Mobile application development
- Enhanced security and deployment
- Additional safety features

## 👩‍💻 Project Information

**Project Name:** SafeHer

**Project Type:** Women Safety Web Application

**Developed By:** Ratna Awasthi and Team

**GitHub Repository:**  
https://github.com/Ratna-22/SafeHer

---

## ❤️ Our Mission

To use technology to make safety support more accessible and help people feel more confident and connected.
