// All page copy, EN and ES. `value` in treatments is what n8n receives: never translate it.
export type Lang = "en" | "es";

export const TREATMENT_VALUES = [
  { value: "Botox / Dysport", src: "/media/s-botox-1000.webp" },
  { value: "Rellenos dérmicos", src: "/media/s-rellenos-1000.webp" },
  { value: "Microneedling con PRP", src: "/media/s-microneedling-1000.webp" },
  { value: "Láser facial", src: "/media/s-laser-1000.webp" },
  { value: "HydraFacial", src: "/media/s-hydrafacial-1000.webp" },
  { value: "Depilación láser", src: "/media/s-depilacion-1000.webp" },
  { value: "Membresías / paquetes mensuales", src: "/media/s-membresias-1000.webp" },
];

const en = {
  metaTitle: "Lumière Aesthetics | Med spa in Scottsdale, AZ",
  nav: { treatments: "Treatments", visit: "Your first visit", questions: "Questions", book: "Book a consultation", switchTo: "Español", switchLabel: "Ver la página en español" },
  hero: {
    left: "Desert light,",
    right: "kinder skin.",
    cue: "Scroll to step inside",
    videoLabel: "A woman with her eyes closed in warm window light",
    name: "Lumière Aesthetics",
    lead: "A small med spa in Old Town Scottsdale. One injector, one esthetician, and appointments long enough to ask every question.",
    cta: "Book a free consultation",
    wa: "Message us on WhatsApp",
    eyebrow: "Med spa · Old Town Scottsdale",
    trust: [
      { k: "500+", v: "women in Scottsdale trust us" },
      { k: "30 min", v: "free consultation" },
      { k: "In writing", v: "quote before anything is booked" },
    ],
    badge: "We answer in minutes, day or night",
  },
  intro: {
    quote: "We would rather talk you out of a treatment than sell you one you don’t need.",
    imgAlt: "The treatment lounge, with tall windows onto a garden",
    p1: "Every plan starts with a free consultation and ends with a written quote. No packages pushed at the front desk, no surprise add-ons.",
    p2: "More than 500 women in Scottsdale have trusted us with their skin. Most of them found us through a friend.",
  },
  treatments: {
    eyebrow: "The menu",
    title: "Seven treatments, done carefully",
    hint: "Every treatment, what it does and how long it takes. Tap one to ask about it.",
    ask: (t: string) => `Ask about ${t}`,
    items: [
      { title: "Botox & Dysport", meta: "20 min", body: "Softens the lines you make when you frown or squint. Results settle in over two weeks and last three to four months." },
      { title: "Dermal fillers", meta: "45 min", body: "Restores volume in lips and cheeks with hyaluronic acid. We go slowly and stop before anyone could tell." },
      { title: "Microneedling + PRP", meta: "60 min", body: "Uses your own platelets to rebuild collagen. Good for texture, acne scars and the first fine lines." },
      { title: "Laser facial", meta: "45 min", body: "Fades sun spots and redness. Arizona sun leaves its mark, and this is how we lift it." },
      { title: "HydraFacial", meta: "50 min", body: "Cleanses, exfoliates and hydrates in one pass. No downtime, so it fits on a lunch break." },
      { title: "Laser hair removal", meta: "15–60 min", body: "Six to eight sessions for smooth skin that stays that way. Safe on most skin tones." },
      { title: "Memberships", meta: "Monthly", body: "One treatment a month at a member price, plus up to 20% off everything else." },
    ],
  },
  visit: {
    eyebrow: "How it works",
    title: "Your first visit, from first message to follow-up",
    steps: [
      { t: "Send us a message", d: "Write on WhatsApp or fill in the form. You get an answer in minutes, day or night, and a time that suits you." },
      { t: "Talk for 30 minutes", d: "A free consultation with a licensed specialist. We look at your skin and listen to what you want to change." },
      { t: "Take the plan home", d: "You leave with a written plan and itemized prices. Nothing gets booked unless you ask for it." },
      { t: "Hear from us after", d: "We check in two days after any treatment and remind you before the next one, so nothing slips." },
    ],
  },
  reviews: {
    title: "What clients tell their friends",
    items: [
      { q: "They told me what I didn’t need. That’s why I came back.", n: "Danielle R.", m: "Botox, client since 2024" },
      { q: "I booked at eleven at night by text and had a time by morning.", n: "Marisol G.", m: "HydraFacial" },
      { q: "The spots from twenty Arizona summers are finally gone.", n: "Karen T.", m: "Laser facial, North Scottsdale" },
    ],
  },
  book: {
    title: "Book a free consultation",
    lead: "Thirty minutes, no cost, no commitment. Send this and we’ll message you on WhatsApp to pick a time, even if it’s late.",
    call: "Prefer to call?",
  },
  form: {
    name: "Full name",
    phone: "Mobile number (WhatsApp)",
    email: "Email",
    service: "What are you interested in?",
    choose: "Choose a treatment",
    unsure: "Not sure yet",
    first: "Have you been to Lumière before?",
    firstYes: "No, this is my first visit",
    firstNo: "Yes, I’ve been before",
    comment: "Anything we should know? (optional)",
    consent:
      "I agree to receive WhatsApp messages from Lumière Aesthetics about my consultation and appointments. Message frequency varies. Data rates may apply. Reply STOP to opt out.",
    privacy: "Privacy policy",
    submit: "Request my consultation",
    sending: "Sending…",
    error: "The request didn’t go through. Try again, or write to us on",
  },
  faq: {
    title: "Questions people ask first",
    items: [
      { q: "How much do treatments cost?", a: "It depends on your plan. As a reference, Botox starts at $13 a unit and a HydraFacial at $199. You get an itemized quote at your free consultation, and members save up to 20%." },
      { q: "It’s my first time. What should I expect?", a: "A 30-minute conversation with a licensed specialist. We listen, assess your skin and recommend a plan. You don’t have to book anything that day." },
      { q: "Does it hurt? Is there downtime?", a: "Most treatments feel like a quick pinch or warmth, and we use numbing cream when it helps. HydraFacial and Botox have no downtime; fillers and microneedling can leave mild redness for one to three days." },
      { q: "Where are you?", a: "Old Town Scottsdale, 7150 E Via Soleri Dr, Suite 204. Free covered parking in the building." },
    ],
  },
  thanks: {
    title: (n: string) => (n ? `Thank you, ${n}.` : "Thank you."),
    lead: "Your request is in. Sofía, our assistant, will message you on WhatsApp in the next few minutes to find a time for your free consultation.",
    nextTitle: "What happens now",
    next: [
      "Keep an eye on WhatsApp. The message comes from Lumière Aesthetics.",
      "Reply with the days and times that suit you, and Sofía books it.",
      "You get a reminder before your visit, so there is nothing to remember.",
    ],
    wa: "Write to us now on WhatsApp",
    back: "Back to the home page",
    imgAlt: "A client relaxing during a facial treatment",
  },
  footer: {
    tag: "Medical aesthetics in Old Town Scottsdale.",
    imgAlt: "Saguaros and the hills above Scottsdale at sunset",
    week: "Monday to Friday, 9 am to 7 pm",
    sat: "Saturday, 9 am to 3 pm",
    always: "Messages answered every day, any hour.",
    fiction: "Lumière Aesthetics is a fictional business built as a portfolio case.",
  },
};

