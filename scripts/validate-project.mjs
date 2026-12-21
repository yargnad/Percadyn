import fs from 'node:fs';
import path from 'node:path';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const schemaPath = path.resolve(process.cwd(), 'schemas/percadyn.project.schema.json');
const schema = JSON.parse(fs.readFileSync(schemaPath, 'utf8'));
const ajv = new Ajv2020({ allErrors: true, strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error('Usage: node scripts/validate-project.mjs <file.percadyn.json> [...]');
  process.exit(1);
}

let failed = false;
for (const f of files) {
  const full = path.resolve(process.cwd(), f);
  const data = JSON.parse(fs.readFileSync(full, 'utf8'));
  const ok = validate(data);
  if (ok) {
    console.log(`PASS  ${f}`);
  } else {
    console.error(`FAIL  ${f}`);
    for (const err of validate.errors || []) {
      console.error(`  ${err.instancePath || '/'} ${err.message}`);
    }
    failed = true;
  }
}

process.exit(failed ? 1 : 0);
