CREATE TABLE "players" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"fide_id" integer NOT NULL,
	"name" text NOT NULL,
	CONSTRAINT "players_fide_id_unique" UNIQUE("fide_id"),
	CONSTRAINT "players_fide_id_positive" CHECK ("players"."fide_id" > 0),
	CONSTRAINT "players_name_present" CHECK ("players"."name" ~ '[^[:space:]]')
);
--> statement-breakpoint
CREATE TABLE "rating_snapshots" (
	"player_id" uuid NOT NULL,
	"time_control" text NOT NULL,
	"period" date NOT NULL,
	"rating" integer NOT NULL,
	CONSTRAINT "rating_snapshots_player_id_time_control_period_pk" PRIMARY KEY("player_id","time_control","period"),
	CONSTRAINT "rating_snapshots_month_start" CHECK (extract(day from "rating_snapshots"."period") = 1),
	CONSTRAINT "rating_snapshots_time_control" CHECK ("rating_snapshots"."time_control" in ('classical', 'rapid', 'blitz')),
	CONSTRAINT "rating_snapshots_rating_positive" CHECK ("rating_snapshots"."rating" > 0)
);
--> statement-breakpoint
ALTER TABLE "rating_snapshots" ADD CONSTRAINT "rating_snapshots_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE no action ON UPDATE no action;