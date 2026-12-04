CREATE TYPE "public"."analytics_event_type" AS ENUM('PRODUCT_VIEW', 'DIRECT_CONTACT_CLICK');--> statement-breakpoint
CREATE TABLE "analytics_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"shop_id" uuid NOT NULL,
	"product_id" uuid,
	"event_type" "analytics_event_type" NOT NULL,
	"channel" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "analytics_events" ADD CONSTRAINT "analytics_events_shop_id_shops_id_fk" FOREIGN KEY ("shop_id") REFERENCES "public"."shops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "analytics_events" ADD CONSTRAINT "analytics_events_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "analytics_events_shop_type_created_idx" ON "analytics_events" USING btree ("shop_id","event_type","created_at");--> statement-breakpoint
CREATE INDEX "analytics_events_product_type_idx" ON "analytics_events" USING btree ("product_id","event_type");