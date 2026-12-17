# «Seguridad del paciente» y «Tu opinión»: plan de implementación

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir a la app un apartado de implicación de las familias en la seguridad del paciente y una encuesta breve y anónima sobre la propia app.

**Architecture:** «Seguridad del paciente» es una pantalla de contenido estático más, alimentada por un nuevo espacio de traducción. «Tu opinión» es una pantalla con formulario que envía una fila a una tabla de Supabase mediante una llamada HTTP directa a su API REST (sin añadir la librería de Supabase); la tabla solo admite inserciones anónimas. La lógica del formulario (validar y construir el envío) vive en un módulo puro, sin dependencias de React Native, para poder probarla con el ejecutor de tests de Node.

**Tech Stack:** Expo 54 / expo-router 6 / React Native Web, i18next, AsyncStorage, Supabase (Postgres + PostgREST), `node --test` (Node 22, que ejecuta TypeScript directamente).

**Spec:** `docs/superpowers/specs/2026-12-15-seguridad-familias-y-opinion-design.md`

## Global Constraints

- Todo texto visible existe en `es` y `en`, con la misma estructura de claves.
- Textos para familias: frases cortas, comprensibles a los 14-16 años, tono de invitación, nunca de obligación.
- Prohibido en el apartado de seguridad: invitar a recordar la higiene de manos al personal; pedir que comprueben dosis o tratamientos; cualquier formulario.
- La encuesta no guarda nada que identifique a la persona ni al dispositivo. Texto libre: máximo 500 caracteres.
- La app solo puede insertar en la tabla: ni leer, ni modificar, ni borrar.
- Sin ventanas emergentes.
- Sin dependencias nuevas en `package.json`.
- Crear el proyecto de Supabase requiere la confirmación expresa de Pedro en ese momento.
- Los módulos bajo `src/features/feedback/` que tengan test no importan con el alias `@/` ni nada de React Native (Node no resuelve el alias).

## Review Focus

1. Sin conexión o error del servidor al enviar → mensaje claro y las respuestas siguen en pantalla. (Tarea 3, test de `submitFeedback`; Tarea 4, comprobación en navegador.)
2. Doble toque en «Enviar» → una sola fila. (Tarea 4, comprobación en navegador.)
3. Comentario solo con espacios, o pegado con más de 500 caracteres → se envía `null` / se recorta a 500. (Tarea 3, tests de `buildPayload`.)
4. Idioma del dispositivo con variante (`en-GB`, `es-MX`) o distinto de es/en → se registra `en` o `es`, nunca se rechaza. (Tarea 3, test de `buildPayload`.)
5. AsyncStorage no disponible (navegación privada) → el envío funciona igual; solo no se recuerda que ya respondió. (Tarea 4, `markFeedbackSent` no lanza.)

---

### Task 1: Tests de paridad de traducciones + apartado «Seguridad del paciente»

**Files:**
- Create: `src/i18n/locales/es/safety.json`, `src/i18n/locales/en/safety.json`
- Create: `src/i18n/locales.test.ts`
- Create: `app/(tabs)/mas/seguridad.tsx`
- Modify: `package.json` (script `test`), `src/i18n/index.ts`, `src/data/moreMenu.ts`, `src/constants/colors.ts`, `src/i18n/locales/{es,en}/common.json`

**Interfaces:**
- Produces: script `npm test` = `node --test "src/**/*.test.ts"`; espacio de traducción `safety`; ruta `/(tabs)/mas/seguridad`; `colors.category.safety = '#7BA68C'` (salvia).

- [ ] **Step 1: Añadir el script de test y escribir el test que falla**

`package.json` → `"test": "node --test \"src/**/*.test.ts\""`.

`src/i18n/locales.test.ts`: para cada archivo de `locales/es/*.json`, existe su par en `locales/en/` y la forma de claves coincide (misma estructura recursiva; en arrays, misma longitud y mismos `id` por posición). Además, específico de seguridad:

```ts
test('safety: cuatro bloques con los ids acordados', () => {
  assert.deepEqual(es.groups.map(g => g.id), ['sabes', 'box', 'avisar', 'alta']);
});
test('safety: no invita a recordar la higiene de manos al personal', () => {
  assert.doesNotMatch(JSON.stringify(es), /recu[eé]rd(a|e)(nos|les)/i);
});
```

- [ ] **Step 2: Ejecutar y ver que falla**

Run: `npm test` → FAIL (no existe `safety.json`).

- [ ] **Step 3: Crear `es/safety.json` con este texto exacto**

