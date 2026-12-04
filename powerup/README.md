# PowerUpNigeria

PowerUpNigeria helps Nigerian households understand their solar energy
needs, get a preliminary system recommendation and estimated quotation,
and connect with a solar installer who validates the design and issues
a final quotation.

## Status
Early MVP, frontend only. All data comes from clearly labelled mock
services. Figures shown are examples, not real prices or engineering advice.

## How it works
1. The customer lists their appliances and daily usage.
2. The app generates a preliminary recommendation and estimated quotation.
3. The customer requests installer verification.
4. The installer reviews the assessment, adjusts the design and prices,
   and issues a final quotation.
5. The customer chooses instalments or third-party financing and tracks
   the installation.

## Tech stack
Next.js (App Router), React, TypeScript, Tailwind CSS

## Run locally
    npm install
    npm run dev

Then open http://localhost:3000.

## Roadmap
- Registration and login
- Energy assessment
- Installer workspace (enquiries, products, payment plans)
- Backend API and database
- Financing partners and admin area

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
