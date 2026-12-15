import { existsSync, readFileSync } from "node:fs";
import { Pool } from "pg";

const QUESTIONS = "db/questions.private.json";

async function main() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  await pool.query(readFileSync("db/schema.sql", "utf8"));

  if (existsSync(QUESTIONS)) {
    await pool.query(
      `insert into questions (id, text, options, answer, explanation)
       select id, text, options, answer, explanation
         from jsonb_to_recordset($1::jsonb) as q(id int, text text, options jsonb, answer int, explanation text)
       on conflict (id) do update set text = excluded.text, options = excluded.options,
         answer = excluded.answer, explanation = excluded.explanation`,
      [readFileSync(QUESTIONS, "utf8")],
    );
  } else {
    console.warn(`${QUESTIONS} not found, questions left as they are`);
  }

  const { rows } = await pool.query("select (select count(*)::int from questions) as questions, opens_at, closes_at from settings");
  console.log("Database ready", rows[0]);
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
