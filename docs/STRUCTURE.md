# Learning Platform - Project Structure

**Created in:** Step 2  
**Last Modified:** Step 2

---

## Directory Structure

```
tutorG/
├── frontend/                    # Frontend application
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── components/          # Reusable UI components
│   │   │   ├── admin/           # Admin-only components
│   │   │   └── student/         # Student-only components
│   │   ├── pages/               # Page components
│   │   │   ├── admin/           # Admin dashboard pages
│   │   │   └── student/         # Student learning pages
│   │   ├── services/            # API communication layer
│   │   ├── utils/               # Helper functions
│   │   ├── App.jsx              # Main app component
│   │   └── main.jsx             # Entry point
│   ├── package.json
│   └── vite.config.js
│
├── backend/                     # Backend API server
│   ├── src/
│   │   ├── controllers/         # Request handlers
│   │   │   ├── authController.js
│   │   │   ├── adminController.js
│   │   │   ├── studentController.js
│   │   │   └── contentController.js
│   │   ├── middleware/          # Express middleware
│   │   │   ├── authMiddleware.js
│   │   │   └── roleMiddleware.js
│   │   ├── routes/              # API route definitions
│   │   │   ├── authRoutes.js
│   │   │   ├── adminRoutes.js
│   │   │   ├── studentRoutes.js
│   │   │   └── contentRoutes.js
│   │   ├── models/              # Database models
│   │   ├── config/              # Configuration files
│   │   │   └── database.js
│   │   ├── utils/               # Backend utilities
│   │   └── server.js            # Express app entry point
│   ├── package.json
│   └── .env.example
│
├── database/                    # Database schemas and migrations
│   ├── schemas/
│   │   ├── users.sql            # Admin and Student tables
│   │   ├── content.sql          # Course/Module/Topic/Content tables
│   │   └── analytics.sql        # Analytics and logs
│   └── migrations/              # Database version control
│
├── uploads/                     # File storage (videos and PDFs)
│   ├── videos/
│   └── pdfs/
│
├── docs/                        # Project documentation
│   └── STRUCTURE.md             # This file
│
├── PROJECT_SCOPE.md             # Role and scope definitions (Step 1)
├── readme.md                    # 10-step implementation plan
└── .gitignore                   # Git ignore rules
```

---

## Naming Conventions

### Files
- **Components:** PascalCase (e.g., `AdminDashboard.jsx`, `StudentVideoPlayer.jsx`)
- **Utilities:** camelCase (e.g., `formatDate.js`, `validateFile.js`)
- **Routes/Controllers:** camelCase with descriptor (e.g., `authController.js`, `adminRoutes.js`)

### Folders
- **Lowercase with hyphens** for multi-word folders if needed
- Keep names short and descriptive

### Variables & Functions
- **camelCase** for JavaScript/Node.js code
- Descriptive names (avoid abbreviations unless obvious)

---

## Layer Responsibilities

### Frontend Layer
**Purpose:** User interface for both Admin and Student roles

**Technologies:** React + Vite (fast development)

**Responsibilities:**
- Render UI components
- Handle user interactions
- Communicate with backend via API calls
- Manage client-side state
- Route protection based on user role

**Key Principle:** No business logic here, only presentation and API calls

---

### Backend Layer
**Purpose:** API server and business logic

**Technologies:** Node.js + Express

**Responsibilities:**
- Authentication and authorization
- Role-based access control
- Business logic validation
- File upload handling
- Database operations
- API endpoint management

**Key Principle:** Single source of truth for all data operations

---

### Database Layer
**Purpose:** Persistent data storage

**Technologies:** PostgreSQL (structured content hierarchy needs relational DB)

**Responsibilities:**
- Store user accounts (Admin/Student)
- Store content hierarchy (Course → Module → Topic → Content)
- Store file metadata (not files themselves)
- Store analytics and logs

**Key Principle:** Normalized schema to prevent duplication

---

## Environment Configuration

### Frontend (.env)
```
VITE_API_BASE_URL=http://localhost:5000/api
```

### Backend (.env)
```
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/tutorg
JWT_SECRET=<secret-key>
FILE_UPLOAD_PATH=./uploads
MAX_FILE_SIZE=100MB
```

---

## Clean Separation Benefits

1. **Frontend changes** don't affect backend logic
2. **Backend changes** only require frontend API call updates
3. **Database schema** changes are isolated to migrations
4. **Role separation** is enforced at multiple layers (frontend routing + backend middleware)
5. **Testing** each layer independently is straightforward

---

## Notes for Future Steps

- **Step 3:** Auth middleware will live in `backend/src/middleware/`
- **Step 4:** Admin UI will be in `frontend/src/pages/admin/`
- **Step 5:** Student management API in `backend/src/controllers/adminController.js`
- **Step 6:** Content schema will be in `database/schemas/content.sql`
- **Step 7:** File uploads will go to `uploads/` directory
- **Step 8:** Student UI will be in `frontend/src/pages/student/`

