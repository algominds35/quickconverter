# BankToQB - Bank Statement to QuickBooks IIF Converter

Convert CSV bank statements to QuickBooks Desktop IIF format in seconds.

## Features

- ✅ Upload CSV bank statements
- ✅ Auto-detect bank format (20+ banks supported)
- ✅ Edit transactions before export
- ✅ Generate perfect IIF files
- ✅ Save conversion history
- ✅ 7-day free trial
- ✅ Stripe billing integration

## Tech Stack

- **Frontend:** Next.js 14, React, TypeScript, TailwindCSS
- **Backend:** Next.js API Routes, Prisma, PostgreSQL
- **Auth:** Custom auth with bcryptjs
- **Payments:** Stripe
- **CSV Parsing:** PapaParse
- **Deployment:** Vercel

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Stripe account (for payments)

### Installation

1. Clone the repository:
```bash
git clone <your-repo-url>
cd banktoqb
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
Create a `.env` file in the root directory (use `.env.example` as template):
```
DATABASE_URL="postgresql://user:password@localhost:5432/banktoqb"
NEXTAUTH_SECRET="your-secret-key"
NEXTAUTH_URL="http://localhost:3000"
STRIPE_SECRET_KEY="sk_test_..."
STRIPE_PUBLISHABLE_KEY="pk_test_..."
```

4. Set up the database:
```bash
npm run db:push
```

5. Run the development server:
```bash
npm run dev
```

6. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
banktoqb/
├── app/                    # Next.js app directory
│   ├── (auth)/            # Auth pages (login, signup)
│   ├── (dashboard)/       # Dashboard pages
│   ├── api/               # API routes
│   └── page.tsx           # Landing page
├── components/            # React components
├── lib/                   # Utility functions
│   ├── csv-parser.ts     # CSV parsing logic
│   ├── iif-generator.ts  # IIF generation logic
│   └── prisma.ts         # Prisma client
├── prisma/
│   └── schema.prisma     # Database schema
└── public/               # Static assets
```

## Supported Banks

- Chase
- Bank of America
- Wells Fargo
- Citibank
- Capital One
- U.S. Bank
- And many more...

## Development Roadmap

### Phase 1 (MVP) ✅
- [x] Project setup
- [x] CSV parser
- [x] IIF generator
- [x] Basic UI
- [x] Auth system
- [x] Landing page

### Phase 2 (In Progress)
- [ ] Data table editor (AG-Grid)
- [ ] Rules engine
- [ ] Stripe integration
- [ ] File storage (S3)
- [ ] Session management

### Phase 3 (Future)
- [ ] PDF support
- [ ] Bulk uploads
- [ ] Accountant features
- [ ] Analytics dashboard

## Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy!

## Contributing

This is a commercial project. Please contact the owner for contribution guidelines.

## License

Proprietary - All rights reserved

## Support

For support, email support@banktoqb.com

## Next Steps

1. **Set up database:** Create a PostgreSQL database and update `.env`
2. **Run migrations:** `npm run db:push`
3. **Test CSV parsing:** Upload a sample CSV file
4. **Add Stripe:** Set up Stripe account and add keys
5. **Deploy:** Push to Vercel

## Notes

- Authentication is currently basic - implement NextAuth.js properly for production
- File uploads are in-memory - add AWS S3 or Cloudflare R2 for production
- Stripe webhook handlers need to be added
- Add proper session management
- Add error tracking (Sentry)
- Add analytics (Plausible)










