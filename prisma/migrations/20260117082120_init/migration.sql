-- CreateTable
CREATE TABLE "providers" (
    "id" TEXT NOT NULL,
    "ods_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "is_independent" BOOLEAN NOT NULL DEFAULT false,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "specialties" (
    "id" TEXT NOT NULL,
    "tfc_code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "specialties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "specialty_mappings" (
    "id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "specialty_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "specialty_mappings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "waits" (
    "id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "specialty_id" TEXT NOT NULL,
    "period_end" TIMESTAMP(3) NOT NULL,
    "total_pathways" INTEGER NOT NULL,
    "within_18_weeks" INTEGER NOT NULL,
    "pct_within_18w" DOUBLE PRECISION NOT NULL,
    "median_52w_pathways" INTEGER,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "waits_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cqc_providers" (
    "id" TEXT NOT NULL,
    "location_id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "overall_rating" TEXT,
    "rating_score" INTEGER NOT NULL DEFAULT 0,
    "inspection_date" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "cqc_providers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "provider_cqc_mappings" (
    "id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "cqc_provider_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "provider_cqc_mappings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "self_pay_prices" (
    "id" TEXT NOT NULL,
    "provider_id" TEXT NOT NULL,
    "specialty_id" TEXT NOT NULL,
    "procedure_name" TEXT NOT NULL,
    "min_gbp" INTEGER NOT NULL,
    "max_gbp" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "self_pay_prices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "postcode_geos" (
    "id" TEXT NOT NULL,
    "postcode" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "postcode_geos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ingestion_runs" (
    "id" TEXT NOT NULL,
    "data_source" TEXT NOT NULL,
    "period_end" TIMESTAMP(3),
    "record_count" INTEGER NOT NULL,
    "status" TEXT NOT NULL,
    "error" TEXT,
    "started_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMP(3),

    CONSTRAINT "ingestion_runs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "providers_ods_code_key" ON "providers"("ods_code");

-- CreateIndex
CREATE UNIQUE INDEX "specialties_tfc_code_key" ON "specialties"("tfc_code");

-- CreateIndex
CREATE UNIQUE INDEX "specialty_mappings_provider_id_specialty_id_key" ON "specialty_mappings"("provider_id", "specialty_id");

-- CreateIndex
CREATE INDEX "waits_specialty_id_idx" ON "waits"("specialty_id");

-- CreateIndex
CREATE INDEX "waits_pct_within_18w_idx" ON "waits"("pct_within_18w");

-- CreateIndex
CREATE UNIQUE INDEX "waits_provider_id_specialty_id_period_end_key" ON "waits"("provider_id", "specialty_id", "period_end");

-- CreateIndex
CREATE UNIQUE INDEX "cqc_providers_location_id_key" ON "cqc_providers"("location_id");

-- CreateIndex
CREATE UNIQUE INDEX "provider_cqc_mappings_provider_id_cqc_provider_id_key" ON "provider_cqc_mappings"("provider_id", "cqc_provider_id");

-- CreateIndex
CREATE INDEX "self_pay_prices_provider_id_specialty_id_idx" ON "self_pay_prices"("provider_id", "specialty_id");

-- CreateIndex
CREATE UNIQUE INDEX "postcode_geos_postcode_key" ON "postcode_geos"("postcode");

-- AddForeignKey
ALTER TABLE "specialty_mappings" ADD CONSTRAINT "specialty_mappings_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "specialty_mappings" ADD CONSTRAINT "specialty_mappings_specialty_id_fkey" FOREIGN KEY ("specialty_id") REFERENCES "specialties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "waits" ADD CONSTRAINT "waits_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "waits" ADD CONSTRAINT "waits_specialty_id_fkey" FOREIGN KEY ("specialty_id") REFERENCES "specialties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "provider_cqc_mappings" ADD CONSTRAINT "provider_cqc_mappings_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "provider_cqc_mappings" ADD CONSTRAINT "provider_cqc_mappings_cqc_provider_id_fkey" FOREIGN KEY ("cqc_provider_id") REFERENCES "cqc_providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_pay_prices" ADD CONSTRAINT "self_pay_prices_provider_id_fkey" FOREIGN KEY ("provider_id") REFERENCES "providers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "self_pay_prices" ADD CONSTRAINT "self_pay_prices_specialty_id_fkey" FOREIGN KEY ("specialty_id") REFERENCES "specialties"("id") ON DELETE CASCADE ON UPDATE CASCADE;
