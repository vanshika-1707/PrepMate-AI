# Interview AI Project Documentation

## 1. Overview

Interview AI is a full-stack web application that creates personalized interview preparation plans from a candidate's resume, self-description, and a target job description.

The application uses:

- React and Vite for the web interface
- React Router for navigation
- Express for the REST API
- MongoDB and Mongoose for persistence
- JWT cookies and bcrypt for authentication
- Google Gemini for AI-generated reports and resumes
- Puppeteer for converting generated HTML resumes into PDF files
- Multer and pdf-parse for resume upload and PDF text extraction

## 2. Project Structure

```text
GENAI/
|-- Backend/
|   |-- server.js
|   |-- src/
|   |   |-- app.js
|   |   |-- config/
|   |   |-- controllers/
|   |   |-- middlewares/
|   |   |-- models/
|   |   |-- routes/
|   |   `-- services/
|   `-- package.json
|-- Frontend/
|   |-- src/
|   |   |-- features/
|   |   |   |-- auth/
|   |   |   `-- interview/
|   |   |-- App.jsx
|   |   |-- app.routes.jsx
|   |   `-- main.jsx
|   `-- package.json
`-- docs/
    `-- documentation.md
```

## 3. System Architecture

```text
Browser
  |
  | React UI / Axios
  v
