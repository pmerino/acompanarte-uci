# Diseño: «Seguridad del paciente» para familias y «Tu opinión»

Fecha: 2026-12-15. Tamaño: dos cambios pequeños e independientes.

## Por qué

La supervisora de enfermería pidió dos cosas para la app:

1. Un apartado de implicación de las familias en la seguridad del paciente.
2. Una pequeña encuesta dentro de la app sobre qué les parece la app y qué mejorarían.

La experiencia de la familia en la unidad ya se mide con otra encuesta (otro QR), así que
queda fuera.

## Objetivos, no objetivos y lo que sería un fracaso

- Objetivo: que la familia sepa qué puede hacer, en concreto, para que su familiar esté más
  seguro, y que pueda decirnos en un minuto qué le parece la app.
- No objetivo: notificación de incidentes por familias; encuesta de satisfacción con la unidad;
  panel de resultados dentro de la app.
- Fracaso aunque funcione: que el apartado de seguridad haga sentir a la familia responsable o
  vigilante; que invite a recordar la higiene de manos al personal (descartado expresamente);
  que el buzón de opinión se use como canal de urgencias o reclamaciones.

## Parte 1: apartado «Seguridad del paciente»

Entrada nueva en «Más», justo después de «Cómo ayudar a tu familiar». Mismo formato de
desplegables que esa pantalla. Español e inglés. Lenguaje para 14-16 años, frases cortas,
tono de invitación («puedes ayudarnos»), nunca de obligación.

Introducción breve: la seguridad es trabajo del equipo; la familia conoce al paciente mejor
que nadie y por eso su ayuda cuenta.

Contenido, en tres bloques:

**Lo que tú sabes y nosotros no**
- Alergias, medicación habitual (incluidos productos de herbolario) y enfermedades previas:
  cuéntanoslo aunque creas que ya consta.
- Cómo es en su día a día: si usa gafas, audífonos o dentadura, tráelos.
- «Nadie le conoce como tú»: si le notas distinto, más confuso o más inquieto que la última
  vez, dínoslo.

**Lo que puedes hacer en el box**
- Lávate las manos o usa el gel al entrar y al salir.
- Si hay un cartel de aislamiento en la puerta, pregunta antes de entrar y ponte lo que te
  indiquen (bata, guantes, mascarilla).
- No vengas si tienes fiebre, tos, diarrea u otra infección.
- Ayúdale a orientarse: dile qué día es, dónde está, quién eres (ayuda a prevenir el delirium).
- No le des comida, bebida ni medicinas de casa sin preguntar antes.
- No toques bombas, monitores ni alarmas. No bajes las barandillas ni le ayudes a levantarse
  sin preguntar antes.

**Cuándo avisar**
- Si ves algo que te preocupa (un tubo o cable suelto, un apósito despegado, sangre, una
  alarma que no para), avisa a la enfermera en ese momento. No molestas.
- Si no entiendes algo o crees que hay un error, pregunta. Preferimos que preguntes.

**Al salir de la UCI**
- El paso a planta es un momento delicado: pregunta qué medicación lleva, qué ha cambiado y a
  qué hay que estar atentos.

Fuera expresamente: invitar a recordar la higiene de manos al personal; pedir a la familia que
compruebe dosis o tratamientos; cualquier formulario.

## Parte 2: «Tu opinión»

### Enfoques considerados

- **A. Pantalla propia + base de datos en Supabase (elegido).** Integrada, anónima, bilingüe,
  resultados exportables. Pega: la app deja de ser «no recoge nada» y los datos quedan fuera
  de SACYL. El autor de la app no prevé problemas con el centro.
- B. Formulario corporativo incrustado. Datos dentro de SACYL, pero aspecto ajeno y depende de
  que permita incrustarse.
- C. Botón que abre un correo. Sin servidor, pero no es anónimo y casi nadie respondería.

### Qué ve la familia

Entrada «Tu opinión» en «Más» (antes de «Ajustes») y una tarjeta discreta en la pantalla de
inicio. Sin ventanas emergentes.

Una sola pantalla:

1. ¿Quién eres? Familiar / Paciente / Profesional / Otro.
2. ¿Te ha resultado útil la app? 1 a 5.
3. ¿Se entiende bien lo que explica? Sí / A medias / No.
4. ¿Qué apartado te ha servido más? Patologías / Dispositivos / Información útil / Cómo ayudar /
   Seguridad del paciente / Otro (una opción).
5. ¿Qué echas en falta o qué mejorarías? Texto libre, opcional, máximo 500 caracteres.

Junto al texto libre, aviso fijo: «No escribas nombres ni datos médicos. Este buzón no se lee
a diario: si algo te preocupa, habla con el equipo.»

Solo la pregunta 2 es obligatoria. Al enviar: mensaje de gracias. Si no hay conexión o falla:
mensaje claro y se conservan las respuestas en pantalla para reintentar. Tras enviar, la
tarjeta de inicio deja de mostrarse en ese dispositivo (se puede seguir entrando desde «Más»).

### Datos

- Una tabla con: fecha, idioma, las cinco respuestas y la versión de la app. Nada que
  identifique a la persona ni al dispositivo.
- La app solo puede insertar; no puede leer, modificar ni borrar. Límites en la base de datos:
  valores permitidos por pregunta y longitud del texto.
- Los resultados se consultan desde el panel de Supabase (exportable a CSV/Excel).
- Proyecto de Supabase nuevo y propio para esta app, en región de la UE. No se reutiliza
  «patient-safety-app» para no mezclar con el registro de eventos adversos. Crear el proyecto
  requiere confirmación expresa del autor en el momento de hacerlo.

## Queda para quien lo construya

Iconos y colores de las dos entradas, nombres de rutas y archivos, redacción final en inglés,
forma exacta de la tarjeta de inicio, y la protección básica contra envíos repetidos.
