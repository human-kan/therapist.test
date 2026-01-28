# Supabase Database Setup Guide

## Database Provider: Supabase

**Project URL:** https://prhugdhszpssvqpdposa.supabase.co  
**Region:** Auto-selected by Supabase

---

## Step-by-Step Setup

### 1. Access Supabase Dashboard

Go to: https://supabase.com/dashboard/project/prhugdhszpssvqpdposa

### 2. Execute Database Schemas

Navigate to **SQL Editor** in the Supabase dashboard and execute the following schema files in order:

#### **Step 1: Users Schema**
```sql
-- Copy and paste content from: database/schemas/users.sql
```
This creates:
- `public.users` table with admin/student roles
- Row Level Security (RLS) policies
- Indexes for performance

#### **Step 2: Content Schema**
```sql
-- Copy and paste content from: database/schemas/content.sql
```
This creates:
- `courses`, `modules`, `topics`, `content` tables
- Content hierarchy structure
- RLS policies for role-based access
- Indexes for performance

#### **Step 3: Analytics Schema**
```sql
-- Copy and paste content from: database/schemas/analytics.sql
```
This creates:
- `admin_actions_log` for audit trail
- `content_views` for tracking student engagement
- `content_statistics` view for analytics

---

## 3. Configure Storage Buckets

### Create Storage Buckets for Uploads

1. Navigate to **Storage** in Supabase dashboard
2. Create two buckets:

#### **Bucket 1: videos**
- Name: `videos`
- Public: No (secured access only)
- File size limit: 100MB
- Allowed MIME types: `video/mp4`, `video/webm`, `video/ogg`

#### **Bucket 2: pdfs**
- Name: `pdfs`
- Public: No (secured access only)
- File size limit: 50MB
- Allowed MIME types: `application/pdf`

### Set Storage Policies

For both buckets, create RLS policies:

**Admin upload policy:**
```sql
CREATE POLICY "Admins can upload files"
ON storage.objects FOR INSERT
WITH CHECK (
    bucket_id IN ('videos', 'pdfs') AND
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);
```

**Admin delete policy:**
```sql
CREATE POLICY "Admins can delete files"
ON storage.objects FOR DELETE
USING (
    bucket_id IN ('videos', 'pdfs') AND
    EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin')
);
```

**Student view policy:**
```sql
CREATE POLICY "Authenticated users can view files"
ON storage.objects FOR SELECT
USING (
    bucket_id IN ('videos', 'pdfs') AND
    auth.role() = 'authenticated'
);
```

---

## 4. Get Service Role Key

**Important:** You need the service role key for admin operations.

1. Go to **Settings → API** in Supabase dashboard
2. Copy the `service_role` key (not the `anon` key)
3. Update `backend/.env`:

```bash
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-from-dashboard
```

⚠️ **Never expose the service role key in client-side code!**

---

## 5. Environment Variables Summary

Your `backend/.env` should have:

```bash
# Already configured
SUPABASE_URL=https://prhugdhszpssvqpdposa.supabase.co
SUPABASE_ANON_KEY=sb_publishable_lw9USFBDRpWfnc_TmuZUyg_8_2xC7wc

# Add this from Supabase dashboard
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

---

## 6. Create First Admin User

After executing schemas, you can create the first admin user manually in Supabase:

1. Go to **Authentication → Users**
2. Click **Add User**
3. Enter email and password
4. After creation, go to **SQL Editor** and run:

```sql
INSERT INTO public.users (id, email, role, full_name, status)
VALUES (
    '<user-id-from-auth-users>', 
    'admin@tutorg.com',
    'admin',
    'System Admin',
    'active'
);
```

Replace `<user-id-from-auth-users>` with the actual UUID from auth.users.

---

## Verification Checklist

- [ ] All three schema files executed successfully
- [ ] `videos` storage bucket created
- [ ] `pdfs` storage bucket created
- [ ] Storage RLS policies configured
- [ ] Service role key added to `.env`
- [ ] First admin user created

---

## Database Structure Overview

```
Supabase Database
├── auth.users (Supabase managed)
├── public.users (Custom user data)
├── public.courses
├── public.modules
├── public.topics
├── public.content
├── public.admin_actions_log
├── public.content_views
└── Storage Buckets
    ├── videos/
    └── pdfs/
```

---

## Benefits of Supabase

✅ Built-in authentication (no need to implement JWT from scratch)  
✅ Row Level Security (automatic role-based access control)  
✅ Real-time subscriptions (for future enhancements)  
✅ Built-in file storage  
✅ Auto-generated REST API  
✅ PostgreSQL-based (full SQL capabilities)  

---

## Next Steps

Once database setup is complete, proceed to:
**Step 3: Implement authentication and role separation**

The backend is already configured to connect to Supabase!