Express API (http://localhost:3000)
  |-- Authentication routes
  |-- Interview report routes
  |-- JWT verification middleware
  |-- Resume upload middleware
  |
  |-- MongoDB (users, reports, token blacklist)
  `-- Google Gemini API
        |
        `-- Puppeteer HTML-to-PDF generation
```

The frontend and backend run as separate applications. Axios sends credentials with each request so JWT authentication cookies can be used across origins.

## 4. Frontend

### Technology

- React 19
- React Router 7
- Vite 8
- Axios
- Sass

### Routes

| Route | Access | Description |
|---|---|---|
| `/login` | Public | User login |
| `/register` | Public | User registration |
| `/` | Protected | Create a report and view recent reports |
| `/interview/:interviewId` | Protected | View a generated interview plan |

### Main Features

- Restore the current session on application load
- Register and login users
- Protect routes for unauthenticated users
- Upload a resume PDF up to 3 MB
- Enter a job description and self-description
- Generate an AI interview report
- View recent reports
- Delete a report
- View technical questions, behavioral questions, skill gaps, match score, and preparation roadmap
- Download a tailored resume PDF

### Frontend Commands

Run from the `Frontend` directory:

```powershell
npm install
npm run dev
npm run build
npm run lint
npm run preview
```

The development server uses Vite and is configured to run on `http://localhost:5173`.

## 5. Backend

### Technology

- Node.js with CommonJS modules
- Express 5
- MongoDB and Mongoose
- bcryptjs
- JSON Web Tokens
- Google GenAI SDK
- Zod
- Puppeteer
- Multer
- pdf-parse

### Backend Commands

Run from the `Backend` directory:

```powershell
npm install
npm run dev
node server.js
```

The server listens on port `3000`.

## 6. Environment Configuration

Create or update `Backend/.env` with the following variables:

```dotenv
PORT=3000
MONGO_URI=<MongoDB connection string>
JWT_SECRET=<long random secret>
GOOGLE_GENAI_API_KEY=<Google Gemini API key>
```

The application currently reads:

- `MONGO_URI` for the MongoDB connection
- `JWT_SECRET` for signing and verifying authentication tokens
- `GOOGLE_GENAI_API_KEY` for Google Gemini access

### Configuration Notes

- `PORT` is declared in the environment, but `server.js` currently starts the server on fixed port `3000`.
- The existing `GEMINI_API_KEY` variable name does not match `GOOGLE_GENAI_API_KEY`, which is the name used by `ai.service.js`. Rename or add the variable as `GOOGLE_GENAI_API_KEY`.
- CORS allows `http://localhost:5173`.
- In local development, Vite proxies `/api` requests to `http://localhost:3000`. Set `VITE_API_URL` in the frontend environment when the API is hosted at a separate origin, such as in production.
- `.env` contains credentials and should not be committed to source control. The exposed database URI, JWT secret, and API key should be rotated before deployment.

## 7. Authentication

### Flow

1. The user registers or logs in.
2. The backend creates a JWT containing the user ID and username.
3. The JWT is stored in an HTTP cookie named `token`.
4. Protected routes verify the cookie with `auth.middleware.js`.
5. Logout clears the cookie and stores the JWT in the blacklist collection.

### Password Security

Passwords are hashed with bcrypt before being stored.

### Session Restoration

The frontend calls `GET /api/auth/get-me` when `AuthProvider` initializes. A successful response restores the user state. A `401` response clears the session.

## 8. API Reference

All endpoints are prefixed with `/api`.

### Authentication

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a user |
| `POST` | `/api/auth/login` | Public | Login a user |
| `GET` | `/api/auth/logout` | Public | Logout and blacklist the token |
| `GET` | `/api/auth/get-me` | Required | Return the current user |

#### Register request

```json
{
  "username": "example",
  "email": "example@example.com",
  "password": "password"
}
```

#### Login request

```json
{
  "email": "example@example.com",
  "password": "password"
}
```

### Interview Reports

| Method | Endpoint | Authentication | Description |
|---|---|---|---|
| `POST` | `/api/interview/` | Required | Generate a report |
| `GET` | `/api/interview/report/:interviewId` | Required | Get one report |
| `DELETE` | `/api/interview/report/:interviewId` | Required | Delete one report |
| `GET` | `/api/interview/` | Required | Get all reports for the user |
| `POST` | `/api/interview/resume/pdf/:interviewReportId` | Required | Generate and download a resume PDF |

### Generate Report

`POST /api/interview/` uses `multipart/form-data`:

| Field | Type | Description |
|---|---|---|
| `resume` | PDF file | Resume file, maximum 3 MB |
| `jobDescription` | Text | Target role and requirements |
| `selfDescription` | Text | Candidate background and strengths |

The backend:

1. Reads the uploaded PDF into memory.
2. Extracts PDF text.
3. Sends the resume text, job description, and self-description to Gemini.
4. Validates the structured response with Zod.
5. Stores the report in MongoDB.
6. Returns the created report.

## 9. Data Models

### User

| Field | Type | Requirements |
|---|---|---|
| `username` | String | Required and unique |
| `email` | String | Required and unique |
| `password` | String | Required, bcrypt hash |

Collection: `users`

### Interview Report

| Field | Type | Description |
|---|---|---|
| `user` | ObjectId | Reference to the report owner |
| `jobDescription` | String | Required target job description |
| `resume` | String | Extracted resume text |
| `selfDescription` | String | Candidate-provided description |
| `matchScore` | Number | Match score from 0 to 100 |
| `technicalQuestions` | Array | Technical questions, intentions, and model answers |
| `behavioralQuestions` | Array | Behavioral questions, intentions, and model answers |
| `skillGaps` | Array | Skills and severity: low, medium, or high |
| `preperationPlan` | Array | Misspelled field retained for backward compatibility |
| `title` | String | Generated job title |
| `createdAt` | Date | Added by timestamps |
| `updatedAt` | Date | Added by timestamps |

Collection: `interviewReports`

### Token Blacklist

Logged-out JWT values are stored in MongoDB so they cannot be reused.

## 10. AI Behavior

### Interview Report

The Gemini interview report request generates:

- Match score
- A random 5–8 technical questions
- A random 3–5 behavioral questions
- At least one skill gap
- A random 7–14 day preparation plan
- A suggested title

The response is constrained by a Zod-derived JSON schema. The AI prompt asks Gemini not to invent candidate experience.

### Resume PDF

The resume PDF request generates:

- A complete HTML resume
- Tailoring for the target job
- ATS-friendly structure
- A target length of approximately 1–2 pages

Puppeteer then renders the HTML and returns an A4 PDF.

## 11. Local Development

### Prerequisites

- Node.js
- npm
- MongoDB connection
- Google Gemini API key
- Compatible Chromium/Puppeteer installation

### Start the Application

Terminal 1:

```powershell
cd E:\GENAI\Backend
npm install
npm run dev
```

Terminal 2:

```powershell
cd E:\GENAI\Frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## 12. Testing and Validation

The frontend provides build and lint scripts:

```powershell
npm run build
npm run lint
```

The backend package currently has no test script beyond a placeholder:

```json
"test": "echo \"Error: no test specified\" && exit 1"
```

Recommended validation before deployment:

- Register a user and verify MongoDB persistence
- Login and confirm the authentication cookie
- Call `get-me` with and without authentication
- Logout and verify the old token is rejected
- Generate a report with a valid PDF
- Verify report ownership for two different users
- Delete and fetch reports
- Download a generated PDF
- Run the frontend build and lint scripts

## 13. Known Implementation Details and Improvements

- The preparation-plan field is spelled `preperationPlan` in the AI service and Mongoose model. The frontend handles both `preparationPlan` and `preperationPlan`.
- Authentication APIs do not consistently return errors to callers.
- Login and registration APIs perform navigation even if the request fails in some paths.
- CORS, frontend API base URLs, and backend port are hard-coded.
- Cookies are not explicitly configured with `httpOnly`, `secure`, or `sameSite` options.
- The logout endpoint is public but only needed to clear a supplied cookie.
- PDF parsing assumes `req.file` exists and does not validate every upload failure path.
- No backend automated test suite exists.
- No production deployment or environment-specific configuration is currently included.
- Credentials in the existing `.env` file should be revoked and replaced.