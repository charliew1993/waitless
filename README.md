# WaitLess - NHS Wait Time Comparison Tool

A web application that helps users compare NHS providers for outpatient waits, quality ratings, and self-pay prices.

## Features

- Search for NHS providers by specialty and location
- Compare wait times (percentage of patients seen within 18 weeks)
- View CQC quality ratings (Outstanding, Good, Requires Improvement, Inadequate)
- See self-pay price ranges for independent providers
- Filter by search radius and provider type
- Mobile-responsive design

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: TailwindCSS
- **Database**: PostgreSQL (via Docker)
- **ORM**: Prisma
- **Validation**: Zod

## Prerequisites

- Node.js 18+
- Docker and Docker Compose
- npm or yarn

## Getting Started

### 1. Clone and Install Dependencies

```bash
cd waitless
npm install
```

### 2. Set Up Environment Variables

The project includes a `.env` file pre-configured for local development. Review and modify if needed:

```bash
# .env
DATABASE_URL="postgresql://waitless:waitless@localhost:5432/waitless?schema=public"
```

### 3. Start PostgreSQL

```bash
docker-compose up -d
```

This starts a PostgreSQL container with the database `waitless`.

### 4. Run Database Migrations

```bash
npx prisma migrate dev --name init
```

This creates all the necessary database tables.

### 5. Seed Fixture Data

```bash
npm run seed:fixtures
```

This populates the database with sample data including:
- 1000 UK postcodes (London, Manchester, Birmingham areas)
- 30 healthcare providers (NHS trusts and independent clinics)
- 15 medical specialties
- Wait time data
- CQC ratings
- Self-pay prices

### 6. Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Verification Steps

1. Navigate to the homepage
2. Select a specialty (e.g., "Trauma and Orthopaedics")
3. Enter a postcode (e.g., "SW1A 1AA")
4. Choose a search radius (e.g., 25 miles)
5. Click "Search Providers"
6. Verify results show providers with:
   - Wait time percentages
   - CQC ratings
   - Distance from your postcode
7. Toggle to "Self-Pay" mode
8. Verify price ranges appear for independent providers

## Running Tests

```bash
npm test
```

Tests cover:
- Geocoding and Haversine distance calculations
- Provider ranking algorithms
- Postcode validation
- API response schemas

## Project Structure

```
waitless/
├── app/
│   ├── page.tsx              # Landing page
│   ├── results/page.tsx      # Results page
│   ├── api/
│   │   ├── search/route.ts   # Search API endpoint
│   │   └── specialties/route.ts
│   └── layout.tsx
├── components/               # React components
│   ├── SearchForm.tsx
│   ├── SpecialtySelect.tsx
│   ├── PostcodeInput.tsx
│   ├── RadiusSelector.tsx
│   ├── PaymentModeToggle.tsx
│   ├── ProviderTypeToggle.tsx
│   ├── ResultsTable.tsx
│   ├── ResultCard.tsx
│   ├── CqcBadge.tsx
│   ├── WaitIndicator.tsx
│   ├── PriceBadge.tsx
│   └── Footer.tsx
├── lib/
│   ├── db.ts                 # Prisma client
│   ├── geocode.ts            # Postcode lookup & distance
│   ├── ranking.ts            # Provider ranking logic
│   └── validation.ts         # Zod schemas
├── prisma/
│   └── schema.prisma         # Database schema
├── scripts/
│   └── seed-fixtures.ts      # Fixture data seeder
├── data/fixtures/            # CSV fixture files
├── __tests__/                # Test files
├── docker-compose.yml
└── README.md
```

## Data Sources (Fixture Data)

The fixture data is for demonstration purposes only. In production, this would be sourced from:

- **Wait Times**: NHS England Referral to Treatment (RTT) Statistics
- **Quality Ratings**: Care Quality Commission (CQC) API
- **Provider Locations**: NHS ODS (Organisation Data Service)
- **Postcodes**: ONS Postcode Directory
- **Self-Pay Prices**: Provider websites (requires manual collection)

## Ranking Logic

### NHS Mode
Providers are ranked by:
1. Percentage of patients seen within 18 weeks (higher is better)
2. CQC rating score (Outstanding=4, Good=3, etc.)
3. Distance from user (closer is better)

### Self-Pay Mode
Providers are ranked by:
1. Percentage of patients seen within 18 weeks
2. Minimum price (lower is better)
3. CQC rating score
4. Distance from user

## Known Limitations

- Fixture data only covers London, Manchester, and Birmingham areas
- Self-pay prices are indicative and may not reflect current rates
- Wait time data is from a single snapshot (January 2024 in fixtures)
- Not all providers have CQC ratings or self-pay prices

## API Endpoints

### GET /api/search

Search for providers by specialty and location.

**Query Parameters:**
- `specialty` (required): TFC code or specialty name
- `postcode` (required): UK postcode
- `radius`: Search radius in miles (default: 25, max: 100)
- `mode`: "nhs" or "self-pay" (default: "nhs")
- `includeIndependent`: Include private providers (default: true)

**Response:**
```json
{
  "results": [...],
  "specialty": { "id": "...", "tfcCode": "110", "name": "..." },
  "userLocation": { "postcode": "SW1A 1AA", "latitude": 51.5, "longitude": -0.1 },
  "searchParams": { "radius": 25, "mode": "nhs", "includeIndependent": true },
  "totalCount": 10
}
```

### GET /api/specialties

List all available specialties.

## Disclaimer

This tool provides indicative information to help compare NHS providers. Wait times and prices may vary. Always verify current information directly with the provider. This is not medical advice - please consult your GP for referral decisions.
