/**
 * SCHEELEN® Executive Briefing – Backend (Google Apps Script)
 * --------------------------------------------------------------
 * What this does when the landing-page form is submitted:
 *   1. Appends the email address + timestamp to the bound Google Sheet
 *      (this Sheet IS the "live Excel" Julia can look into every day).
 *   2. Sends the Executive Briefing PDF to the visitor.
 *   3. Notifies julia.winkler@scheelen-institut.de that someone requested it.
 *
 * SETUP: see SETUP.md. Fill in PDF_FILE_ID below, then Deploy > Web app.
 */

// ===== CONFIG – edit these three values =====
const PDF_FILE_ID   = "1H155_792CUQqOzrcwhNByrJBmfKqTt4C";   // Drive ID of executive-briefing.pdf
const NOTIFY_EMAIL  = "julia.winkler@scheelen-institut.de";  // internal notification recipient
const SENDER_NAME   = "Team von Scheelen";                   // shown as the sender name
// ============================================

function doPost(e) {
  try {
    // Accept a JSON body (sent as text/plain to avoid a CORS preflight)
    // and fall back to form-encoded parameters.
    let email = "", lang = "de", consent = false;
    if (e.postData && e.postData.contents) {
      try {
        const data = JSON.parse(e.postData.contents);
        email   = (data.email || "").trim();
        lang    = data.lang || "de";
        consent = data.consent === true || data.consent === "true";
      } catch (_) { /* not JSON, fall through to e.parameter */ }
    }
    if (!email && e.parameter) {
      email   = (e.parameter.email || "").trim();
      lang    = e.parameter.lang || "de";
      consent = e.parameter.consent === "true";
    }

    if (!isValidEmail(email)) {
      return json({ ok: false, error: "invalid_email" });
    }

    // The PDF is always sent, regardless of consent.
    sendBriefingEmail(email, lang);

    // Only store the address and notify the team if the visitor agreed.
    if (consent) {
      logToSheet(email, lang);
      sendInternalNotification(email);
    }

    return json({ ok: true });
  } catch (err) {
    return json({ ok: false, error: String(err) });
  }
}

// Simple GET so you can confirm the deployment URL is live in a browser.
function doGet() {
  return json({ ok: true, service: "executive-briefing", status: "running" });
}

function isValidEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function logToSheet(email, lang) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  // Add a header row the first time.
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Datum/Uhrzeit", "Mailadresse", "Sprache"]);
  }
  sheet.appendRow([new Date(), email, lang]);
}

function sendBriefingEmail(email, lang) {
  const pdf = DriveApp.getFileById(PDF_FILE_ID).getBlob()
                      .setName("Executive Briefing - SCHEELEN.pdf");

  const subject = "Executive Briefing";
  const bodyDe =
    "Vielen Dank für Ihr Interesse!\n\n" +
    "Anbei erhalten Sie wie gewünscht unser Executive Briefing!\n\n" +
    "Bei Rückfragen stehen wir gerne zur Verfügung.\n\n" +
    "Herzliche Grüße\n\nIhr\nTeam von Scheelen";

  const bodyEn =
    "Thank you for your interest!\n\n" +
    "Please find our Executive Briefing attached as requested.\n\n" +
    "If you have any questions, we are happy to help.\n\n" +
    "Kind regards\n\nYour\nScheelen Team";

  MailApp.sendEmail({
    to: email,
    subject: subject,
    body: lang === "en" ? bodyEn : bodyDe,
    name: SENDER_NAME,
    attachments: [pdf]
  });
}

function sendInternalNotification(email) {
  MailApp.sendEmail({
    to: NOTIFY_EMAIL,
    subject: "Neue Executive-Briefing-Anforderung",
    body: "Das Executive Briefing wurde soeben angefordert von:\n\n" +
          email + "\n\nZeitpunkt: " + new Date().toLocaleString("de-DE") +
          "\n\nDie Adresse wurde automatisch im Google Sheet erfasst."
  });
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
