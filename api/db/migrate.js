'use strict';
// Chay cac tep .sql trong db/migrations theo thu tu ten, moi tep dung MOT lan.
// Da chay tep nao ghi vao bang schema_migrations, nen chay lai nhieu lan khong hong.
const fs = require('node:fs');
const path = require('node:path');
const mysql = require('mysql2/promise');
const config = require('../src/config');

const THU_MUC = path.join(__dirname, 'migrations');

async function main() {
  // multipleStatements: mot tep migration chua nhieu cau CREATE lien tiep
  const conn = await mysql.createConnection({ ...config.db, multipleStatements: true });
  await conn.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    filename VARCHAR(190) NOT NULL,
    applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uq_mig_file (filename)
  ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci`);

  const [daChay] = await conn.query('SELECT filename FROM schema_migrations');
  const xong = new Set(daChay.map((r) => r.filename));
  const tep = fs.readdirSync(THU_MUC).filter((f) => f.endsWith('.sql')).sort();

  let moi = 0;
  for (const f of tep) {
    if (xong.has(f)) {
      console.log(`bo qua ${f} (da chay)`);
      continue;
    }
    console.log(`chay  ${f}`);
    await conn.query(fs.readFileSync(path.join(THU_MUC, f), 'utf8'));
    await conn.query('INSERT INTO schema_migrations (filename) VALUES (?)', [f]);
    moi += 1;
  }

  await conn.end();
  console.log(`migration xong tren CSDL ${config.db.database}: them ${moi} tep`);
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
