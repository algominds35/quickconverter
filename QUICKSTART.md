# ⚡ Quick Start Guide - Get Running in 10 Minutes

Follow these exact steps to get BankToQB running locally.

---

## Step 1: Install Dependencies (2 min)

```bash
npm install
```

---

## Step 2: Set Up Database (3 min)

**Option A: Use Neon (Easiest - Free)**

1. Go to https://neon.tech
2. Sign up (free)
3. Create a new project: "banktoqb"
4. Copy the connection string

**Option B: Use Local PostgreSQL**

```bash
# Mac
brew install postgresql
brew services start postgresql
createdb banktoqb
```

Your connection string: `postgresql://localhost:5432/banktoqb`

---

## Step 3: Environment Variables (2 min)

1. Copy the example file:
```bash
cp .env.example .env
```

2. Edit `.env` and add:

```env
DATABASE_URL="postgresql://your-connection-string"
NEXTAUTH_SECRET="run: openssl rand -base64 32"
NEXTAUTH_URL="http://localhost:3000"

# Stripe - Get from https://dashboard.stripe.com/test/apikeys
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
STRIPE_WEBHOOK_SECRET="whsec_..." # Can skip for now
STRIPE_PRICE_ID="price_..." # Create product first
```

---

## Step 4: Initialize Database (1 min)

```bash
npm run db:push
```

---

## Step 5: Start Development Server (1 min)

```bash
npm run dev
```

Open http://localhost:3000

---

## Step 6: Create Test Account (1 min)

1. Go to http://localhost:3000/sign-up
2. Fill in:
   - Name: Test User
   - Email: test@test.com
   - Password: password123
3. Click "Create Account"

---

## Step 7: Test Upload (2 min)

1. Create a test CSV file (`test.csv`):

```csv
Date,Description,Amount
01/15/2025,STARBUCKS,-5.67
01/14/2025,PAYROLL DEPOSIT,2500.00
01/14/2025,AMAZON.COM,-42.19
```

2. Go to `/convert`
3. Upload the CSV
4. Edit transactions if needed
5. Click "Generate IIF"
6. Download and open the IIF file

---

## ✅ You're Done!

If you can upload a CSV and download an IIF file, everything works!

---

## 🚀 Deploy to Vercel (5 min)

1. Push to GitHub:
```bash
git init
git add .
git commit -m "Initial commit"
git push
```

2. Go to https://vercel.com
3. Import your repository
4. Add the same environment variables from `.env`
5. Click "Deploy"

---

## 🆘 Problems?

**"Cannot connect to database"**
→ Check your `DATABASE_URL` in `.env`

**"NEXTAUTH_SECRET not set"**
→ Run: `openssl rand -base64 32` and add to `.env`

**"Stripe key invalid"**
→ Get keys from https://dashboard.stripe.com/test/apikeys

**CSV parsing fails**
→ Make sure first row has headers (Date, Description, Amount)

---

## 📚 Next Steps

Read `SETUP.md` for:
- Detailed Stripe setup
- Webhook configuration
- Production deployment
- Testing guide

Read `PROJECT_OVERVIEW.md` for:
- Complete feature list
- Business model
- Growth strategy
- Roadmap

---

**Happy building! 🎉**