```json
{
  "title": "Seguridad del paciente",
  "subtitle": "Cómo puedes ayudarnos a cuidar mejor de tu familiar",
  "intro": "La seguridad de tu familiar es trabajo del equipo de la UCI. Pero tú le conoces mejor que nadie, y por eso tu ayuda cuenta. Aquí tienes algunas cosas sencillas que puedes hacer. No son obligaciones: son maneras de sumar.",
  "groups": [
    {
      "id": "sabes",
      "title": "Lo que tú sabes y nosotros no",
      "icon": "lightbulb-outline",
      "items": [
        "Cuéntanos sus alergias, las medicinas que toma en casa (también las de herbolario) y sus enfermedades. Dínoslo aunque creas que ya lo sabemos.",
        "Si usa gafas, audífonos o dentadura, tráelos. Le ayudan a entender dónde está y a comunicarse.",
        "Nadie le conoce como tú. Si le notas distinto, más confuso o más inquieto que la última vez, dínoslo."
      ]
    },
    {
      "id": "box",
      "title": "Lo que puedes hacer en el box",
      "icon": "front-hand",
      "items": [
        "Lávate las manos o usa el gel al entrar y al salir.",
        "Si hay un cartel de aislamiento en la puerta, pregunta antes de entrar. Te diremos si necesitas bata, guantes o mascarilla.",
        "Si tienes fiebre, tos, diarrea o cualquier infección, es mejor que no vengas ese día.",
        "Ayúdale a situarse: dile qué día es, dónde está y quién eres. Esto ayuda a que no se desoriente.",
        "No le des comida, bebida ni medicinas de casa sin preguntar antes.",
        "No toques las bombas, los monitores ni las alarmas.",
        "No bajes las barandillas de la cama ni le ayudes a levantarse sin preguntar antes."
      ]
    },
    {
      "id": "avisar",
      "title": "Cuándo avisar",
      "icon": "campaign",
      "items": [
        "Si ves algo que te preocupa, avisa a la enfermera en ese momento: un tubo o un cable suelto, un apósito despegado, sangre o una alarma que no para. No molestas.",
        "Si no entiendes algo o crees que hay un error, pregunta. Preferimos que preguntes."
      ]
    },
    {
      "id": "alta",
      "title": "Al salir de la UCI",
      "icon": "transfer-within-a-station",
      "items": [
        "El paso a planta es un momento delicado. Pregunta qué medicinas lleva, qué ha cambiado y a qué hay que estar atentos."
      ]
    }
  ]
}
```

`en/safety.json`: traducción fiel, misma estructura, mismo tono («box» → «room»; «planta» → «the ward»).

- [ ] **Step 4: Registrar y enlazar**

- `src/i18n/index.ts`: importar ambos `safety.json`, añadirlos a `resources` y `'safety'` a `ns`.
- `colors.ts`: `category.safety: '#7BA68C'`.
- `common.json` (es): `more.safety: "Seguridad del paciente"`, `more.safetyDescription: "Cómo ayudarnos a cuidar mejor de tu familiar"`. (en): `"Patient safety"`, `"How you can help us keep your loved one safe"`.
- `moreMenu.ts`: elemento `id: 'safety'`, `route: '/(tabs)/mas/seguridad'`, `icon: 'health-and-safety'`, `color: colors.category.safety`, `colorLight: colors.sageLight`, insertado justo después de `help`.

- [ ] **Step 5: Crear `app/(tabs)/mas/seguridad.tsx`**

Mismo esqueleto que `ayudar.tsx` (`Stack.Screen` con título, `ScreenContainer`, `SectionHeader`). Debajo del encabezado, `intro` en una caja como `descriptionBox` de la pantalla de inicio. Después, un `Accordion` por grupo, **todos con `defaultOpen`** (el contenido es corto y no debe quedar escondido), y dentro cada elemento como fila: icono `check-circle` en `colors.sage` + texto `body`.

- [ ] **Step 6: Verificar**

Run: `npm test` → PASS. Run: `npx tsc --noEmit` → sin errores.
Run: `npm run build:web`, servir `dist/` y con Playwright (viewport 390×844) abrir `/mas`, pulsar «Seguridad del paciente» y comprobar que se ven los 4 títulos de bloque y 13 elementos; repetir tras cambiar a inglés. Captura de pantalla de ambas.

- [ ] **Step 7: Commit**

`feat: apartado de seguridad del paciente para familias`

---

### Task 2: Base de datos de opiniones

