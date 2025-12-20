# 🚀 BankToQB Setup Guide

Complete step-by-step guide to get your app running locally and deployed to production.

---

## 📋 Prerequisites

Before you begin, make sure you have:

- **Node.js 18+** installed ([Download](https://nodejs.org/))
- **PostgreSQL** database (local or cloud)
- **Stripe account** (for payments) - [Sign up free](https://stripe.com)
- **Git** installed
- **Code editor** (VS Code recommended)

---

## 🛠️ Step 1: Install Dependencies

Open your terminal in the project directory and run:

```bash
npm install
```

This will install all required packages (~2-3 minutes).

---

## 🗄️ Step 2: Set Up Database

### Option A: Local PostgreSQL

1. Install PostgreSQL on your machine
2. Create a new database:
   ```bash
   createdb banktoqb
   ```
3. Your connection string will be:
   ```
   postgresql://localhost:5432/banktoqb
   ```

### Option B: Cloud PostgreSQL (Recommended)

Use a free tier from:

- **Neon** (https://neon.tech) - Best for Next.js
- **Supabase** (https://supabase.com) - Includes auth
- **Railway** (https://railway.app) - Easy setup

After creating your database, copy the connection string.

---

## 🔑 Step 3: Set Up Environment Variables

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and fill in your values:

```env
# Database (from Step 2)
DATABASE_URL="postgresql://user:pass@host:5432/banktoqb"

# NextAuth (generate a random secret)
NEXTAUTH_SECRET="your-secret-here"
NEXTAUTH_URL="http://localhost:3000"

# Stripe (from Step 4)
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRICE_ID="price_..."
```

### Generate NEXTAUTH_SECRET:

Run this in terminal:
```bash
openssl rand -base64 32
```

---

## 💳 Step 4: Set Up Stripe

### 4.1: Get API Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys)
2. Copy **Publishable key** → `STRIPE_PUBLISHABLE_KEY`
3. Copy **Secret key** → `STRIPE_SECRET_KEY`

### 4.2: Create Product & Price

1. Go to [Products](https://dashboard.stripe.com/test/products)
2. Click **+ Add Product**
3. Fill in:
   - Name: `BankToQB Professional`
   - Description: `Unlimited conversions`
   - Pricing: `$29.00 USD/month` (recurring)
4. Click **Save Product**
5. Copy the **Price ID** (starts with `price_`) → `STRIPE_PRICE_ID`

### 4.3: Set Up Webhooks

1. Go to [Webhooks](https://dashboard.stripe.com/test/webhooks)
2. Click **+ Add endpoint**
3. Endpoint URL: `http://localhost:3000/api/stripe/webhook` (for local testing)
4. Select events to listen to:
   - `checkout.session.completed`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
5. Click **Add endpoint**
6. Copy **Signing secret** → `STRIPE_WEBHOOK_SECRET`

**Note:** For local testing, you'll need to use Stripe CLI (see Testing section below)

---

## 🗃️ Step 5: Initialize Database

Run Prisma migrations to create your database tables:

```bash
npm run db:push
```

This creates all the tables defined in `prisma/schema.prisma`.

**Verify it worked:**
```bash
npm run db:studio
```

This opens Prisma Studio in your browser where you can view your database.

---

## ▶️ Step 6: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

You should see the landing page! 🎉

---

## 🧪 Step 7: Test the App

### Test User Registration:

1. Go to `/sign-up`
2. Create an account with:
   - Name: Test User
   - Email: test@example.com
   - Password: password123
3. You should be redirected to `/dashboard`

### Test CSV Upload:

1. Download a sample CSV from your bank OR create one:

```csv
Date,Description,Amount
01/15/2025,STARBUCKS #1234,-5.67
01/14/2025,PAYROLL DEPOSIT,2500.00
01/14/2025,AMAZON.COM,-42.19
01/13/2025,ATM WITHDRAWAL,-100.00
```

Save as `test.csv`

2. Go to `/convert`
3. Upload the CSV file
4. You should see the editor with transactions
5. Click **Generate IIF**
6. Download the IIF file
7. Open it in a text editor to verify format

---

## 🧪 Step 8: Test Stripe (Local)

To test Stripe webhooks locally, you need Stripe CLI:

### Install Stripe CLI:

**Mac:**
```bash
brew install stripe/stripe-cli/stripe
```

**Windows:**
Download from [Stripe CLI](https://stripe.com/docs/stripe-cli)

### Forward Webhooks:

```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

This gives you a webhook secret starting with `whsec_...`

Update your `.env`:
```env
STRIPE_WEBHOOK_SECRET="whsec_..."
```

### Test Payment Flow:

1. Go to `/account`
2. Click **Upgrade to Professional**
3. Use test card: `4242 4242 4242 4242`
4. Expiry: Any future date (e.g., `12/34`)
5. CVC: Any 3 digits (e.g., `123`)
6. Submit payment

If successful, your subscription status should update to "active"!

---

## 🚀 Step 9: Deploy to Production

### Recommended: Vercel (Easiest)

1. **Push code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel:**
   - Go to [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add environment variables (same as `.env`)
   - Click **Deploy**

3. **Update Stripe webhook:**
   - Go to Stripe Dashboard → Webhooks
   - Add new endpoint: `https://your-domain.vercel.app/api/stripe/webhook`
   - Update `STRIPE_WEBHOOK_SECRET` in Vercel

---

## 🔧 Common Issues & Solutions

### Issue: "Connection refused" database error

**Solution:** Make sure PostgreSQL is running:
```bash
# Check if running (Mac)
brew services list

# Start PostgreSQL (Mac)
brew services start postgresql
```

### Issue: "Invalid NEXTAUTH_SECRET"

**Solution:** Generate a new one:
```bash
openssl rand -base64 32
```

### Issue: Stripe webhook not working

**Solution:** Make sure Stripe CLI is running:
```bash
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

### Issue: CSV parsing fails

**Solution:** Check your CSV format:
- Must have headers in first row
- Date format: MM/DD/YYYY
- No empty rows

### Issue: IIF file won't import to QuickBooks

**Solution:** 
- Make sure you're using QuickBooks Desktop (not Online)
- File must have `.iif` extension
- Try File → Utilities → Import → IIF Files

---

## 📁 Project Structure

```
banktoqb/
├── app/
│   ├── (auth)/              # Login/signup pages
│   ├── (dashboard)/         # Dashboard, convert, account pages
│   ├── api/                 # API routes
│   │   ├── auth/           # Signup/login endpoints
│   │   ├── conversions/    # Conversion CRUD
│   │   └── stripe/         # Stripe integration
│   └── page.tsx            # Landing page
├── components/             # React components
│   ├── Button.tsx
│   └── FileUpload.tsx
├── lib/
│   ├── csv-parser.ts      # CSV parsing logic
│   ├── iif-generator.ts   # IIF generation
│   ├── prisma.ts          # Database client
│   ├── stripe.ts          # Stripe utilities
│   └── utils.ts           # Helper functions
├── prisma/
│   └── schema.prisma      # Database schema
└── package.json
```

---

## 🎯 Next Steps

Now that your MVP is running, here's what to build next:

### Priority 1: Polish Core Features
- [ ] Add proper session management (NextAuth.js)
- [ ] Implement file storage (AWS S3 or Cloudflare R2)
- [ ] Add loading states and error handling
- [ ] Improve mobile responsiveness

### Priority 2: Add Premium Features
- [ ] Rules engine (categorization)
- [ ] Bulk uploads
- [ ] Export history
- [ ] Account reconciliation

### Priority 3: Growth Features
- [ ] PDF support (use pdf-parse or PDF.co API)
- [ ] Multi-user (accountant) features
- [ ] Analytics dashboard
- [ ] API access

---

## 📚 Resources

- **Next.js Docs:** https://nextjs.org/docs
- **Prisma Docs:** https://www.prisma.io/docs
- **Stripe Docs:** https://stripe.com/docs
- **AG-Grid Docs:** https://www.ag-grid.com/react-data-grid/
- **QuickBooks IIF Format:** https://quickbooks.intuit.com/learn-support/en-us/help-article/import-export-data/import-iif-files-into-quickbooks-desktop/L9vpjTsRj_US_en_US

---

## 🆘 Need Help?

If you get stuck:

1. Check the console for error messages
2. Read the error carefully
3. Google the exact error message
4. Check GitHub Issues (if public repo)
5. Ask on Stack Overflow with tag `nextjs`

---

## 🎉 Congratulations!

You now have a fully functional SaaS MVP! 

**What you've built:**
- ✅ Full-stack Next.js app
- ✅ Authentication system
- ✅ Database with Prisma
- ✅ File upload & CSV parsing
- ✅ Data editor with AG-Grid
- ✅ IIF file generation
- ✅ Stripe billing integration
- ✅ Beautiful landing page

**Time to ship:** Go get those first 100 customers! 🚀










