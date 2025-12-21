# Deployment Guide - QuickBooks Bank Statement Converter

## Prerequisites
1. GitHub account
2. Vercel account (sign up at https://vercel.com)
3. PostgreSQL database (recommended: Supabase or Neon)

## Step 1: Set Up Database

### Option A: Supabase (Recommended - Free Tier)
1. Go to https://supabase.com
2. Create a new project
3. Go to Settings > Database
4. Copy the "Connection String" (URI format)
5. Save this as your `DATABASE_URL`

### Option B: Neon (Alternative - Free Tier)
1. Go to https://neon.tech
2. Create a new project
3. Copy the connection string
4. Save this as your `DATABASE_URL`

## Step 2: Deploy to Vercel

### Using Vercel CLI (Recommended)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Login to Vercel:
```bash
vercel login
```

3. Deploy from your project directory:
```bash
cd "c:\Users\mrjoj\quickbooks desktop tool"
vercel
```

4. Follow the prompts:
   - Set up and deploy? **Y**
   - Which scope? Select your account
   - Link to existing project? **N**
   - Project name? **quickbooks-converter** (or your choice)
   - Directory? **.**
   - Override settings? **N**

5. Add environment variables:
```bash
vercel env add DATABASE_URL
vercel env add NEXTAUTH_SECRET
vercel env add NEXTAUTH_URL
```

For `NEXTAUTH_SECRET`, generate one with:
```bash
openssl rand -base64 32
```

For `NEXTAUTH_URL`, use your Vercel deployment URL (e.g., https://quickbooks-converter.vercel.app)

6. Deploy to production:
```bash
vercel --prod
```

### Using Vercel Dashboard (Alternative)

1. Push your code to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
gh repo create quickbooks-converter --private --source=. --push
```

2. Go to https://vercel.com/new
3. Import your GitHub repository
4. Configure environment variables:
   - `DATABASE_URL`: Your PostgreSQL connection string
   - `NEXTAUTH_SECRET`: Generate with `openssl rand -base64 32`
   - `NEXTAUTH_URL`: Your deployment URL (Vercel will provide this)
5. Click "Deploy"

## Step 3: Initialize Database

After deployment, run Prisma migrations:

```bash
vercel env pull .env.local
npx prisma generate
npx prisma db push
```

Or use the Vercel dashboard to run:
```bash
prisma generate && prisma db push
```

## Step 4: Test Your Deployment

1. Visit your deployment URL
2. Create a test account
3. Upload a bank statement (CSV format)
4. Verify the conversion works

## Environment Variables Reference

Required:
- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_SECRET`: Random secret for NextAuth
- `NEXTAUTH_URL`: Your deployment URL

Optional (for Stripe payments):
- `STRIPE_SECRET_KEY`
- `STRIPE_PUBLISHABLE_KEY`
- `STRIPE_WEBHOOK_SECRET`

## Troubleshooting

### Build Fails
- Check that all environment variables are set
- Verify DATABASE_URL is accessible from Vercel
- Check build logs in Vercel dashboard

### Database Connection Issues
- Ensure your database allows connections from Vercel's IP ranges
- Verify DATABASE_URL format is correct
- Check if database service is running

### Authentication Issues
- Verify NEXTAUTH_SECRET is set
- Ensure NEXTAUTH_URL matches your deployment domain
- Check that the URL includes https://

## Custom Domain (Optional)

1. Go to your project in Vercel dashboard
2. Click "Settings" > "Domains"
3. Add your custom domain
4. Follow DNS configuration instructions
5. Update `NEXTAUTH_URL` to your custom domain

## Monitoring

- View logs: `vercel logs`
- Check analytics in Vercel dashboard
- Monitor database usage in your database provider dashboard

## Support

For issues specific to this deployment, check:
- Vercel Status: https://www.vercel-status.com
- Prisma Documentation: https://www.prisma.io/docs
- Next.js Documentation: https://nextjs.org/docs


































