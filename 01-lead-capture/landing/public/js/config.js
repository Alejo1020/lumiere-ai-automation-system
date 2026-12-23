// Landing settings: the only file to edit. / Configuración de la landing: el único archivo que hay que tocar.
window.LUMIERE_CONFIG = {
  // Webhook of the Lead Capture workflow in n8n. "PENDING" simulates the submission and saves nothing.
  // Webhook del flujo Lead Capture en n8n. Con "PENDING" el envío se simula y no se guarda nada.
  WEBHOOK_URL: "PENDING",

  // 480-555-0142 is reserved for fiction: replace it with the real number. / Número de ficción: cámbialo por el real.
  PHONE_E164: "+14805550142",
  PHONE_DISPLAY: "(480) 555-0142",

  // Consent channel saved with each lead ("whatsapp" or "sms"). The checkbox text (form.consent in src/i18n.ts) must match.
  // Canal del consentimiento que se guarda con cada lead. El texto de la casilla (form.consent en src/i18n.ts) debe decir lo mismo.
  CONSENT_CANAL: "whatsapp",

  // Webhook timeout before showing an error (ms). / Espera máxima del webhook antes de mostrar un error (ms).
  REQUEST_TIMEOUT_MS: 12000,
};
