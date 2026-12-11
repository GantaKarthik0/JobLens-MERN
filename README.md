# JobLens – Job Description Analyzer

JobLens is a MERN stack web application that helps job seekers analyze job descriptions, identify matching skills, discover missing skills, and prepare for job opportunities.

## Features

- User Signup and Login
- JWT-based authentication
- Job Description Analysis
- Skill Matching Percentage
- Matching and Missing Skills Identification
- Personalized Preparation Recommendations
- Save Analysis History
- View Previous Analyses
- Delete Saved Analyses
- User-specific Analysis History

## Technology Stack

**Frontend**
- React.js
- Vite
- HTML
- CSS
- JavaScript

**Backend**
- Node.js
- Express.js

**Database**
- MongoDB
- Mongoose

**Authentication**
- JSON Web Token (JWT)
- bcryptjs

## Project Structure

```text
JobLens_MERN_Project/
├── client/
│   ├── public/
│   ├── src/
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   └── routes/
│   ├── .env
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd JobLens_MERN_Project
```

### 2. Install Frontend Dependencies

```bash
cd client
npm install
```

### 3. Install Backend Dependencies

Open another terminal:

bash
cd server
npm install


### 4. Configure Environment Variables

Create a `.env` file inside the server folder:

env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/joblens
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173


Use your own secure JWT secret.

### 5. Run the Backend

bash
cd server
npm run dev


### 6. Run the Frontend

bash
cd client
npm run dev

Open `http://localhost:5173` in your browser.

## How It Works

1. Register or log in to JobLens.
2. Paste a job description.
3. Enter your skills.
4. Click Analyze Job.
5. View your estimated skill match percentage.
6. Identify matching and missing skills.
7. Follow the preparation recommendations.
8. View and manage saved analyses in your history.

## Important Note

JobLens currently uses rule-based keyword matching to estimate skill compatibility. The percentage is an estimated skill match and does not guarantee job selection or eligibility.

## Future Enhancements

- AI-powered job description analysis
- Resume upload and analysis
- More advanced skill recommendations
- Improved dashboard and visualizations
- Deployment and accessibility improvements

## License

This project is developed for educational purposes.