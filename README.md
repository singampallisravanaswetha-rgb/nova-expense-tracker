# 💰 NovaExpense – Personal Expense Tracker

A full-stack Personal Expense Tracker built using the MERN stack to help users manage their daily expenses, monitor monthly budgets, and understand their spending habits through interactive charts.

## 🌐 Live Demo

- Live Website:(https://nova-expense-tracker-tan.vercel.app/)
- **Backend API:** https://nova-expense-tracker-k5p1.onrender.com

## 📌 Project Overview

NovaExpense is a web-based expense management application that allows users to track their personal expenses in one place. Users can securely create an account, manage transactions, set monthly budgets, and analyze their spending patterns through visual reports.

The application provides a clean, responsive interface with dark and light themes.

## ✨ Features

- User Registration and Login
- JWT-based Authentication
- Add, Edit, and Delete Expenses
- Expense Categorization
- Search and Filter Expenses
- Monthly Budget Management
- Budget Usage and Remaining Balance Tracking
- Interactive Pie Charts and Bar Charts
- Dashboard with Expense Statistics
- Profile Settings
- Change Password
- Dark and Light Mode
- Responsive User Interface

## 🛠️ Tech Stack

**Frontend**
- React.js
- Vite
- Tailwind CSS
- Axios
- Recharts
- React Icons

**Backend**
- Node.js
- Express.js
- JWT Authentication

**Database**
- MongoDB Atlas
- Mongoose

**Deployment**
- Vercel – Frontend
- Render – Backend
- MongoDB Atlas – Database Hosting

## 📂 Project Structure

```text
expense-tracker/
│
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   └── package.json
│
├── server/
│   ├── config/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd expense-tracker
```

### 2. Backend Setup

```bash
cd server
npm install
```

Create a `.env` file inside the server folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
node server.js
```

### 3. Frontend Setup

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside the client folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed in the terminal.

## 📊 Dashboard

The dashboard provides:
- Total Expenses
- Current Month Expenses
- Average Expense
- Monthly Spending Analysis
- Category-wise Expense Distribution
- Monthly Budget Overview

## 🔐 Security

- Password hashing
- JWT-based protected routes
- Environment variables for sensitive configuration
- User-specific expense management

## 🚀 Future Improvements

- Export expenses to PDF and Excel
- Recurring expense management
- Advanced financial reports
- Expense reminders
- Additional dashboard analytics

## 👩‍💻 Author

Singampalli Venkata Sravana Swetha

GitHub: (https://github.com/singampallisravanaswetha-rgb)

## 📄 License

This project is open-source and available under the MIT License.
