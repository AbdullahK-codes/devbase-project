const { Resend } = require("resend");

const RESEND_API_KEY = process.env.RESEND_API_KEY;

let resend = null;
let enabled = false;

if (RESEND_API_KEY) {
  resend = new Resend(RESEND_API_KEY);
  enabled = true;
}

const FROM = process.env.RESEND_FROM || "onboarding@resend.dev";
const APP_NAME = "DevBase";

async function sendVerificationEmail({ email, url }) {
  console.log(`\n--- EMAIL ---\nTo: ${email}\nType: verification\nLink: ${url}\n`);

  if (!enabled) return;

  try {
    const result = await resend.emails.send({
      from: FROM,
      to: email,
      subject: `Verify your email for ${APP_NAME}`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
          <h2>Verify your email</h2>
          <p>Click the link below to verify your email address:</p>
          <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #111; color: #fff; text-decoration: none; border-radius: 8px; margin: 16px 0;">
            Verify Email
          </a>
          <p style="color: #666; font-size: 14px;">Or paste this into your browser:</p>
          <p style="color: #666; font-size: 12px; word-break: break-all;">${url}</p>
        </div>
      `,
    });
    console.log(`[email] Resend sent to ${email} — ${result?.id || "ok"}`);
  } catch (err) {
    console.error(`[email] Resend failed for ${email}: ${err.message}`);
  }
}

async function sendPasswordResetEmail({ email, url }) {
  console.log(`\n--- EMAIL ---\nTo: ${email}\nType: password-reset\nLink: ${url}\n`);

  if (!enabled) return;

  try {
    const result = await resend.emails.send({
      from: FROM,
      to: email,
      subject: `Reset your ${APP_NAME} password`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
          <h2>Reset your password</h2>
          <p>Click the link below to reset your password:</p>
          <a href="${url}" style="display: inline-block; padding: 12px 24px; background: #111; color: #fff; text-decoration: none; border-radius: 8px; margin: 16px 0;">
            Reset Password
          </a>
          <p style="color: #666; font-size: 14px;">This link expires in 1 hour.</p>
          <p style="color: #666; font-size: 14px;">If you didn't request this, ignore this email.</p>
        </div>
      `,
    });
    console.log(`[email] Resend sent to ${email} — ${result?.id || "ok"}`);
  } catch (err) {
    console.error(`[email] Resend failed for ${email}: ${err.message}`);
  }
}

async function sendInviteEmail({ email, inviteLink, invitedByName, organizationName }) {
  console.log(`\n--- EMAIL ---\nTo: ${email}\nType: invite\nFrom: ${invitedByName}\nOrg: ${organizationName}\nLink: ${inviteLink}\n`);

  if (!enabled) return;

  try {
    const result = await resend.emails.send({
      from: FROM,
      to: email,
      subject: `You've been invited to ${organizationName}`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
          <h2>You've been invited!</h2>
          <p><strong>${invitedByName}</strong> has invited you to join <strong>${organizationName}</strong> on ${APP_NAME}.</p>
          <a href="${inviteLink}" style="display: inline-block; padding: 12px 24px; background: #111; color: #fff; text-decoration: none; border-radius: 8px; margin: 16px 0;">
            Accept Invitation
          </a>
          <p style="color: #666; font-size: 14px;">Or paste this into your browser:</p>
          <p style="color: #666; font-size: 12px; word-break: break-all;">${inviteLink}</p>
        </div>
      `,
    });
    console.log(`[email] Resend sent to ${email} — ${result?.id || "ok"}`);
  } catch (err) {
    console.error(`[email] Resend failed for ${email}: ${err.message}`);
  }
}

module.exports = {
  sendVerificationEmail,
  sendPasswordResetEmail,
  sendInviteEmail,
  get emailEnabled() { return enabled; },
};
