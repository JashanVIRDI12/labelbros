import { send, type Result } from "./api";
import { sendMail, type Mail } from "./emailjs";

/*
 * The contact and quote forms. First to the site's own server (/api/messages): checked there,
 * rate limited, and kept in the admin's inbox. The server emails the shop itself once SMTP is set
 * up; until then (or when the server can't be reached) EmailJS carries the email from the browser,
 * so a message always reaches the shop one way, and only once.
 */
export async function sendEnquiry(body: Record<string, unknown>, mail: Mail): Promise<Result> {
  const saved = await send("/api/messages", body);
  if (saved.ok) {
    // ref null: the server took it for a bot and kept nothing, so nothing is emailed either
    if (saved.ref && !saved.emailed) await sendMail(mail);
    return saved;
  }
  // something to fix in the form, or too many sends: say so
  if (saved.fields || saved.reason === "busy") return saved;
  // the server is not set up or not answering: the email still goes
  return sendMail(mail);
}
