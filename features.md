# tutorG Project Features

tutorG is a premium learning platform designed for structured content delivery and student engagement. It features distinct roles for Admins and Students, ensuring a controlled and focused learning environment.

## 👥 User Roles & Access Control

### 1. Admin Role (Full Control)
- **Account Management**: Admins have absolute authority over student accounts.
- **Content Ownership**: Full CRUD (Create, Read, Update, Delete) permissions for all educational materials.
- **System Monitoring**: Access to detailed analytics, logs, and student progress reports.
- **Resource Gating**: Admin-only routes are secured and completely inaccessible to students.

### 2. Student Role (Consume Only)
- **Content Consumption**: View assigned courses, stream videos, and read notes.
- **No Self-Registration**: Accounts are created and managed exclusively by the admin.
- **Passive Interface**: No social features (likes, comments, etc.) to maintain a distraction-free environment.
- **Restricted Access**: Cannot modify content or access administrative tools.

---

## 🛠️ Admin Features (Dashboard)

### 📈 Dashboard & Analytics
- **Overview Stats**: Real-time display of active students, study sessions, and platform usage.
- **Activity Logs**: Detailed tracking of admin actions and student platform interactions.
- **Progress Reports**: Visual breakdown of student performance and completion rates.

### 📚 Content Management System (CMS)
- **Structured Hierarchy**: Organize content into `Course` → `Module` → `Topic`.
- **Multimedia Support**:
  - **Videos**: Embed YouTube links or other video players.
  - **Notes (PDF)**: Upload and manage lecture notes and supplementary materials.
- **Cloud Storage**: Seamless integration with Supabase Storage for secure file handling.

### 🤝 Student & Request Management
- **Account Controls**: Create, edit, and toggle active/inactive status for students.
- **Access Requests**: Approve or reject manual registration requests from prospective students.

### 📣 Communication & Support
- **Global Alerts**: Send system-wide announcements with different priority levels (Success, Warning, Danger).
- **Doubt Support**: A dedicated interface to view and answer student-submitted questions. Supports image/PDF attachments for visual context.

### 🤖 AI Configuration
- **Model Tuning**: Configure parameters for the AI Teacher (Gemini integration), including system prompts and model selection.

### 📝 Test Management
- **Test Creation**: Upload test papers (PDF) and set deadlines.
- **Grading Portal**: View student submissions and provide grades/feedback directly.

---

## 🎓 Student Experience

### 🏠 Learning Dashboard
- **Study Stats**: Personalized metrics including learning streaks, total focus time, and daily averages.
- **Resume Learning**: A "Next Up" shortcut that automatically takes students back to where they left off.
- **Visual Progress**: Progress bars for each course showing video and PDF completion rates.
- **Study Trends**: Interactive charts showing focus time over the last 7 days.

### 📖 Virtual Classroom
- **Focused Navigation**: A sidebar-driven layout for easy exploration of courses, modules, and topics.
- **Integrated Player/Viewer**: Stream videos and read PDFs without leaving the platform.
- **Study Heartbeat**: An automated system that tracks study time accurately by syncing with the server every few seconds.

### 🧠 Interactive Learning Tools
- **AI Teacher (Gemini-Powered)**:
  - Multimodal chat interface (Text + Images/Files).
  - Session-based chat history to track long-term queries.
  - Specialized for answering subject-matter doubts.
- **Ask Teacher**: Submit formal doubts to the instructor with attachment support.
- **My Tests**: Portal to download assignments and upload completed work for grading.

### 🔔 Notifications & Alerts
- **Teacher Alerts**: Real-time visibility of important announcements.
- **New Content Badges**: Indicators for materials added since the last login.

---

## ⚙️ Technical Foundations
- **Frontend**: React + Vite for a fast, responsive UI.
- **Backend**: Express.js with robust middleware for security and file handling.
- **Database**: Supabase (PostgreSQL) for reliable data persistence.
- **AI Integration**: Google Gemini AI for advanced tutoring capabilities.
- **Security**: JWT-based authentication and restricted file access.