**Files:**
- Create: `supabase/migrations/20261215000000_app_feedback.sql` (copia de la migración aplicada, como registro)
- Create: `src/config/feedback.ts`

**Interfaces:**
- Produces: tabla `public.app_feedback`; `FEEDBACK_ENDPOINT: string` (`https://<ref>.supabase.co/rest/v1/app_feedback`) y `FEEDBACK_KEY: string` (clave publicable) exportadas desde `src/config/feedback.ts`. La clave publicable es pública por diseño; se puede versionar.

- [ ] **Step 1: Pedir confirmación a Pedro y crear el proyecto**

Proyecto nuevo `acompanarte-uci`, misma organización que los existentes, región `eu-west-3`. No reutilizar `patient-safety-app`. Si el plan gratuito no admite otro proyecto activo, parar y consultar.

- [ ] **Step 2: Aplicar la migración**

```sql
create table public.app_feedback (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  language text not null check (language in ('es','en')),
  app_version text not null check (char_length(app_version) between 1 and 20),
  role text check (role in ('family','patient','professional','other')),
  usefulness smallint not null check (usefulness between 1 and 5),
  clarity text check (clarity in ('yes','partly','no')),
  best_section text check (best_section in ('conditions','devices','info','help','safety','other')),
  comment text check (char_length(comment) <= 500)
);
alter table public.app_feedback enable row level security;
revoke all on public.app_feedback from anon, authenticated;
grant insert on public.app_feedback to anon;
create policy "anon_insert_only" on public.app_feedback
  for insert to anon with check (true);
```

- [ ] **Step 3: Verificar permisos con SQL**

Como rol `anon` (`set local role anon` dentro de una transacción que se revierte):
- `insert` válido → OK.
- `insert` con `usefulness = 6` → error de check.
- `insert` con `comment` de 501 caracteres → error de check.
- `select`, `update`, `delete` → `permission denied`.

Ejecutar los avisos de seguridad de Supabase (`get_advisors`, tipo security) → ninguno sobre esta tabla.

- [ ] **Step 4: Escribir `src/config/feedback.ts`** con la URL del proyecto y su clave publicable, y guardar el SQL en `supabase/migrations/`.

- [ ] **Step 5: Commit**

`feat: tabla de opiniones sobre la app (solo inserción anónima)`

---

### Task 3: Lógica de la encuesta (módulo puro)

**Files:**
- Create: `src/features/feedback/payload.ts`, `src/features/feedback/payload.test.ts`
- Create: `src/features/feedback/submit.ts`, `src/features/feedback/submit.test.ts`

**Interfaces:**
- Produces:

```ts
// payload.ts
export const ROLES = ['family','patient','professional','other'] as const;
export const CLARITY = ['yes','partly','no'] as const;
export const SECTIONS = ['conditions','devices','info','help','safety','other'] as const;
export const COMMENT_MAX = 500;
export interface FeedbackAnswers {
  role: typeof ROLES[number] | null;
  usefulness: number | null;          // 1..5
  clarity: typeof CLARITY[number] | null;
  bestSection: typeof SECTIONS[number] | null;
  comment: string;
}
export interface FeedbackPayload {
  language: 'es' | 'en'; app_version: string;
  role: string | null; usefulness: number;
  clarity: string | null; best_section: string | null; comment: string | null;
}
export function canSubmit(a: FeedbackAnswers): boolean;   // true solo si usefulness es entero 1..5
export function buildPayload(a: FeedbackAnswers, language: string, appVersion: string): FeedbackPayload; // lanza si !canSubmit

// submit.ts
export type SubmitResult = { ok: true } | { ok: false; reason: 'network' | 'server' };
export async function submitFeedback(
  payload: FeedbackPayload,
  opts: { endpoint: string; key: string; fetchImpl?: typeof fetch; timeoutMs?: number }
): Promise<SubmitResult>;
```

- [ ] **Step 1: Tests de `payload` (fallan)**

```ts
const base = { role: null, usefulness: 4, clarity: null, bestSection: null, comment: '' };
canSubmit({ ...base, usefulness: null }) === false
canSubmit({ ...base, usefulness: 0 }) === false; canSubmit({ ...base, usefulness: 6 }) === false
canSubmit(base) === true
buildPayload(base, 'es', '1.0.0') → { language:'es', app_version:'1.0.0', role:null, usefulness:4, clarity:null, best_section:null, comment:null }
buildPayload({ ...base, comment: '   \n ' }, 'es', '1.0.0').comment === null
buildPayload({ ...base, comment: '  hola  ' }, 'es', '1.0.0').comment === 'hola'
buildPayload({ ...base, comment: 'a'.repeat(600) }, 'es', '1.0.0').comment.length === 500
buildPayload(base, 'en-GB', '1.0.0').language === 'en'
buildPayload(base, 'es-MX', '1.0.0').language === 'es'
buildPayload(base, 'fr', '1.0.0').language === 'es'
assert.throws(() => buildPayload({ ...base, usefulness: null }, 'es', '1.0.0'))
```

