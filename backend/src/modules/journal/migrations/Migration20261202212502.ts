import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261202212502 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "journal_subscriber" drop constraint if exists "journal_subscriber_email_unique";`);
    this.addSql(`alter table if exists "journal_article" drop constraint if exists "journal_article_slug_unique";`);
    this.addSql(`alter table if exists "journal_category" drop constraint if exists "journal_category_handle_unique";`);
    this.addSql(`alter table if exists "journal_author" drop constraint if exists "journal_author_handle_unique";`);
    this.addSql(`create table if not exists "journal_author" ("id" text not null, "name" text not null, "handle" text not null, "role" text null, "bio" text null, "avatar_url" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "journal_author_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_journal_author_handle_unique" ON "journal_author" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_journal_author_deleted_at" ON "journal_author" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "journal_category" ("id" text not null, "name" text not null, "handle" text not null, "description" text null, "shop_category_handles" jsonb null, "rank" integer not null default 0, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "journal_category_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_journal_category_handle_unique" ON "journal_category" ("handle") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_journal_category_deleted_at" ON "journal_category" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "journal_article" ("id" text not null, "title" text not null, "slug" text not null, "summary" text null, "body" text not null default '', "cover_image_url" text null, "cover_image_alt" text null, "status" text check ("status" in ('draft', 'published')) not null default 'draft', "published_at" timestamptz null, "featured" boolean not null default false, "seo_title" text null, "seo_description" text null, "tags" jsonb null, "product_handles" jsonb null, "sources" jsonb null, "review_type" text check ("review_type" in ('none', 'health', 'founder')) not null default 'none', "review_status" text check ("review_status" in ('not_required', 'pending', 'approved')) not null default 'not_required', "reviewed_by" text null, "reviewed_at" timestamptz null, "next_review_at" timestamptz null, "is_demo" boolean not null default false, "category_id" text null, "author_id" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "journal_article_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_journal_article_slug_unique" ON "journal_article" ("slug") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_journal_article_category_id" ON "journal_article" ("category_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_journal_article_author_id" ON "journal_article" ("author_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_journal_article_deleted_at" ON "journal_article" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "journal_subscriber" ("id" text not null, "email" text not null, "consented_at" timestamptz not null, "source" text null, "unsubscribed_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "journal_subscriber_pkey" primary key ("id"));`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_journal_subscriber_email_unique" ON "journal_subscriber" ("email") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_journal_subscriber_deleted_at" ON "journal_subscriber" ("deleted_at") WHERE deleted_at IS NULL;`);

    this.addSql(`alter table if exists "journal_article" add constraint "journal_article_category_id_foreign" foreign key ("category_id") references "journal_category" ("id") on update cascade on delete set null;`);
    this.addSql(`alter table if exists "journal_article" add constraint "journal_article_author_id_foreign" foreign key ("author_id") references "journal_author" ("id") on update cascade on delete set null;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "journal_article" drop constraint if exists "journal_article_author_id_foreign";`);

    this.addSql(`alter table if exists "journal_article" drop constraint if exists "journal_article_category_id_foreign";`);

    this.addSql(`drop table if exists "journal_author" cascade;`);

    this.addSql(`drop table if exists "journal_category" cascade;`);

    this.addSql(`drop table if exists "journal_article" cascade;`);

    this.addSql(`drop table if exists "journal_subscriber" cascade;`);
  }

}
