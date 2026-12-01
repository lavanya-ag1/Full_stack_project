const nodemailer = require("nodemailer");

const createTransporter = () => {
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user,
      pass,
    },
  });
};

/**
 * Sends a payout completion email to the user when an admin marks their redeem request as Completed.
 */
const sendPayoutCompletedEmail = async ({ to, name, amount, upiId, requestedAt }) => {
  const transporter = createTransporter();

  if (!transporter) {
    console.warn("Email skipped: EMAIL_USER or EMAIL_PASS is not configured in .env");
    return false;
  }

  const fromAddress = `Linktree Payouts <${process.env.EMAIL_USER}>`;
  const formattedAmount = `$${Number(amount).toFixed(2)}`;
  const formattedDate = requestedAt
    ? new Date(requestedAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "N/A";

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 24px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff;">
      <h2 style="color: #233c3a; margin-top: 0;">Payout Completed!</h2>
      <p style="color: #374151; font-size: 15px; line-height: 1.6;">
        Hi <strong>${name || "User"}</strong>,
      </p>
      <p style="color: #374151; font-size: 15px; line-height: 1.6;">
        Your withdrawal request has been processed and marked as <strong>Completed</strong> by our admin team.
      </p>
      <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 16px; margin: 20px 0;">
        <p style="margin: 6px 0; color: #111827; font-size: 14px;"><strong>Amount:</strong> ${formattedAmount}</p>
        <p style="margin: 6px 0; color: #111827; font-size: 14px;"><strong>UPI ID:</strong> ${upiId}</p>
        <p style="margin: 6px 0; color: #111827; font-size: 14px;"><strong>Requested On:</strong> ${formattedDate}</p>
        <p style="margin: 6px 0; color: #137333; font-size: 14px;"><strong>Status:</strong> Completed</p>
      </div>
      <p style="color: #6b7280; font-size: 13px; margin-bottom: 0;">
        Thank you for using Linktree!
      </p>
    </div>
  `;

  await transporter.sendMail({
    from: fromAddress,
    to,
    subject: `Payment Completed: ${formattedAmount} sent to ${upiId}`,
    text: `Hi ${name || "User"}, your payout request of ${formattedAmount} to UPI ID ${upiId} (requested on ${formattedDate}) has been marked as Completed.`,
    html,
  });

  return true;
};

module.exports = {
  sendPayoutCompletedEmail,
};
