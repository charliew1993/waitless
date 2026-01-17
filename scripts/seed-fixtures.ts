import { PrismaClient } from "@prisma/client";
import { parse } from "csv-parse/sync";
import * as fs from "fs";
import * as path from "path";

const prisma = new PrismaClient();

const FIXTURES_DIR = path.join(__dirname, "../data/fixtures");

interface PostcodeRow {
  postcode: string;
  latitude: string;
  longitude: string;
}

interface ProviderRow {
  ods_code: string;
  name: string;
  is_independent: string;
  latitude: string;
  longitude: string;
}

interface SpecialtyRow {
  tfc_code: string;
  name: string;
}

interface WaitRow {
  ods_code: string;
  tfc_code: string;
  period_end: string;
  total_pathways: string;
  within_18_weeks: string;
  pct_within_18w: string;
}

interface CqcRow {
  ods_code: string;
  location_id: string;
  name: string;
  overall_rating: string;
  rating_score: string;
  inspection_date: string;
}

interface SelfPayPriceRow {
  ods_code: string;
  tfc_code: string;
  procedure_name: string;
  min_gbp: string;
  max_gbp: string;
}

function loadCsv<T>(filename: string): T[] {
  const filePath = path.join(FIXTURES_DIR, filename);
  const content = fs.readFileSync(filePath, "utf-8");
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as T[];
}

async function seedPostcodes() {
  console.log("Seeding postcodes...");
  const rows = loadCsv<PostcodeRow>("postcodes.csv");

  await prisma.postcodeGeo.createMany({
    data: rows.map((row) => ({
      postcode: row.postcode.replace(/\s+/g, "").toUpperCase(),
      latitude: parseFloat(row.latitude),
      longitude: parseFloat(row.longitude),
    })),
    skipDuplicates: true,
  });

  console.log(`  Seeded ${rows.length} postcodes`);
}

async function seedProviders() {
  console.log("Seeding providers...");
  const rows = loadCsv<ProviderRow>("providers.csv");

  await prisma.provider.createMany({
    data: rows.map((row) => ({
      odsCode: row.ods_code,
      name: row.name,
      isIndependent: row.is_independent === "true",
      latitude: row.latitude ? parseFloat(row.latitude) : null,
      longitude: row.longitude ? parseFloat(row.longitude) : null,
    })),
    skipDuplicates: true,
  });

  console.log(`  Seeded ${rows.length} providers`);
}

async function seedSpecialties() {
  console.log("Seeding specialties...");
  const rows = loadCsv<SpecialtyRow>("specialties.csv");

  await prisma.specialty.createMany({
    data: rows.map((row) => ({
      tfcCode: row.tfc_code,
      name: row.name,
    })),
    skipDuplicates: true,
  });

  console.log(`  Seeded ${rows.length} specialties`);
}

async function seedWaits() {
  console.log("Seeding wait times...");
  const rows = loadCsv<WaitRow>("waits.csv");

  // Get provider and specialty lookups
  const providers = await prisma.provider.findMany();
  const specialties = await prisma.specialty.findMany();

  const providerMap = new Map(providers.map((p) => [p.odsCode, p.id]));
  const specialtyMap = new Map(specialties.map((s) => [s.tfcCode, s.id]));

  const waitsData = rows
    .map((row) => {
      const providerId = providerMap.get(row.ods_code);
      const specialtyId = specialtyMap.get(row.tfc_code);

      if (!providerId || !specialtyId) {
        console.warn(
          `  Skipping wait record: provider=${row.ods_code}, specialty=${row.tfc_code}`
        );
        return null;
      }

      return {
        providerId,
        specialtyId,
        periodEnd: new Date(row.period_end),
        totalPathways: parseInt(row.total_pathways, 10),
        within18Weeks: parseInt(row.within_18_weeks, 10),
        pctWithin18w: parseFloat(row.pct_within_18w),
      };
    })
    .filter((d): d is NonNullable<typeof d> => d !== null);

  await prisma.wait.createMany({
    data: waitsData,
    skipDuplicates: true,
  });

  // Also create specialty mappings based on wait data
  const specialtyMappings = new Set<string>();
  for (const wait of waitsData) {
    specialtyMappings.add(`${wait.providerId}:${wait.specialtyId}`);
  }

  await prisma.specialtyMapping.createMany({
    data: Array.from(specialtyMappings).map((key) => {
      const [providerId, specialtyId] = key.split(":");
      return { providerId, specialtyId };
    }),
    skipDuplicates: true,
  });

  console.log(`  Seeded ${waitsData.length} wait records`);
  console.log(`  Seeded ${specialtyMappings.size} specialty mappings`);
}

