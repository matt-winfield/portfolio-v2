import { type MigrateDownArgs, type MigrateUpArgs, sql } from "@payloadcms/db-d1-sqlite";

/**
 * Drops the record the one-off copy into the Western Europe database left behind (it marked the
 * copy as handed to a deploy). Not part of Payload's schema; nothing reads it.
 */
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.run(sql`DROP TABLE IF EXISTS \`cms_database_handed_over\``);
}

/** Nothing to restore: the record only mattered during the move. */
export async function down(_args: MigrateDownArgs): Promise<void> {}
