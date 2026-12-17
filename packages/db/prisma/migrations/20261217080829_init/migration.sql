-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- CreateEnum
CREATE TYPE "event_status" AS ENUM ('draft', 'scheduled', 'on_sale', 'paused', 'sold_out', 'ended');

-- CreateEnum
CREATE TYPE "category" AS ENUM ('concert', 'club_night', 'festival', 'conference', 'arts_culture', 'food_drink');

-- CreateEnum
CREATE TYPE "city" AS ENUM ('Oslo', 'Bergen', 'Trondheim', 'Stavanger', 'Tromsø');

-- CreateEnum
CREATE TYPE "currency" AS ENUM ('NOK');

-- CreateEnum
CREATE TYPE "hold_status" AS ENUM ('active', 'released', 'converted');

-- CreateEnum
CREATE TYPE "order_status" AS ENUM ('pending_payment', 'paid', 'confirmed', 'failed', 'expired');

-- CreateEnum
CREATE TYPE "ticket_status" AS ENUM ('valid', 'used');

-- CreateEnum
CREATE TYPE "job_type" AS ENUM ('issue_tickets', 'refund_order');

-- CreateEnum
CREATE TYPE "job_status" AS ENUM ('queued', 'running', 'done', 'failed');

-- CreateEnum
CREATE TYPE "idempotency_scope" AS ENUM ('create_hold', 'create_order');

-- CreateTable
CREATE TABLE "organizers" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "verified" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "organizers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "venues" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" "city" NOT NULL,
    "postal_code" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "step_free" BOOLEAN NOT NULL,
    "hearing_loop" BOOLEAN NOT NULL,
    "accessible_toilet" BOOLEAN NOT NULL,
    "quiet_zone" BOOLEAN NOT NULL,
    "accessibility_notes" TEXT,

    CONSTRAINT "venues_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "events" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "organizer_id" TEXT NOT NULL,
    "venue_id" TEXT NOT NULL,
    "city" "city" NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" "category" NOT NULL,
    "genre" TEXT,
    "highlights" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
    "cover_image" TEXT NOT NULL,
    "cover_alt" TEXT NOT NULL,
    "status" "event_status" NOT NULL DEFAULT 'draft',
    "published_at" TIMESTAMPTZ(3),
    "age_limit" INTEGER,
    "time_zone" TEXT NOT NULL DEFAULT 'Europe/Oslo',
    "currency" "currency" NOT NULL DEFAULT 'NOK',
    "first_starts_at" TIMESTAMPTZ(3) NOT NULL,
    "min_price_amount" INTEGER NOT NULL,
    "tickets_sold" INTEGER NOT NULL DEFAULT 0,
    -- Added by hand: full-text search on title and genre (R-DB-9). STORED, since PG18 defaults to VIRTUAL,
    -- which can't be indexed. 'simple' doesn't stem, which suits titles mixing Norwegian and English.
    "search" tsvector GENERATED ALWAYS AS (to_tsvector('simple', coalesce("title", '') || ' ' || coalesce("genre", ''))) STORED,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "event_dates" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "doors_at" TIMESTAMPTZ(3),
    "starts_at" TIMESTAMPTZ(3) NOT NULL,
    "ends_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "event_dates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ticket_tiers" (
    "id" TEXT NOT NULL,
    "event_id" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "price_amount" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL,
    "sales_start" TIMESTAMPTZ(3),
    "sales_end" TIMESTAMPTZ(3),

    CONSTRAINT "ticket_tiers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "stock" (
    "event_date_id" TEXT NOT NULL,
    "ticket_tier_id" TEXT NOT NULL,
    "remaining" INTEGER NOT NULL,

    CONSTRAINT "stock_pkey" PRIMARY KEY ("event_date_id","ticket_tier_id")
);