export type Copy = typeof en;

const es: Copy = {
  metaTitle: "Lumière Aesthetics | Med spa en Scottsdale, AZ",
  nav: { treatments: "Tratamientos", visit: "Tu primera visita", questions: "Preguntas", book: "Agenda tu consulta", switchTo: "English", switchLabel: "View this page in English" },
  hero: {
    left: "Luz del desierto,",
    right: "piel más tranquila.",
    cue: "Desliza para entrar",
    videoLabel: "Una mujer con los ojos cerrados bajo la luz cálida de una ventana",
    name: "Lumière Aesthetics",
    lead: "Un med spa pequeño en Old Town Scottsdale. Una inyectora, una esteticista y citas con tiempo para que preguntes todo lo que quieras.",
    cta: "Agenda tu consulta gratis",
    wa: "Escríbenos por WhatsApp",
    eyebrow: "Med spa · Old Town Scottsdale",
    trust: [
      { k: "500+", v: "mujeres en Scottsdale confían en nosotras" },
      { k: "30 min", v: "de consulta gratis" },
      { k: "Por escrito", v: "cotización antes de agendar nada" },
    ],
    badge: "Respondemos en minutos, de día o de noche",
  },
  intro: {
    quote: "Preferimos decirte que no necesitas un tratamiento antes que venderte uno.",
    imgAlt: "La sala de tratamientos, con ventanales hacia un jardín",
    p1: "Cada plan empieza con una consulta gratis y termina con una cotización por escrito. Nada de paquetes forzados en la recepción ni cobros sorpresa.",
    p2: "Más de 500 mujeres en Scottsdale nos han confiado su piel. La mayoría llegó por recomendación de una amiga.",
  },
  treatments: {
    eyebrow: "La carta",
    title: "Siete tratamientos, hechos con calma",
    hint: "Todos los tratamientos, qué hacen y cuánto duran. Toca uno para preguntar por él.",
    ask: (t: string) => `Preguntar por ${t}`,
    items: [
      { title: "Botox y Dysport", meta: "20 min", body: "Suaviza las líneas que se marcan al fruncir el ceño o entrecerrar los ojos. El resultado se asienta en dos semanas y dura de tres a cuatro meses." },
      { title: "Rellenos dérmicos", meta: "45 min", body: "Devuelve volumen a labios y pómulos con ácido hialurónico. Vamos despacio y paramos antes de que alguien lo note." },
      { title: "Microneedling con PRP", meta: "60 min", body: "Usa tus propias plaquetas para regenerar colágeno. Ideal para la textura, las cicatrices de acné y las primeras líneas finas." },
      { title: "Láser facial", meta: "45 min", body: "Aclara manchas de sol y rojeces. El sol de Arizona deja huella, y así la borramos." },
      { title: "HydraFacial", meta: "50 min", body: "Limpia, exfolia e hidrata en una sola sesión. No necesita recuperación, así que cabe en tu hora de almuerzo." },
      { title: "Depilación láser", meta: "15–60 min", body: "De seis a ocho sesiones para una piel suave que se queda así. Segura para la mayoría de tonos de piel." },
      { title: "Membresías", meta: "Mensual", body: "Un tratamiento al mes a precio de miembro, más hasta un 20% de descuento en todo lo demás." },
    ],
  },
  visit: {
    eyebrow: "Cómo funciona",
    title: "Tu primera visita, del primer mensaje al seguimiento",
    steps: [
      { t: "Escríbenos", d: "Por WhatsApp o con el formulario. Te respondemos en minutos, de día o de noche, con un horario que te sirva." },
      { t: "Conversamos 30 minutos", d: "Una consulta gratis con una especialista certificada. Revisamos tu piel y escuchamos lo que quieres cambiar." },
      { t: "Te llevas el plan", d: "Sales con un plan por escrito y los precios detallados. No se agenda nada a menos que tú lo pidas." },
      { t: "Te acompañamos después", d: "Te escribimos dos días después de cada tratamiento y te recordamos la siguiente cita, para que nada se te pase." },
    ],
  },
  reviews: {
    title: "Lo que nuestras clientas les cuentan a sus amigas",
    items: [
      { q: "Me dijeron lo que no necesitaba. Por eso volví.", n: "Danielle R.", m: "Botox, clienta desde 2024" },
      { q: "Escribí a las once de la noche y en la mañana ya tenía mi cita.", n: "Marisol G.", m: "HydraFacial" },
      { q: "Por fin se fueron las manchas de veinte veranos en Arizona.", n: "Karen T.", m: "Láser facial, North Scottsdale" },
    ],
  },
  book: {
    title: "Agenda tu consulta gratis",
    lead: "Treinta minutos, sin costo y sin compromiso. Envía esto y te escribimos por WhatsApp para elegir la hora, aunque sea tarde.",
    call: "¿Prefieres llamar?",
  },
  form: {
    name: "Nombre completo",
    phone: "Número de celular (WhatsApp)",
    email: "Correo electrónico",
    service: "¿Qué te interesa?",
    choose: "Elige un tratamiento",
    unsure: "Aún no sé",
    first: "¿Ya has venido a Lumière?",
    firstYes: "No, es mi primera visita",
    firstNo: "Sí, ya he venido",
    comment: "¿Algo que debamos saber? (opcional)",
    consent:
      "Acepto recibir mensajes de WhatsApp de Lumière Aesthetics sobre mi consulta y mis citas. La frecuencia de los mensajes varía. Pueden aplicar tarifas de datos. Responde STOP para dejar de recibirlos.",
    privacy: "Política de privacidad",
    submit: "Pedir mi consulta",
    sending: "Enviando…",
    error: "No se pudo enviar. Inténtalo de nuevo o escríbenos por",
  },
  faq: {
    title: "Lo primero que nos preguntan",
    items: [
      { q: "¿Cuánto cuestan los tratamientos?", a: "Depende de tu plan. Como referencia, el Botox empieza en $13 USD por unidad y el HydraFacial en $199 USD. En la consulta gratis recibes una cotización detallada, y con membresía ahorras hasta un 20%." },
      { q: "Es mi primera vez. ¿Qué puedo esperar?", a: "Una conversación de 30 minutos con una especialista certificada. Te escuchamos, evaluamos tu piel y te recomendamos un plan. No tienes que agendar nada ese día." },
      { q: "¿Duele? ¿Hay tiempo de recuperación?", a: "La mayoría se siente como un pellizco rápido o algo de calor, y usamos crema anestésica cuando ayuda. El HydraFacial y el Botox no requieren recuperación; los rellenos y el microneedling pueden dejar un leve enrojecimiento de uno a tres días." },
      { q: "¿Dónde están?", a: "En Old Town Scottsdale, 7150 E Via Soleri Dr, Suite 204. Estacionamiento cubierto gratis en el edificio." },
    ],
  },
  thanks: {
    title: (n: string) => (n ? `Gracias, ${n}.` : "Gracias."),
    lead: "Recibimos tu solicitud. Sofía, nuestra asistente, te escribirá por WhatsApp en unos minutos para buscar un horario para tu consulta gratis.",
    nextTitle: "Lo que sigue",
    next: [
      "Pendiente de tu WhatsApp. El mensaje llega de Lumière Aesthetics.",
      "Respóndele con los días y horas que te sirven, y Sofía agenda la cita.",
      "Te llega un recordatorio antes de tu visita, para que no tengas que acordarte de nada.",
    ],
    wa: "Escríbenos ya por WhatsApp",
    back: "Volver al inicio",
    imgAlt: "Una clienta relajada durante un tratamiento facial",
  },
  footer: {
    tag: "Medicina estética en Old Town Scottsdale.",
    imgAlt: "Saguaros y las colinas de Scottsdale al atardecer",
    week: "Lunes a viernes, 9 am a 7 pm",
    sat: "Sábado, 9 am a 3 pm",
    always: "Respondemos mensajes todos los días, a cualquier hora.",
    fiction: "Lumière Aesthetics es un negocio ficticio creado como caso de portafolio.",
  },
};

export const COPY: Record<Lang, Copy> = { en, es };

const KEY = "lumiere-lang"; // same key as the privacy page, so the choice carries over

export function initialLang(): Lang {
  try {
    const q = new URLSearchParams(location.search).get("lang");
    if (q === "es" || q === "en") return q;
    const saved = localStorage.getItem(KEY);
    if (saved === "es" || saved === "en") return saved;
  } catch {
    /* storage blocked: fall through to the browser language */
  }
  return (navigator.language || "en").toLowerCase().startsWith("es") ? "es" : "en";
}

export function saveLang(l: Lang) {
  try {
    localStorage.setItem(KEY, l);
  } catch {
    /* storage blocked: the choice just won't be remembered */
  }
}
