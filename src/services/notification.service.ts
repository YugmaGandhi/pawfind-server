import nodemailer from 'nodemailer';
import type { Transporter } from 'nodemailer';

// ─── Transporter singleton ────────────────────────────────────────────────────

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
    if (transporter) return transporter;

    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;

    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        throw new Error(
            'Email service is not configured. Set SMTP_HOST, SMTP_USER, and SMTP_PASS in your .env file.'
        );
    }

    transporter = nodemailer.createTransport({
        host: SMTP_HOST,
        port: parseInt(SMTP_PORT || '587', 10),
        secure: parseInt(SMTP_PORT || '587', 10) === 465, // true for port 465 (SSL), false for 587 (STARTTLS)
        auth: {
            user: SMTP_USER,
            pass: SMTP_PASS,
        },
    });

    return transporter;
}

// ─── Email Templates ──────────────────────────────────────────────────────────

function buildApprovedHtml(applicantName: string, petName: string): string {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #22c55e;">🎉 Adoption Application Approved!</h2>
      <p>Dear <strong>${applicantName}</strong>,</p>
      <p>
        We are thrilled to let you know that your adoption application for
        <strong>${petName}</strong> has been <strong style="color:#22c55e;">APPROVED</strong>!
      </p>
      <p>Our team will reach out shortly with the next steps to complete the adoption process.</p>
      <p>Thank you for giving a pet a loving home! 🐾</p>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
      <p style="color:#6b7280;font-size:13px;">Pet Adoption Management System</p>
    </div>
  `;
}

function buildRejectedHtml(applicantName: string, petName: string): string {
    return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
      <h2 style="color: #ef4444;">Application Update</h2>
      <p>Dear <strong>${applicantName}</strong>,</p>
      <p>
        We regret to inform you that your adoption application for
        <strong>${petName}</strong> has been <strong style="color:#ef4444;">REJECTED</strong>.
      </p>
      <p>
        There may be other wonderful pets waiting for a home — feel free to browse available
        pets and submit a new application.
      </p>
      <p>Thank you for your interest in adoption. 🐾</p>
      <hr style="border:none;border-top:1px solid #eee;margin:24px 0;" />
      <p style="color:#6b7280;font-size:13px;">Pet Adoption Management System</p>
    </div>
  `;
}

// ─── Public Service Function ──────────────────────────────────────────────────

export interface NotificationPayload {
    to: string;
    applicantName: string;
    petName: string;
    status: 'APPROVED' | 'REJECTED';
    applicationId: string;
}

export const sendApplicationStatusNotification = async (
    payload: NotificationPayload
): Promise<void> => {
    const { to, applicantName, petName, status, applicationId } = payload;

    const isApproved = status === 'APPROVED';
    const subject = isApproved
        ? `🎉 Your adoption application for ${petName} has been Approved!`
        : `Update on your adoption application for ${petName}`;

    const html = isApproved
        ? buildApprovedHtml(applicantName, petName)
        : buildRejectedHtml(applicantName, petName);

    try {
        const transport = getTransporter();
        const fromName = process.env.SMTP_FROM_NAME || 'Pet Adoption System';
        const fromEmail = process.env.SMTP_USER!;

        const info = await transport.sendMail({
            from: `"${fromName}" <${fromEmail}>`,
            to,
            subject,
            html,
        });

        console.log(`[EMAIL] Notification sent to ${to} | Status: ${status} | MessageId: ${info.messageId}`);
    } catch (error) {
        // Log the failure but do NOT crash the request — email is non-critical
        console.error(`[EMAIL] Failed to send notification to ${to} for application ${applicationId}:`, error);
    }
};