-- CreateTable
CREATE TABLE "holds" (
    "id" TEXT NOT NULL,
    "event_date_id" TEXT NOT NULL,
    "status" "hold_status" NOT NULL DEFAULT 'active',
    "fee_amount" INTEGER NOT NULL,
    "expires_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "holds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "hold_lines" (
    "hold_id" TEXT NOT NULL,
    "ticket_tier_id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,

    CONSTRAINT "hold_lines_pkey" PRIMARY KEY ("hold_id","ticket_tier_id")
);

-- CreateTable
CREATE TABLE "orders" (
    "id" TEXT NOT NULL,
    "hold_id" TEXT NOT NULL,
    "event_date_id" TEXT NOT NULL,
    "status" "order_status" NOT NULL DEFAULT 'pending_payment',
    "currency" "currency" NOT NULL DEFAULT 'NOK',
    "subtotal_amount" INTEGER NOT NULL,
    "fee_amount" INTEGER NOT NULL,
    "total_amount" INTEGER NOT NULL,
    "buyer_name" TEXT NOT NULL,
    "buyer_email" TEXT NOT NULL,
    "buyer_phone" TEXT,
    "stripe_session_id" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "order_lines" (
    "order_id" TEXT NOT NULL,
    "ticket_tier_id" TEXT NOT NULL,
    "quantity" INTEGER NOT NULL,
    "unit_price_amount" INTEGER NOT NULL,

    CONSTRAINT "order_lines_pkey" PRIMARY KEY ("order_id","ticket_tier_id")
);

-- CreateTable
CREATE TABLE "tickets" (
    "id" TEXT NOT NULL,
    "order_id" TEXT NOT NULL,
    "ticket_tier_id" TEXT NOT NULL,
    "seat_number" INTEGER NOT NULL,
    "code" TEXT NOT NULL,
    "holder_name" TEXT NOT NULL,
    "status" "ticket_status" NOT NULL DEFAULT 'valid',
    "used_at" TIMESTAMPTZ(3),

    CONSTRAINT "tickets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "idempotency_keys" (
    "scope" "idempotency_scope" NOT NULL,
    "key" TEXT NOT NULL,
    "request_hash" TEXT NOT NULL,
    "resource_id" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "idempotency_keys_pkey" PRIMARY KEY ("scope","key")
);

-- CreateTable
CREATE TABLE "stripe_events" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "order_id" TEXT,
    "received_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "stripe_events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jobs" (
    "id" TEXT NOT NULL,
    "type" "job_type" NOT NULL,
    "status" "job_status" NOT NULL DEFAULT 'queued',
    "order_id" TEXT NOT NULL,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "max_attempts" INTEGER NOT NULL DEFAULT 5,
    "run_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_error" TEXT,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jobs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "venues_name_trgm_idx" ON "venues" USING GIN ("name" gin_trgm_ops);

-- CreateIndex
CREATE UNIQUE INDEX "venues_id_city_key" ON "venues"("id", "city");

-- CreateIndex
CREATE UNIQUE INDEX "events_slug_key" ON "events"("slug");

-- CreateIndex
CREATE INDEX "events_organizer_id_idx" ON "events"("organizer_id");

-- CreateIndex
CREATE INDEX "events_venue_id_city_idx" ON "events"("venue_id", "city");

-- CreateIndex
CREATE INDEX "events_listed_date_idx" ON "events"("first_starts_at", "id") WHERE (status IN ('on_sale', 'sold_out'));

-- CreateIndex
CREATE INDEX "events_listed_price_idx" ON "events"("min_price_amount", "id") WHERE (status IN ('on_sale', 'sold_out'));

-- CreateIndex
CREATE INDEX "events_listed_popular_idx" ON "events"("tickets_sold", "id") WHERE (status IN ('on_sale', 'sold_out'));

-- CreateIndex
CREATE INDEX "events_listed_city_date_idx" ON "events"("city", "first_starts_at", "id") WHERE (status IN ('on_sale', 'sold_out'));

-- CreateIndex
CREATE INDEX "events_listed_category_date_idx" ON "events"("category", "first_starts_at", "id") WHERE (status IN ('on_sale', 'sold_out'));

-- CreateIndex
CREATE INDEX "events_search_idx" ON "events" USING GIN ("search") WHERE (status IN ('on_sale', 'sold_out'));

-- CreateIndex
CREATE INDEX "events_title_trgm_idx" ON "events" USING GIN ("title" gin_trgm_ops) WHERE (status IN ('on_sale', 'sold_out'));

-- CreateIndex
CREATE INDEX "events_genre_trgm_idx" ON "events" USING GIN ("genre" gin_trgm_ops) WHERE (status IN ('on_sale', 'sold_out'));

-- CreateIndex
CREATE INDEX "event_dates_starts_at_idx" ON "event_dates"("starts_at");

-- CreateIndex
CREATE UNIQUE INDEX "event_dates_event_id_starts_at_key" ON "event_dates"("event_id", "starts_at");

-- CreateIndex
CREATE UNIQUE INDEX "ticket_tiers_event_id_position_key" ON "ticket_tiers"("event_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "ticket_tiers_event_id_name_key" ON "ticket_tiers"("event_id", "name");

-- CreateIndex
CREATE INDEX "stock_ticket_tier_id_idx" ON "stock"("ticket_tier_id");

-- CreateIndex
CREATE INDEX "holds_event_date_id_status_expires_at_idx" ON "holds"("event_date_id", "status", "expires_at");

-- CreateIndex
CREATE INDEX "holds_active_expires_at_idx" ON "holds"("expires_at") WHERE (status = 'active');

-- CreateIndex
CREATE INDEX "hold_lines_ticket_tier_id_idx" ON "hold_lines"("ticket_tier_id");

-- CreateIndex
CREATE UNIQUE INDEX "orders_hold_id_key" ON "orders"("hold_id");

-- CreateIndex
CREATE UNIQUE INDEX "orders_stripe_session_id_key" ON "orders"("stripe_session_id");

-- CreateIndex
CREATE INDEX "orders_event_date_id_idx" ON "orders"("event_date_id");

-- CreateIndex
CREATE INDEX "order_lines_ticket_tier_id_idx" ON "order_lines"("ticket_tier_id");

-- CreateIndex
CREATE UNIQUE INDEX "tickets_code_key" ON "tickets"("code");

-- CreateIndex
CREATE INDEX "tickets_ticket_tier_id_idx" ON "tickets"("ticket_tier_id");

-- CreateIndex
CREATE UNIQUE INDEX "tickets_order_id_seat_number_key" ON "tickets"("order_id", "seat_number");

-- CreateIndex
CREATE INDEX "jobs_queued_run_at_idx" ON "jobs"("run_at") WHERE (status = 'queued');

-- CreateIndex
CREATE UNIQUE INDEX "jobs_order_id_type_key" ON "jobs"("order_id", "type");

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_organizer_id_fkey" FOREIGN KEY ("organizer_id") REFERENCES "organizers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "events" ADD CONSTRAINT "events_venue_id_city_fkey" FOREIGN KEY ("venue_id", "city") REFERENCES "venues"("id", "city") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "event_dates" ADD CONSTRAINT "event_dates_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ticket_tiers" ADD CONSTRAINT "ticket_tiers_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock" ADD CONSTRAINT "stock_event_date_id_fkey" FOREIGN KEY ("event_date_id") REFERENCES "event_dates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "stock" ADD CONSTRAINT "stock_ticket_tier_id_fkey" FOREIGN KEY ("ticket_tier_id") REFERENCES "ticket_tiers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "holds" ADD CONSTRAINT "holds_event_date_id_fkey" FOREIGN KEY ("event_date_id") REFERENCES "event_dates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hold_lines" ADD CONSTRAINT "hold_lines_hold_id_fkey" FOREIGN KEY ("hold_id") REFERENCES "holds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "hold_lines" ADD CONSTRAINT "hold_lines_ticket_tier_id_fkey" FOREIGN KEY ("ticket_tier_id") REFERENCES "ticket_tiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_hold_id_fkey" FOREIGN KEY ("hold_id") REFERENCES "holds"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "orders" ADD CONSTRAINT "orders_event_date_id_fkey" FOREIGN KEY ("event_date_id") REFERENCES "event_dates"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_ticket_tier_id_fkey" FOREIGN KEY ("ticket_tier_id") REFERENCES "ticket_tiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_ticket_tier_id_fkey" FOREIGN KEY ("ticket_tier_id") REFERENCES "ticket_tiers"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jobs" ADD CONSTRAINT "jobs_order_id_fkey" FOREIGN KEY ("order_id") REFERENCES "orders"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- Added by hand: rules Prisma's schema can't express (R-DB-14). The database refuses bad rows.
ALTER TABLE "venues" ADD CONSTRAINT "venues_lat_check" CHECK ("lat" BETWEEN -90 AND 90);
ALTER TABLE "venues" ADD CONSTRAINT "venues_lng_check" CHECK ("lng" BETWEEN -180 AND 180);

ALTER TABLE "events" ADD CONSTRAINT "events_slug_check" CHECK ("slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');
ALTER TABLE "events" ADD CONSTRAINT "events_cover_alt_check" CHECK (btrim("cover_alt") <> '');
ALTER TABLE "events" ADD CONSTRAINT "events_age_limit_check" CHECK ("age_limit" >= 0);
ALTER TABLE "events" ADD CONSTRAINT "events_min_price_amount_check" CHECK ("min_price_amount" >= 0);
ALTER TABLE "events" ADD CONSTRAINT "events_tickets_sold_check" CHECK ("tickets_sold" >= 0);

ALTER TABLE "event_dates" ADD CONSTRAINT "event_dates_ends_at_check" CHECK ("ends_at" > "starts_at");
ALTER TABLE "event_dates" ADD CONSTRAINT "event_dates_doors_at_check" CHECK ("doors_at" <= "starts_at");

ALTER TABLE "ticket_tiers" ADD CONSTRAINT "ticket_tiers_position_check" CHECK ("position" >= 1);
ALTER TABLE "ticket_tiers" ADD CONSTRAINT "ticket_tiers_price_amount_check" CHECK ("price_amount" >= 0);
ALTER TABLE "ticket_tiers" ADD CONSTRAINT "ticket_tiers_quantity_check" CHECK ("quantity" >= 0);
ALTER TABLE "ticket_tiers" ADD CONSTRAINT "ticket_tiers_sales_end_check" CHECK ("sales_end" > "sales_start");

-- ADR-002: the last guard against overselling.
ALTER TABLE "stock" ADD CONSTRAINT "stock_remaining_check" CHECK ("remaining" >= 0);

ALTER TABLE "holds" ADD CONSTRAINT "holds_fee_amount_check" CHECK ("fee_amount" >= 0);
ALTER TABLE "hold_lines" ADD CONSTRAINT "hold_lines_quantity_check" CHECK ("quantity" > 0);

ALTER TABLE "orders" ADD CONSTRAINT "orders_amounts_check"
    CHECK ("subtotal_amount" >= 0 AND "fee_amount" >= 0 AND "total_amount" = "subtotal_amount" + "fee_amount");
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_quantity_check" CHECK ("quantity" > 0);
ALTER TABLE "order_lines" ADD CONSTRAINT "order_lines_unit_price_amount_check" CHECK ("unit_price_amount" >= 0);

ALTER TABLE "tickets" ADD CONSTRAINT "tickets_seat_number_check" CHECK ("seat_number" >= 1);
ALTER TABLE "tickets" ADD CONSTRAINT "tickets_used_at_check" CHECK (("status" = 'used') = ("used_at" IS NOT NULL));

ALTER TABLE "idempotency_keys" ADD CONSTRAINT "idempotency_keys_key_check" CHECK (char_length("key") BETWEEN 1 AND 200);

ALTER TABLE "jobs" ADD CONSTRAINT "jobs_attempts_check"
    CHECK ("attempts" >= 0 AND "max_attempts" >= 1 AND "attempts" <= "max_attempts");
