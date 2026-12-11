import { Resend } from 'resend';
import { CONTACT_TO_EMAIL, RESEND_API_KEY, RESEND_FROM_EMAIL } from 'astro:env/server';

export const prerender = false;

const MAX_FORM_BYTES = 16_384;

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);

export const POST = async ({ request }) => {
  const expectsJson = request.headers.get('accept')?.includes('application/json') ?? false;
  const respond = (status, message, success = false) => {
    if (expectsJson) {
      return Response.json(
        { success, message },
        { status, headers: { 'Cache-Control': 'no-store' } },
      );
    }

    return Response.redirect(
      new URL(success ? '/thanks' : '/error', request.url),
      303,
    );
  };

  const contentLength = Number(request.headers.get('content-length'));
  if (Number.isFinite(contentLength) && contentLength > MAX_FORM_BYTES) {
    return respond(413, 'Your message is too large. Please shorten it and try again.');
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (
    !contentType.includes('application/x-www-form-urlencoded') &&
    !contentType.includes('multipart/form-data')
  ) {
    return respond(415, 'Please submit the contact form using the form on our website.');
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return respond(400, 'Please check the form and try again.');
  }

  const getText = (key) => {
    const value = formData.get(key);
    return typeof value === 'string' ? value.trim() : '';
  };

  if (getText('website')) {
    return respond(200, 'Thank you for contacting us.', true);
  }

  const name = getText('name').replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ');
  const email = getText('email');
  const message = getText('message').replace(/\u0000/g, '');

  if (
    !name ||
    name.length > 100 ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    !message ||
    message.length > 2000
  ) {
    return respond(400, 'Please enter a valid name, email address, and message.');
  }

  const apiKey = RESEND_API_KEY;
  const recipient = CONTACT_TO_EMAIL;
  const sender = RESEND_FROM_EMAIL || 'Roxas City & Capiz <onboarding@resend.dev>';
  if (!apiKey || !recipient) {
    console.error('Contact email is not configured. Set RESEND_API_KEY and CONTACT_TO_EMAIL.');
    return respond(503, 'The contact service is temporarily unavailable. Please try again later.');
  }

  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, '<br>');
  const text = [
    'ROXAS CITY & CAPIZ — VISITOR INQUIRY',
    '',
    `Name: ${name}`,
    `Email: ${email}`,
    '',
    'Message:',
    message,
    '',
    'Reply directly to this email to respond to the sender.',
  ].join('\n');
  const html = `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background:#f2eee7;font-family:Arial,Helvetica,sans-serif;color:#263b45;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f2eee7;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:#ffffff;border:1px solid #e5e0d8;border-radius:16px;overflow:hidden;">
            <tr>
              <td style="padding:28px 32px;background:#1a6b6b;color:#ffffff;">
                <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;color:#d9eeea;">Capiz visitor support</p>
                <p style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:26px;font-weight:bold;line-height:1.25;">Roxas City &amp; Capiz</p>
              </td>
            </tr>
            <tr>
              <td style="padding:32px;">
                <p style="margin:0 0 8px;font-size:11px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#b87333;">New website message</p>
                <h1 style="margin:0 0 12px;font-family:Georgia,'Times New Roman',serif;font-size:25px;line-height:1.3;color:#263b45;">A visitor would like to connect</h1>
                <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#5b6b73;">Here are the details from the tourism inquiry form.</p>
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f7f4ef;border:1px solid #e9e3da;border-radius:12px;">
                  <tr>
                    <td style="padding:18px 20px 10px;">
                      <p style="margin:0 0 5px;font-size:10px;font-weight:bold;letter-spacing:1.3px;text-transform:uppercase;color:#7a888b;">Name</p>
                      <p style="margin:0;font-size:15px;line-height:1.5;color:#263b45;">${safeName}</p>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding:10px 20px 18px;">
                      <p style="margin:0 0 5px;font-size:10px;font-weight:bold;letter-spacing:1.3px;text-transform:uppercase;color:#7a888b;">Email</p>
                      <p style="margin:0;font-size:15px;line-height:1.5;"><a href="mailto:${safeEmail}" style="color:#1a6b6b;text-decoration:underline;">${safeEmail}</a></p>
                    </td>
                  </tr>
                </table>
                <p style="margin:24px 0 8px;font-size:10px;font-weight:bold;letter-spacing:1.3px;text-transform:uppercase;color:#7a888b;">Message</p>
                <div style="padding:18px 20px;background:#ffffff;border:1px solid #e9e3da;border-radius:12px;font-size:15px;line-height:1.7;color:#263b45;overflow-wrap:anywhere;">${safeMessage}</div>
                <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#5b6b73;">Reply to this email to respond directly to ${safeName}.</p>
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;background:#f7f4ef;border-top:1px solid #e9e3da;">
                <p style="margin:0;font-size:11px;line-height:1.5;color:#7a888b;">Roxas City &amp; Capiz · Visitor Guide</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: sender,
      to: recipient,
      replyTo: email,
      subject: 'New tourism inquiry for Roxas City & Capiz',
      text,
      html,
    });

    if (error) {
      console.error('Resend could not deliver the contact message:', error.message);
      return respond(502, 'We could not deliver your message. Please try again later.');
    }
  } catch (error) {
    console.error('Contact email delivery request failed.', error);
    return respond(502, 'We could not deliver your message. Please try again later.');
  }

  return respond(200, 'Thank you for your message. We will get back to you as soon as possible.', true);
};