async function seedCqc() {
  console.log("Seeding CQC data...");
  const rows = loadCsv<CqcRow>("cqc.csv");

  // Get provider lookup
  const providers = await prisma.provider.findMany();
  const providerMap = new Map(providers.map((p) => [p.odsCode, p.id]));

  for (const row of rows) {
    const providerId = providerMap.get(row.ods_code);
    if (!providerId) {
      console.warn(`  Skipping CQC record: provider=${row.ods_code} not found`);
      continue;
    }

    // Create CQC provider
    const cqcProvider = await prisma.cqcProvider.upsert({
      where: { locationId: row.location_id },
      create: {
        locationId: row.location_id,
        name: row.name,
        overallRating: row.overall_rating,
        ratingScore: parseInt(row.rating_score, 10),
        inspectionDate: row.inspection_date
          ? new Date(row.inspection_date)
          : null,
      },
      update: {
        name: row.name,
        overallRating: row.overall_rating,
        ratingScore: parseInt(row.rating_score, 10),
        inspectionDate: row.inspection_date
          ? new Date(row.inspection_date)
          : null,
      },
    });

    // Create mapping
    await prisma.providerCqcMapping.upsert({
      where: {
        providerId_cqcProviderId: {
          providerId,
          cqcProviderId: cqcProvider.id,
        },
      },
      create: {
        providerId,
        cqcProviderId: cqcProvider.id,
      },
      update: {},
    });
  }

  console.log(`  Seeded ${rows.length} CQC records`);
}

async function seedSelfPayPrices() {
  console.log("Seeding self-pay prices...");
  const rows = loadCsv<SelfPayPriceRow>("self_pay_prices.csv");

  // Get provider and specialty lookups
  const providers = await prisma.provider.findMany();
  const specialties = await prisma.specialty.findMany();

  const providerMap = new Map(providers.map((p) => [p.odsCode, p.id]));
  const specialtyMap = new Map(specialties.map((s) => [s.tfcCode, s.id]));

  const pricesData = rows
    .map((row) => {
      const providerId = providerMap.get(row.ods_code);
      const specialtyId = specialtyMap.get(row.tfc_code);

      if (!providerId || !specialtyId) {
        console.warn(
          `  Skipping price record: provider=${row.ods_code}, specialty=${row.tfc_code}`
        );
        return null;
      }

      return {
        providerId,
        specialtyId,
        procedureName: row.procedure_name,
        minGbp: parseInt(row.min_gbp, 10),
        maxGbp: parseInt(row.max_gbp, 10),
      };
    })
    .filter((d): d is NonNullable<typeof d> => d !== null);

  await prisma.selfPayPrice.createMany({
    data: pricesData,
    skipDuplicates: true,
  });

  console.log(`  Seeded ${pricesData.length} self-pay price records`);
}

async function recordIngestionRun(dataSource: string, recordCount: number) {
  await prisma.ingestionRun.create({
    data: {
      dataSource,
      recordCount,
      status: "completed",
      completedAt: new Date(),
    },
  });
}

async function main() {
  console.log("Starting fixture data seed...\n");

  try {
    // Clear existing data
    console.log("Clearing existing data...");
    await prisma.selfPayPrice.deleteMany();
    await prisma.providerCqcMapping.deleteMany();
    await prisma.cqcProvider.deleteMany();
    await prisma.wait.deleteMany();
    await prisma.specialtyMapping.deleteMany();
    await prisma.specialty.deleteMany();
    await prisma.provider.deleteMany();
    await prisma.postcodeGeo.deleteMany();
    await prisma.ingestionRun.deleteMany();
    console.log("  Done\n");

    // Seed in correct order
    await seedPostcodes();
    await seedProviders();
    await seedSpecialties();
    await seedWaits();
    await seedCqc();
    await seedSelfPayPrices();

    // Record the ingestion
    await recordIngestionRun("fixtures", 0);

    console.log("\nFixture data seed completed successfully!");
  } catch (error) {
    console.error("Error seeding fixture data:", error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

main();
