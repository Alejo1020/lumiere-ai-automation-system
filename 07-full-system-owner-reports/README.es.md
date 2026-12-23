# Sistema completo + reportes a la dueña + oficina de IA (Lumière Aesthetics) 🏆

[🇬🇧 English](README.md) | 🇪🇸 Español

> Insignia del portafolio **Lumière Aesthetics**: un med spa ficticio en Old Town Scottsdale, Arizona, construido como si fuera un cliente que paga.
> La parte 1 captura el lead, la parte 2 atiende y agenda por WhatsApp, la parte 3 recupera a los leads que se quedan callados, la parte 4 se asegura de que las clientas lleguen, la parte 5 pide la calificación y la reseña, la parte 6 hace volver a las clientas. **La parte 7 une los seis en un solo sistema y demuestra su valor en plata cada semana y cada mes**, y suma una "oficina de IA" donde se ve todo el sistema trabajando.
>
> 💬 **WhatsApp o SMS:** la demo corre por WhatsApp, pero todos los mensajes salen por un solo bloque de envío compartido, así que el mismo sistema funciona por SMS (Twilio) sin cambiar la lógica.

**Demo en vivo:** https://lumiere-office.pages.dev/?lang=es (simulación de un mes de demostración). Agrega `&mode=live` para ver los eventos del sistema real.

![La oficina de IA de día, con el valor estimado del mes](screenshots/office-day.jpg)

---

## Problema

La dueña de un med spa que compra automatización termina pagando varios retainers y no tiene cómo saber si le rinden.

- **No hay números.** Nadie le dice cuántos leads se atendieron a las 11 p. m., cuántas citas se agendaron sin recepcionista ni cuántas inasistencias se evitaron. Se le van 1-2 horas a la semana mirando la agenda y el WhatsApp para "más o menos saber cómo vamos".
- **Las alertas llegan tarde o nunca.** Una queja, una pregunta médica o una falla del sistema le deberían llegar en minutos, y solo esas, no 50 notificaciones al día.
- **El retainer es el primer gasto que se corta.** Si el valor no se ve cada mes, el servicio se cancela en el primer mes flojo.

## Solución

Cinco workflows nuevos de n8n encima de las partes 1 a 6, más cambios pequeños en los que ya existían. Cada flujo emite sus hitos con un solo formato; los reportes leen el mismo Google Sheet que escriben los agentes; la dueña edita los supuestos.

```
Cada flujo (Lead Capture, WhatsApp Inbound, Booking, Nurture Sequences, Appointment Reminders, Post-Service, Rating, Retention, Error Alert)
  └─ hito → Office Event → hoja Eventos  (lead llega, cita, toque enviado, recordatorio confirmado,
                                          reseña, clienta que vuelve, escalamiento, error)

Dueña, en el momento (WhatsApp, solo cuando debe actuar)
  escalamiento (WhatsApp Inbound) · nota baja (Rating) · falla del sistema (Error Alert: sin tecnicismos, máx. 1 por flujo cada 30 min)

Dueña, cada lunes 8 a. m. (WhatsApp, 30 segundos)       Dueña, día 1 de cada mes (correo con la marca)
  Weekly Summary                                         Monthly ROI
    → Metrics (un solo juego de números)                   → Metrics (mes vs. mes calendario anterior)
    → plantilla fija, sin líneas en cero                   → Sonnet escribe una nota de 3 frases; todo número que
    → Send WhatsApp                                          escriba debe existir en los datos, si no, nota fija
                                                           → 6 tarjetas, mes contra mes, "cómo lo calculamos"
                                                           → Send Email (modo interno)

Demo en vivo: oficina de IA (Cloudflare Pages)
  simulación: repite un mes de demostración (un día = 40 s, hasta 6 veces más rápido), sin n8n, sin tokens, sin mensajes
  historias: tres clientas ficticias, paso a paso, con un chat de ejemplo
  en vivo: consulta Office Feed (webhook de solo lectura, solo nombres de pila, números en caché 5 min)
```

**Cómo se calcula el valor (`Metrics`, la dueña lo ve en el correo):**

| Concepto | Fórmula | Fuente |
|---|---|---|
| Horas ahorradas | tareas que hizo el sistema × minutos que tardaría una persona × $/hora | Hojas + hoja `ROI` |
| No-shows evitados | visitas con recordatorio × tasa de inasistencia sin sistema (20 %) − inasistencias reales | `Citas`, `Seguimientos`, `ROI` |
| Citas recuperadas | citas agendadas después de un seguimiento (parte 3) o un mensaje de retoque (parte 6), al precio "desde" del servicio | `Citas`, `Seguimientos`, `Servicios` |
| ROI | (horas + no-shows evitados + recuperadas) ÷ retainer mensual | todo lo anterior |

