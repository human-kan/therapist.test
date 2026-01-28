# Project Scope and Role Definition

**Last Updated:** Step 1 (Initial Definition)  
**Status:** LOCKED - Do not modify without explicit instruction

---

## Core Scope

This is a **learning platform** with strict boundaries:

### What it IS:
- Admin dashboard for content management
- Student interface for content consumption
- Video and PDF delivery system
- Structured learning content (Course → Module → Topic → Content)

### What it is NOT:
- ❌ No social features
- ❌ No comments
- ❌ No likes or reactions
- ❌ No student-to-student interaction
- ❌ No self-registration for students

---

## Role Definitions

### 1. Admin Role
**Control Level:** FULL

**Capabilities:**
- Create, edit, activate, and deactivate student accounts
- Upload, edit, delete, and organize content (videos/PDFs)
- View analytics and student activity
- Manage content structure (courses, modules, topics)
- Complete system access

**Access:** Admin-only routes, completely inaccessible to students

---

### 2. Student Role
**Control Level:** CONSUME ONLY

**Capabilities:**
- View assigned learning content
- Stream videos (no download)
- View PDFs (no download)
- Navigate content structure

**Restrictions:**
- Cannot create accounts (admin creates them)
- Cannot upload or modify content
- Cannot access admin routes
- Cannot interact with other students
- Cannot download content

---

## Design Philosophy

**Clarity over complexity:** Keep the system focused on learning delivery.  
**Admin control:** Students consume what admins provide, nothing more.  
**No feature sprawl:** This document prevents scope creep in future steps.

---

## Constraints for Future Steps

All subsequent steps (2-10) must respect these constraints:
1. Only two roles exist
2. No social features will be added
3. Admin has absolute control
4. Students are passive consumers
5. Content delivery is one-directional (admin → student)

