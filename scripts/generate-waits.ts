import * as fs from "fs";
import * as path from "path";

// All specialties
const specialties = [
  { code: "100", name: "General Surgery" },
  { code: "101", name: "Urology" },
  { code: "110", name: "Trauma and Orthopaedics" },
  { code: "120", name: "ENT" },
  { code: "130", name: "Ophthalmology" },
  { code: "140", name: "Oral Surgery" },
  { code: "150", name: "Neurosurgery" },
  { code: "160", name: "Plastic Surgery" },
  { code: "170", name: "Cardiothoracic Surgery" },
  { code: "300", name: "General Internal Medicine" },
  { code: "301", name: "Gastroenterology" },
  { code: "320", name: "Cardiology" },
  { code: "330", name: "Dermatology" },
  { code: "340", name: "Respiratory Medicine" },
  { code: "410", name: "Rheumatology" },
];

// Read providers
const providersPath = path.join(__dirname, "../data/fixtures/providers.csv");
const providersContent = fs.readFileSync(providersPath, "utf-8");
const providerLines = providersContent.trim().split("\n").slice(1);

const providers = providerLines.map((line) => {
  const [odsCode, name, isIndependent] = line.split(",");
  return { odsCode, name, isIndependent: isIndependent === "true" };
});

// Generate wait data
const rows: string[] = ["ods_code,tfc_code,period_end,total_pathways,within_18_weeks,pct_within_18w"];

// Seed random but deterministic based on provider+specialty
function seededRandom(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = ((hash << 5) - hash) + seed.charCodeAt(i);
    hash = hash & hash;
  }
  return Math.abs(hash % 100) / 100;
}

for (const provider of providers) {
  for (const specialty of specialties) {
    const seed = `${provider.odsCode}-${specialty.code}`;
    const rand = seededRandom(seed);

    // Independent providers have better wait times
    let basePct: number;
    if (provider.isIndependent) {
      basePct = 85 + rand * 10; // 85-95%
    } else {
      basePct = 65 + rand * 25; // 65-90%
    }

    const pct = Math.round(basePct * 10) / 10;

    // Generate pathway numbers based on provider size
    const sizeMultiplier = provider.isIndependent ? 0.3 : 1;
    const basePathways = 200 + Math.floor(rand * 800);
    const totalPathways = Math.floor(basePathways * sizeMultiplier);
    const within18Weeks = Math.floor(totalPathways * (pct / 100));

    rows.push(`${provider.odsCode},${specialty.code},2024-01-31,${totalPathways},${within18Weeks},${pct}`);
  }
}

// Write output
const outputPath = path.join(__dirname, "../data/fixtures/waits.csv");
fs.writeFileSync(outputPath, rows.join("\n") + "\n");

console.log(`Generated ${rows.length - 1} wait records for ${providers.length} providers x ${specialties.length} specialties`);