Todos los supuestos viven en una hoja `ROI` que la dueña puede editar ($22/h de recepción, minutos por tarea, 20 % de no-show base, $175 por consulta, retainer). Los agentes nunca la leen.

### La oficina de IA

Una oficina de plastilina donde cada persona es uno de los agentes del sistema. Funciona en español o inglés, en computador o celular.

| Agente | Puesto | Workflows | Parte |
|---|---|---|---|
| Valentina | Recepción | Lead Capture | 1 |
| Sofía | Atención | WhatsApp Inbound, Booking | 2 |
| Mateo | Seguimiento | Nurture Sequences | 3 |
| Lucía | Agenda | Appointment Reminders | 4 |
| Elena | Post-servicio | Post-Service, Rating | 5 |
| Daniel | Fidelización | Retention | 6 |

- **Solo los hitos mueven la oficina.** Un lead nuevo entra por la puerta, una cita vuela del escritorio de Sofía al de Lucía y suena una campana en el escritorio de la dueña cuando un caso la necesita. Entre un hito y otro, los agentes hacen pausas cortas.
- **Sigue el reloj del spa.** La luz cambia con la hora del día. Después del cierre se encienden las lámparas y arriba dice "Cerrado: la IA sigue atendiendo".
- **La plata va primero.** El valor estimado y cuánto rinde el sistema van encima de la oficina, junto a leads, citas, horas ahorradas, reseñas, clientas que vuelven y casos escalados. Al hacer clic en un agente se ve qué hace y qué hizo hoy.

![Una historia: Camila agenda a las 10:18 p. m.](screenshots/client-story.jpg)

**Sigue a una clienta.** Tres historias de ejemplo recorren todo el camino con el chat de WhatsApp al lado de la oficina. Las clientas son ficticias; los mensajes siguen las plantillas y los tiempos reales del sistema.

