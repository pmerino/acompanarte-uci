import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const localesDir = join(dirname(fileURLToPath(import.meta.url)), 'locales');
const load = (lang: string, file: string) =>
  JSON.parse(readFileSync(join(localesDir, lang, file), 'utf8'));

/** Reduce a JSON value to its shape: key names, array lengths and item ids. */
function shape(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map((item) =>
      item && typeof item === 'object' && 'id' in item
        ? { id: (item as { id: unknown }).id, shape: shape(item) }
        : shape(item)
    );
  }
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.keys(value as object)
        .sort()
        .map((k) => [k, k === 'id' ? 'id' : shape((value as Record<string, unknown>)[k])])
    );
  }
  return typeof value;
}

for (const file of readdirSync(join(localesDir, 'es'))) {
  test(`${file}: en tiene la misma estructura que es`, () => {
    assert.ok(existsSync(join(localesDir, 'en', file)), `falta en/${file}`);
    assert.deepEqual(shape(load('en', file)), shape(load('es', file)));
  });
}

test('safety: cuatro bloques con los ids acordados', () => {
  const es = load('es', 'safety.json');
  assert.deepEqual(
    es.groups.map((g: { id: string }) => g.id),
    ['sabes', 'box', 'avisar', 'alta']
  );
});

test('safety: trece mensajes en total', () => {
  const es = load('es', 'safety.json');
  const total = es.groups.reduce(
    (n: number, g: { items: string[] }) => n + g.items.length,
    0
  );
  assert.equal(total, 13);
});

test('safety: no invita a recordar la higiene de manos al personal', () => {
  for (const lang of ['es', 'en']) {
    const text = JSON.stringify(load(lang, 'safety.json'));
    assert.doesNotMatch(text, /recu[eé]rd(a|e)(nos|les)|remind (us|the staff|them)/i);
  }
});

test('feedback: las opciones coinciden con los valores que admite la base de datos', async () => {
  const { ROLES, CLARITY, SECTIONS } = await import('../features/feedback/payload.ts');
  for (const lang of ['es', 'en']) {
    const fb = load(lang, 'feedback.json');
    assert.deepEqual(Object.keys(fb.q1.options), [...ROLES]);
    assert.deepEqual(Object.keys(fb.q3.options), [...CLARITY]);
    assert.deepEqual(Object.keys(fb.q4.options), [...SECTIONS]);
  }
});

test('feedback: el aviso junto al texto libre es el acordado', () => {
  assert.equal(
    load('es', 'feedback.json').notice,
    'No escribas nombres ni datos médicos. Este buzón no se lee a diario: si algo te preocupa, habla con el equipo.'
  );
});