El recorte a 500 cuenta como Postgres `char_length` (puntos de código, no unidades UTF-16): test con 500 emojis `'😀'.repeat(500)` → se conserva entero; con 501 → `[...comment].length === 500`.

- [ ] **Step 2: `npm test` → FAIL. Step 3: implementar `payload.ts`. Step 4: `npm test` → PASS.**

- [ ] **Step 5: Tests de `submit` (fallan)**, con `fetchImpl` falso:

```ts
// 201 → { ok: true }; y la petición fue POST al endpoint con cabeceras
//   apikey: key, Content-Type: application/json, Prefer: return=minimal, y body = JSON.stringify(payload)
// respuesta 400 o 500 → { ok: false, reason: 'server' }
// fetchImpl que rechaza (TypeError) → { ok: false, reason: 'network' }
// fetchImpl que no resuelve nunca, timeoutMs: 20 → { ok: false, reason: 'network' }
```

`timeoutMs` por defecto: 10000 (con `AbortController`). `submitFeedback` nunca lanza.

- [ ] **Step 6: `npm test` → FAIL. Step 7: implementar `submit.ts`. Step 8: `npm test` → PASS.**

- [ ] **Step 9: Commit**

`feat: lógica de validación y envío de la encuesta`

---

### Task 4: Pantalla «Tu opinión» y tarjeta en inicio

**Files:**
- Create: `src/i18n/locales/es/feedback.json`, `src/i18n/locales/en/feedback.json`
- Create: `app/(tabs)/mas/opinion.tsx`
- Create: `src/features/feedback/sentFlag.ts`
- Create: `src/components/content/FeedbackCard.tsx`
- Modify: `src/i18n/index.ts`, `src/data/moreMenu.ts`, `src/constants/colors.ts`, `src/i18n/locales/{es,en}/common.json`, `app/(tabs)/index.tsx`

**Interfaces:**
- Consumes: todo lo de Task 3; `FEEDBACK_ENDPOINT`, `FEEDBACK_KEY` de Task 2; versión de la app de `expo-constants` (`Constants.expoConfig?.version ?? 'unknown'`).
- Produces: ruta `/(tabs)/mas/opinion`; `hasSentFeedback(): Promise<boolean>` y `markFeedbackSent(): Promise<void>` (clave `@acompanarte_feedback_sent`; ninguna de las dos lanza); `colors.category.feedback = '#E8A87C'` (melocotón).

- [ ] **Step 1: Textos (`es/feedback.json`), exactos**

```json
{
  "title": "Tu opinión",
  "subtitle": "Ayúdanos a mejorar esta app. Es anónimo y no lleva más de un minuto.",
  "q1": { "label": "¿Quién eres?", "options": { "family": "Familiar", "patient": "Paciente", "professional": "Profesional", "other": "Otro" } },
  "q2": { "label": "¿Te ha resultado útil la app?", "low": "Nada útil", "high": "Muy útil", "star": "{{count}} de 5" },
  "q3": { "label": "¿Se entiende bien lo que explica?", "options": { "yes": "Sí", "partly": "A medias", "no": "No" } },
  "q4": { "label": "¿Qué apartado te ha servido más?", "options": { "conditions": "Patologías", "devices": "Dispositivos", "info": "Información útil", "help": "Cómo ayudar", "safety": "Seguridad del paciente", "other": "Otro" } },
  "q5": { "label": "¿Qué echas en falta o qué mejorarías?", "optional": "Opcional", "placeholder": "Escribe aquí tu sugerencia", "counter": "{{count}}/500" },
  "notice": "No escribas nombres ni datos médicos. Este buzón no se lee a diario: si algo te preocupa, habla con el equipo.",
  "required": "Solo es obligatoria la valoración de 1 a 5.",
  "send": "Enviar",
  "sending": "Enviando…",
  "errorNetwork": "No se ha podido enviar. Comprueba tu conexión e inténtalo de nuevo. Tus respuestas siguen aquí.",
  "errorServer": "Ha habido un problema al enviar. Inténtalo de nuevo en unos minutos. Tus respuestas siguen aquí.",
  "thanksTitle": "¡Gracias!",
  "thanksBody": "Tu opinión nos ayuda a mejorar la app para otras familias.",
  "card": { "title": "¿Nos ayudas a mejorar?", "body": "Cuéntanos qué te parece la app. Es anónimo.", "cta": "Dar mi opinión" }
}
```

