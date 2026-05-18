# Lumina Cafe - Production Ready SaaS

A modern, production-ready cafe ordering frontend built with React, Vite, Tailwind CSS v4, and Supabase.

## Features
- **Customer Flow**: QR table check-in, premium menu browsing, cart management, and real-time order status tracking.
- **Admin Dashboard**: Protected routes via Supabase Auth, live order queue via Supabase Realtime, QR code generator, and full CRUD menu management with image uploads.
- **UI/UX**: Dark mode aesthetic, Framer Motion animations, toast notifications, responsive design, and accessible components.

## Setup Instructions

### 1. Supabase Setup
1. Create a new Supabase project.
2. Go to the SQL Editor and run the provided SQL script to create tables and RLS policies.
3. Go to **Storage** and create a new public bucket named `menu_images`.
4. Go to **Authentication** and ensure Email/Password provider is enabled.

### 2. Environment Variables
Create a `.env.local` file in the root directory and add your Supabase credentials:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Installation
```bash
npm install
npm run dev
```

### 4. Admin Account Setup
- Navigate to `http://localhost:5173/admin/signup` to create your first admin account.
- Once created, you can log in at `/admin/login` to access the dashboard.

## Deployment
This project is configured for Vercel deployment. It includes a `vercel.json` file to handle React Router's SPA routing.

1. Push your code to GitHub.
2. Import the repository into Vercel.
3. Add the `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` to the Vercel Environment Variables.
4. Deploy!
