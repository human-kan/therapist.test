Step 1: Define the core scope and roles

Start by locking the scope so it doesn’t sprawl later.
There are only two roles: Admin and Student.
Admin has full control. Students only consume content.
No social features, no comments, no likes. Just learning.
This clarity prevents feature chaos later.

Step 2: Set up the base project structure

Create the basic project skeleton with frontend, backend, and database layers clearly separated.
This is where folder structure, naming conventions, and environment configuration are finalized.
A clean structure now saves pain when editing content later.

Step 3: Implement authentication and role separation

Build login systems for Admin and Students with role-based access control.
Admin routes must be completely inaccessible to students.
Student routes must only expose learning content.
This step is the security foundation of everything that follows.

Step 4: Create the Admin Dashboard shell

Design a minimalistic admin dashboard UI with sections for content, students, and analytics.
No complex visuals. White space, simple typography, fast load times.
This step is only layout and navigation, not functionality yet.

Step 5: Build student management features

Add functionality for the admin to create, edit, activate, and deactivate student IDs.
Store student count and display the current number of active students in the dashboard.
Students should not self-register. Admin control stays absolute.

Step 6: Design structured content architecture

Define how content is organized.
For example: Course → Module → Topic → Videos and PDFs.
This structure must be stored in the database so content can be reordered or edited later.
This step is critical. If this is sloppy, editing becomes impossible later.

Step 7: Implement content uploading and editing

Allow the admin to upload videos and PDFs into the predefined structure.
Enable editing actions like rename, replace file, move between modules, or delete.
No duplication. Every content item has a single source of truth. remember for the database we are gonna use supabase, so whatever tabe to be created there the developer should know about it to proceed also give the user full code that is to be runned in supabase.

Step 8: Build the student learning interface

Create a minimal student UI that mirrors the content structure without admin controls.
Students can stream videos and open PDFs but cannot download or modify content.
The interface must feel distraction-free and focused.

Step 9: Add access control and performance safeguards

Ensure only logged-in students can access content.
Prevent direct file URL access.
Optimize video delivery and PDF loading for multiple students at once.
This step protects both content and platform stability.

Step 10: Polish, harden, and prepare for scale

Refine UI consistency, error handling, and loading states.
Add logs for admin actions and basic analytics like total views per content item.
Prepare the system so future features can be added without rewriting core logic.