`en/feedback.json`: traducción fiel, misma estructura. Menú (`common.json`): `more.feedback: "Tu opinión"` / `"Your feedback"`; `more.feedbackDescription: "Dinos qué te parece la app"` / `"Tell us what you think of the app"`. Añadir el test de paridad no requiere cambios: el de Task 1 ya recorre todos los archivos. Añadir a `locales.test.ts`: las claves de `q1/q3/q4.options` coinciden exactamente con `ROLES`, `CLARITY`, `SECTIONS`.

- [ ] **Step 2: `npm test` → FAIL (faltan los archivos). Crear y registrar el espacio `feedback` → PASS.**

- [ ] **Step 3: Menú**

`moreMenu.ts`: elemento `id: 'feedback'`, `route: '/(tabs)/mas/opinion'`, `icon: 'rate-review'`, `color: colors.category.feedback`, `colorLight: colors.peachLight`, insertado justo antes de `settings`.

- [ ] **Step 4: `opinion.tsx`**

Una sola pantalla con desplazamiento, en este orden: encabezado, P1 (botones de opción única), P2 (cinco estrellas pulsables, con `low`/`high` debajo y `accessibilityLabel` = `q2.star`), P3, P4, P5 (`TextInput` multilínea, `maxLength={500}`, contador), aviso `notice` siempre visible junto al campo de texto (caja con icono `info-outline`), nota `required`, botón «Enviar».

Reglas:
- Opción única: volver a pulsar la opción elegida la deselecciona.
- Botón deshabilitado si `!canSubmit(answers)` o mientras se envía (texto `sending`). Esto es la protección contra doble envío.
- Al enviar: `buildPayload(answers, i18n.language, version)` → `submitFeedback`. Si `ok`: `markFeedbackSent()` y sustituir el formulario por la vista de gracias (icono `favorite`, `thanksTitle`, `thanksBody`). Si no: mostrar `errorNetwork` o `errorServer` sobre el botón (color `colors.error`) y no tocar las respuestas.
- Altura mínima de cualquier elemento pulsable: 44 px.

- [ ] **Step 5: `FeedbackCard` en inicio**

`FeedbackCard`: tarjeta con borde izquierdo `colors.category.feedback`, `card.title`, `card.body` y enlace `card.cta` → `/(tabs)/mas/opinion`. En `app/(tabs)/index.tsx`, colocarla entre la caja de ánimo (`encouragement`) y el selector de idioma, y mostrarla solo si `hasSentFeedback()` es `false` (comprobar al enfocar la pantalla, con `useFocusEffect`, para que desaparezca al volver tras enviar).

- [ ] **Step 6: Verificar en navegador**

`npx tsc --noEmit` y `npm test` → OK. `npm run build:web`, servir `dist/`, Playwright a 390×844, interceptando las peticiones a `FEEDBACK_ENDPOINT`:

1. Sin elegir estrellas, «Enviar» está deshabilitado.
2. Respuesta 201 simulada: rellenar todo, enviar → aparece «¡Gracias!»; el cuerpo de la petición capturada coincide con lo elegido; al volver a inicio la tarjeta ya no está.
3. Petición abortada: aparece `errorNetwork` y las respuestas siguen marcadas.
4. Respuesta 201 con 1 s de retraso y doble clic en «Enviar» → exactamente una petición.
5. Pegar 600 caracteres en el comentario → el campo se queda en 500 y el contador marca 500/500.
6. Repetir el caso 2 en inglés.

Capturas de: formulario vacío, formulario relleno, gracias, error, inicio con tarjeta.

- [ ] **Step 7: Envío real**

Un envío real contra Supabase desde un despliegue de vista previa (o desde el contenedor, si se autoriza el host del proyecto) con comentario `PRUEBA - borrar`; comprobar por SQL que la fila llegó y borrarla. Si no es posible desde este entorno, decirlo y dejarlo como comprobación pendiente para Pedro.

- [ ] **Step 8: Commit**

`feat: encuesta «Tu opinión» y tarjeta en la pantalla de inicio`
