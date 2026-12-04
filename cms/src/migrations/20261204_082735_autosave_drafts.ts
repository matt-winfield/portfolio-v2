import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-d1-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`_articles_v\` ADD \`autosave\` integer;`)
  await db.run(sql`CREATE INDEX \`_articles_v_autosave_idx\` ON \`_articles_v\` (\`autosave\`);`)
  await db.run(sql`ALTER TABLE \`_projects_v\` ADD \`autosave\` integer;`)
  await db.run(sql`CREATE INDEX \`_projects_v_autosave_idx\` ON \`_projects_v\` (\`autosave\`);`)
  await db.run(sql`ALTER TABLE \`_technologies_v\` ADD \`autosave\` integer;`)
  await db.run(sql`CREATE INDEX \`_technologies_v_autosave_idx\` ON \`_technologies_v\` (\`autosave\`);`)
  await db.run(sql`ALTER TABLE \`_experience_v\` ADD \`autosave\` integer;`)
  await db.run(sql`CREATE INDEX \`_experience_v_autosave_idx\` ON \`_experience_v\` (\`autosave\`);`)
  await db.run(sql`ALTER TABLE \`_qualifications_v\` ADD \`autosave\` integer;`)
  await db.run(sql`CREATE INDEX \`_qualifications_v_autosave_idx\` ON \`_qualifications_v\` (\`autosave\`);`)
  await db.run(sql`ALTER TABLE \`_site_settings_v\` ADD \`autosave\` integer;`)
  await db.run(sql`CREATE INDEX \`_site_settings_v_autosave_idx\` ON \`_site_settings_v\` (\`autosave\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`_articles_v_autosave_idx\`;`)
  await db.run(sql`ALTER TABLE \`_articles_v\` DROP COLUMN \`autosave\`;`)
  await db.run(sql`DROP INDEX \`_projects_v_autosave_idx\`;`)
  await db.run(sql`ALTER TABLE \`_projects_v\` DROP COLUMN \`autosave\`;`)
  await db.run(sql`DROP INDEX \`_technologies_v_autosave_idx\`;`)
  await db.run(sql`ALTER TABLE \`_technologies_v\` DROP COLUMN \`autosave\`;`)
  await db.run(sql`DROP INDEX \`_experience_v_autosave_idx\`;`)
  await db.run(sql`ALTER TABLE \`_experience_v\` DROP COLUMN \`autosave\`;`)
  await db.run(sql`DROP INDEX \`_qualifications_v_autosave_idx\`;`)
  await db.run(sql`ALTER TABLE \`_qualifications_v\` DROP COLUMN \`autosave\`;`)
  await db.run(sql`DROP INDEX \`_site_settings_v_autosave_idx\`;`)
  await db.run(sql`ALTER TABLE \`_site_settings_v\` DROP COLUMN \`autosave\`;`)
}
