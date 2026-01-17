import * as fs from "fs";
import * as path from "path";

// All specialties with typical price ranges
const specialties = [
  { code: "100", name: "General Surgery", consultation: [130, 250], procedure: [2000, 5000] },
  { code: "101", name: "Urology", consultation: [150, 280], procedure: [2500, 6000] },
  { code: "110", name: "Trauma and Orthopaedics", consultation: [160, 300], procedure: [8000, 20000] },
  { code: "120", name: "ENT", consultation: [140, 260], procedure: [2000, 5000] },
  { code: "130", name: "Ophthalmology", consultation: [130, 220], procedure: [2200, 4000] },
  { code: "140", name: "Oral Surgery", consultation: [120, 200], procedure: [1500, 4000] },
  { code: "150", name: "Neurosurgery", consultation: [250, 450], procedure: [15000, 40000] },
  { code: "160", name: "Plastic Surgery", consultation: [180, 350], procedure: [3000, 12000] },
  { code: "170", name: "Cardiothoracic Surgery", consultation: [250, 400], procedure: [20000, 50000] },
  { code: "300", name: "General Internal Medicine", consultation: [130, 250], procedure: [500, 2000] },
  { code: "301", name: "Gastroenterology", consultation: [150, 280], procedure: [1500, 4000] },
  { code: "320", name: "Cardiology", consultation: [160, 320], procedure: [3000, 8000] },
  { code: "330", name: "Dermatology", consultation: [130, 220], procedure: [500, 2500] },
  { code: "340", name: "Respiratory Medicine", consultation: [140, 260], procedure: [800, 3000] },
  { code: "410", name: "Rheumatology", consultation: [150, 280], procedure: [600, 2500] },
];

// Independent providers with price multipliers (London more expensive)
const providers = [
  { code: "NDA01", name: "Spire Healthcare London", multiplier: 1.2 },
  { code: "NDA02", name: "Nuffield Health Brighton", multiplier: 0.95 },
  { code: "NDA03", name: "BMI The Priory Hospital", multiplier: 1.0 },
  { code: "NDA04", name: "HCA Healthcare UK", multiplier: 1.4 },
  { code: "NDA05", name: "Circle Health Birmingham", multiplier: 0.9 },
  { code: "NDA06", name: "Ramsay Health Care Manchester", multiplier: 0.88 },
  { code: "NDA07", name: "Practice Plus Group London", multiplier: 1.0 },
  { code: "NDA08", name: "Spire Healthcare Manchester", multiplier: 0.92 },
  { code: "NDA09", name: "Nuffield Health Leeds", multiplier: 0.9 },
  { code: "NDA10", name: "BMI The Alexandra Hospital", multiplier: 0.88 },
];

const rows: string[] = ["ods_code,tfc_code,procedure_name,min_gbp,max_gbp"];

for (const provider of providers) {
  for (const specialty of specialties) {
    // Consultation price
    const consultMin = Math.round(specialty.consultation[0] * provider.multiplier);
    const consultMax = Math.round(specialty.consultation[1] * provider.multiplier);
    rows.push(`${provider.code},${specialty.code},${specialty.name} Consultation,${consultMin},${consultMax}`);

    // Main procedure price
    const procMin = Math.round(specialty.procedure[0] * provider.multiplier);
    const procMax = Math.round(specialty.procedure[1] * provider.multiplier);
    rows.push(`${provider.code},${specialty.code},${specialty.name} Procedure,${procMin},${procMax}`);
  }
}

// Write output
const outputPath = path.join(__dirname, "../data/fixtures/self_pay_prices.csv");
fs.writeFileSync(outputPath, rows.join("\n") + "\n");

console.log(`Generated ${rows.length - 1} price records for ${providers.length} providers x ${specialties.length} specialties`);
