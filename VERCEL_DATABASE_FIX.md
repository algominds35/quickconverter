# 🔧 Vercel Database Configuration Fix

## The Problem
You're seeing this error:
```
prepared statement "s0" already exists
```

This happens because Prisma in serverless functions (Vercel) can conflict with prepared statements.

---

## ✅ **Solution: Update Your DATABASE_URL in Vercel**

### **Option 1: Add PgBouncer Mode** (Recommended)

If you're using **Neon, Supabase, or Railway**, add `?pgbouncer=true` to your DATABASE_URL:

1. Go to Vercel Dashboard → Your Project → Settings → Environment Variables
2. Find `DATABASE_URL`
3. Update it to include `?pgbouncer=true&connection_limit=1` at the end:

```
postgresql://user:pass@host/db?pgbouncer=true&connection_limit=1
```

**Example:**
```
postgresql://user:pass@ep-xyz.us-east-1.aws.neon.tech/neondb?pgbouncer=true&connection_limit=1
```

### **Option 2: Use Connection Pooling URL**

Many database providers offer a separate "pooled" connection URL:

- **Neon:** Use the "Pooled connection" URL (ends with `-pooler`)
- **Supabase:** Use "Connection pooling" → "Transaction mode" URL
- **Railway:** Add `?pgbouncer=true`

---

## 🔄 **After Updating:**

1. Save the environment variable in Vercel
2. Redeploy: Vercel will auto-redeploy on the next push, OR
3. Go to Deployments → Click "..." → "Redeploy"

---

## 📝 **Alternative: Direct Pool Configuration**

If you can't modify the DATABASE_URL, you can use Prisma Accelerate or set up your own connection pooler.

---

## ✅ **Test After Fix:**

1. Go to your site: `/convert`
2. Upload `test-bank-statement.csv`
3. Should work! ✅

---

**Need help?** Let me know which database provider you're using!