| Historia | Qué muestra |
|---|---|
| [Camila](https://lumiere-office.pages.dev/?story=camila&lang=es) | Escribe a las 10 de la noche, agenda en minutos y vuelve tres meses después |
| [Olivia](https://lumiere-office.pages.dev/?story=olivia&lang=es) | Deja de contestar, responde al segundo seguimiento y cambia la cita |
| [Renata](https://lumiere-office.pages.dev/?story=renata&lang=es) | Sale molesta y la dueña toma el caso esa misma tarde |

El modo en vivo nunca muestra chats, solo eventos con nombres de pila.

<p>
  <img src="screenshots/office-night.jpg" alt="La oficina después del cierre, con las lámparas encendidas" width="68%">
  <img src="screenshots/client-story-phone.jpg" alt="La historia de Renata en un celular" width="26%">
</p>

## Resultado de negocio

Mes de demostración (octubre, datos generados en las mismas hojas): los números que recibe la dueña.

| | Septiembre | Octubre |
|---|---|---|
| Leads nuevos (respuesta promedio ~5 s, la mitad fuera de horario) | 95 | 122 |
| Citas agendadas por la asistente, sin recepcionista | 48 | 74 |
| Citas recuperadas (seguimiento + clientas que volvieron) | 16 | 29 |
| No-shows evitados | 8 | 15 |
| Horas de recepción ahorradas | 38 | 57 |
| **Valor estimado** | **$5,689** | **$10,761** |
| **ROI vs. un retainer de $1,800** | **3,2x** | **6,0x** |

Probado en vivo de punta a punta con Twilio WhatsApp en el sistema real: una clienta que vuelve agendó un HydraFacial en el chat (*cita* + *clienta que vuelve*), recibió el recordatorio y respondió "sí" (*recordatorio confirmado*, evento verde en Calendar), calificó 5 (*reseña pedida*) y pidió hablar con una persona (*escalamiento*: campana, alerta al equipo y la dueña, la asistente en silencio). Cada hito apareció en la oficina pública en segundos. El WhatsApp semanal y el correo mensual llegaron; la alerta de error mandó un WhatsApp y frenó el segundo.

<img src="screenshots/monthly-roi-report.png" alt="Informe mensual de ROI que recibe la dueña por correo" width="420">

Costo de operación: la nota mensual es una llamada a Sonnet (< $0,01); todo lo demás son plantillas fijas y lecturas del Sheet.

## Valor para el negocio

> "Cada lunes te llega un WhatsApp con la semana pasada en números: leads atendidos, citas agendadas sin tu recepcionista, inasistencias evitadas en dólares. El día 1, un correo con el valor del mes contra lo que te cuesta el sistema: este octubre fue 6 veces. Y el sistema solo te escribe cuando tienes que actuar: una queja, una pregunta médica o si algo falla. ¿Quieres verlo funcionando? Esta es tu oficina ahora mismo."

- **Para quién es:** dueñas de med spas, clínicas estéticas y dentales que tienen (o quieren) las automatizaciones de las partes 1–6.
- Los reportes convierten la automatización en números que la dueña puede revisar cada mes: qué agendó, qué ahorró y cuánto devolvió.
- **Se puede ampliar con:** un asistente de la dueña por WhatsApp ("¿cuántas citas tengo mañana?", "¿cómo vamos vs. el mes pasado?") sobre el mismo Sheet y Calendar.

## Stack técnico

n8n (self-hosted, Docker) · Claude API (Sonnet: nota mensual; la asistente de la parte 2) · Twilio WhatsApp (sandbox) · Gmail · Google Sheets API · Google Calendar · Cloudflare Pages (oficina) · Cloudflare Tunnel · HTML/CSS/JS + Canvas sin frameworks

| Archivo | Rol |
|---|---|
| `p36a-office-event.json` | Pieza compartida: un hito → hoja `Eventos` (8 tipos conocidos, nunca rompe al que la llama) |
| `p36b-weekly-summary.json` | WhatsApp del lunes 8 a. m. a la dueña (`DEMO_MODE` = Sheet demo + semana fija) |
| `p36c-monthly-roi.json` | Correo de ROI del día 1 con la marca; nota de Sonnet validada contra los datos |
| `p36d-metrics.json` | Pieza compartida: todos los números de los reportes para un rango + el anterior |
| `p36e-office-feed.json` | Webhook GET de solo lectura para la oficina en modo en vivo |
| `../01-lead-capture/p30-error-alert.json` | Monitor de errores: correo a quien mantiene el sistema + WhatsApp sin tecnicismos a la dueña (con límite) + evento |
| `../01-lead-capture/p30-lead-capture.json` | Captura de leads, ahora con su nodo de evento |
| `office/` | La página de la oficina de IA (simulación, historias y en vivo). Son archivos estáticos: se abre con cualquier servidor local |

Actualizados en sus propias carpetas: `p31b` (eventos de escalamiento y clienta que vuelve, copia a la dueña), `p31g` (eventos de cita y confirmación), `p32a` · `p33a` · `p34a` · `p35a` (eventos de toques), `p32c` (modo interno para reportes a la dueña: sin link de baja), `p34b` (evento de reseña o escalamiento, alerta a la dueña + equipo). Todos los IDs y credenciales en los JSON son placeholders (`YOUR_...`).

## Aprendizajes técnicos clave

- **Un sub-workflow devuelve la salida de su ÚLTIMO nodo.** Una rama paralela de "emitir evento" en un sub-workflow de agendamiento podía cambiar lo que recibe quien lo llama. Solución: poner el nodo Execute Workflow de "dispara y sigue" *en línea*; con "esperar al sub-workflow" apagado deja pasar sus items de entrada.
- **El texto de IA en un reporte de números se verifica, no se confía.** Claude solo recibe números ya formateados y cada número de su párrafo debe existir en esos datos (normalizando $, comas, %, x); un "$12,500" inventado cae a una nota fija.
- **Alertar sin inundar.** El monitor de errores usa la hoja `Eventos` como memoria: máximo un WhatsApp a la dueña por workflow cada 30 minutos, sin contar el evento de su propia ejecución (que se escribe en paralelo).
- **Los meses se comparan como meses.** "Los mismos días hacia atrás" compara 1-31 de octubre con 31 ago-30 sep; un mes completo se compara con el mes calendario anterior y cuesta un retainer entero.
- **Los datos demo necesitan un buen generador aleatorio.** Un LCG simple daba sorteos correlacionados: una probabilidad de inasistencia del 8 % salió 1 vez en 148 visitas. Mulberry32 lo arregló; siempre revisar los totales generados contra las tasas esperadas.
- **Relojes simulados vs. cuadros perdidos.** Si el reloj usa el delta limitado de la animación, una pestaña en segundo plano frena todo el mes; el tiempo real mueve el reloj y el delta limitado mueve los sprites.
- **Aspecto 3D sin 3D en el navegador.** La oficina se modeló en three.js, pero la escena completa corría a 3-6 cuadros por segundo en un PC modesto. El modelo pasó a ser un estudio de fotos: exporta la oficina vacía a cinco horas del día y las hojas de cuadros de cada personaje, y la página solo dibuja imágenes. La versión 2D corre a unos 60 cuadros por segundo en el mismo equipo. Unos mapas de altura deciden quién queda detrás de un escritorio.
- **Las respuestas tardías se descartan.** Si cambiabas de en vivo a simulación con una consulta pendiente, la respuesta tardía pisaba los números de la demo. Ahora cada cambio de modo tiene un número y las respuestas de uno anterior se ignoran.
- **El Error Workflow no corre en ejecuciones por CLI** (`n8n execute`): para probarlo hace falta un webhook temporal activo que falle a propósito.
