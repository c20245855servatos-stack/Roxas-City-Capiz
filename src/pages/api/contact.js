import { Resend } from 'resend';
import { CONTACT_TO_EMAIL, RESEND_API_KEY, RESEND_FROM_EMAIL } from 'astro:env/server';

export const prerender = false;

const MAX_FORM_BYTES = 16_384;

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

  try {
    const { error } = await new Resend(apiKey).emails.send({
      from: sender,
      to: recipient,
      replyTo: email,
      subject: 'New tourism inquiry for Roxas City & Capiz',
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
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
