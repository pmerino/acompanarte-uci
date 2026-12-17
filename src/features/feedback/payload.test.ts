import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildPayload, canSubmit, COMMENT_MAX, type FeedbackAnswers } from './payload.ts';

const base: FeedbackAnswers = {
  role: null,
  usefulness: 4,
  clarity: null,
  bestSection: null,
  comment: '',
};

test('canSubmit: exige una valoración entera de 1 a 5', () => {
  assert.equal(canSubmit({ ...base, usefulness: null }), false);
  assert.equal(canSubmit({ ...base, usefulness: 0 }), false);
  assert.equal(canSubmit({ ...base, usefulness: 6 }), false);
  assert.equal(canSubmit({ ...base, usefulness: 3.5 }), false);
  assert.equal(canSubmit(base), true);
});

test('buildPayload: respuestas mínimas', () => {
  assert.deepEqual(buildPayload(base, 'es', '1.0.0'), {
    language: 'es',
    app_version: '1.0.0',
    role: null,
    usefulness: 4,
    clarity: null,
    best_section: null,
    comment: null,
  });
});

test('buildPayload: respuestas completas', () => {
  assert.deepEqual(
    buildPayload(
      { role: 'family', usefulness: 5, clarity: 'partly', bestSection: 'safety', comment: 'Muy bien' },
      'en',
      '1.2.0'
    ),
    {
      language: 'en',
      app_version: '1.2.0',
      role: 'family',
      usefulness: 5,
      clarity: 'partly',
      best_section: 'safety',
      comment: 'Muy bien',
    }
  );
});

test('buildPayload: comentario solo con espacios se envía como null', () => {
  assert.equal(buildPayload({ ...base, comment: '   \n ' }, 'es', '1.0.0').comment, null);
});

test('buildPayload: recorta espacios alrededor del comentario', () => {
  assert.equal(buildPayload({ ...base, comment: '  hola  ' }, 'es', '1.0.0').comment, 'hola');
});

test('buildPayload: recorta el comentario a 500 caracteres', () => {
  assert.equal(COMMENT_MAX, 500);
  assert.equal(buildPayload({ ...base, comment: 'a'.repeat(600) }, 'es', '1.0.0').comment?.length, 500);
});

test('buildPayload: cuenta caracteres como Postgres, no unidades UTF-16', () => {
  const kept = buildPayload({ ...base, comment: '😀'.repeat(500) }, 'es', '1.0.0').comment ?? '';
  assert.equal([...kept].length, 500);
  const cut = buildPayload({ ...base, comment: '😀'.repeat(501) }, 'es', '1.0.0').comment ?? '';
  assert.equal([...cut].length, 500);
});

test('buildPayload: normaliza el idioma a es o en', () => {
  assert.equal(buildPayload(base, 'en-GB', '1.0.0').language, 'en');
  assert.equal(buildPayload(base, 'es-MX', '1.0.0').language, 'es');
  assert.equal(buildPayload(base, 'fr', '1.0.0').language, 'es');
});

test('buildPayload: versión vacía o demasiado larga no rompe el envío', () => {
  assert.equal(buildPayload(base, 'es', '').app_version, 'unknown');
  assert.equal(buildPayload(base, 'es', 'x'.repeat(40)).app_version.length, 20);
});

test('buildPayload: lanza si falta la valoración', () => {
  assert.throws(() => buildPayload({ ...base, usefulness: null }, 'es', '1.0.0'));
});
