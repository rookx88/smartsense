# SmartSense - Retail On-Hand Accuracy MVP

A crowdsourcing platform that enables customers to report shelf discrepancies in retail stores, helping improve inventory accuracy and on-hand counts.

## Features

### Customer Features
- **Item Search**: Search for items by name or scan barcodes
- **Report Discrepancies**: Submit reports for empty shelves, wrong items, wrong locations, or unknown items
- **Track Reports**: View the status of your submitted reports (pending, verified, rejected)
- **Earn Rewards**: Get points and rewards for verified reports based on trust score
- **Trust Score System**: Build reputation through accurate reporting

### Employee Features
- **Verification Queue**: Review and verify customer-submitted reports
- **Daily/Weekly Insights**: Analytics dashboard showing:
  - Top issue types and problem items
  - Store performance metrics
  - Category trends
  - Response time analytics
  - Areas of opportunity

### Admin Features
- **Admin Dashboard**: System-wide analytics and management

## Tech Stack

### Frontend
- React + TypeScript
- Zustand (State Management)
- React Router
- Glassmorphism UI Design
- Responsive Mobile-First Design

### Backend
- Node.js + Express
- TypeScript
- PostgreSQL
- JWT Authentication
- File Upload (Local/S3/Cloudinary support)

## Getting Started

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd smartsense
```

2. Install dependencies:
```bash
# Backend
cd backend
npm install

# Frontend
cd ../frontend
npm install
```

3. Set up environment variables:

Create `backend/.env`:
```env
DATABASE_URL=postgresql://user:password@localhost:5432/smartsense
JWT_SECRET=your-secret-key
PORT=3001
CORS_ORIGIN=http://localhost:5173
STORAGE_TYPE=local
UPLOAD_DIR=uploads
```

4. Set up the database:
```bash
cd backend
# Run migrations
psql -U postgres -d smartsense -f migrations/001_initial_schema.sql

# Seed sample data
npx ts-node seeds/seed.ts
```

5. Start the development servers:

```bash
# Backend (from backend directory)
npm run dev

# Frontend (from frontend directory)
npm run dev
```

## Default Test Accounts

After seeding:
- **Admin**: admin@example.com / password123
- **Associate**: associate1@example.com / password123
- **Customer**: customer1@example.com / password123

## Project Structure

```
smartsense/
├── backend/
│   ├── src/
│   │   ├── controllers/    # Request handlers
│   │   ├── services/       # Business logic
│   │   ├── routes/         # API routes
│   │   ├── middleware/     # Auth, validation, etc.
│   │   ├── config/         # Database, storage config
│   │   └── types/          # TypeScript types
│   ├── migrations/         # Database migrations
│   ├── seeds/              # Seed data scripts
│   └── uploads/            # Local file storage
├── frontend/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── pages/          # Page components
│   │   ├── stores/         # Zustand stores
│   │   ├── services/       # API services
│   │   └── types/          # TypeScript types
│   └── public/             # Static assets
└── README.md
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Items
- `GET /api/items/search?q=query` - Search items
- `GET /api/items/:id` - Get item details
- `GET /api/items/barcode/:barcode` - Get item by barcode

### Reports
- `POST /api/reports` - Create new report
- `GET /api/reports/my` - Get user's reports
- `GET /api/reports/:id` - Get report details

### Verifications (Associate)
- `GET /api/verifications/queue` - Get pending reports queue
- `POST /api/verifications` - Verify/reject a report

### Analytics (Associate)
- `GET /api/analytics/daily` - Get daily insights
- `GET /api/analytics/weekly` - Get weekly insights

### Rewards
- `GET /api/rewards/balance` - Get user's reward balance
- `GET /api/rewards/history` - Get reward history
- `POST /api/rewards/redeem` - Redeem points

## Features in Detail

### Trust Score System
- Starts at 50
- Increases with verified reports
- Decreases with rejected reports
- Affects reward calculations and priority

### Reward System
- Points awarded for verified reports
- Tiered system: Standard, Trusted, Expert
- Redeemable for gift cards (500 points = $5.00)

### Priority Calculation
- Based on trust score, item category, and report age
- Higher priority reports appear first in queue

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is part of a retail intelligence MVP.

## Acknowledgments

Built with modern web technologies focusing on user experience and data-driven insights.
