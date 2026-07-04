const nodemailer = require("nodemailer");

// Uses Gmail SMTP with an App Password (free, no third-party paid service).
// Requires GMAIL_USER and GMAIL_APP_PASSWORD in .env
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_APP_PASSWORD,
  },
});

const sendOtpEmail = async (toEmail, otp) => {
  const mailOptions = {
    from: `"ગ્રામ સહાય" <${process.env.GMAIL_USER}>`,
    to: toEmail,
    subject: "તમારો ગ્રામ સહાય OTP કોડ / Your Gram Sahay OTP",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #d1fae5; border-radius: 16px;">
        <h2 style="color: #065f46;">ગ્રામ સહાય</h2>
        <p style="color: #333; font-size: 15px;">તમારો વન-ટાઇમ પાસવર્ડ (OTP) નીચે મુજબ છે:</p>
        <div style="font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #065f46; background: #ecfdf5; padding: 16px; border-radius: 12px; text-align: center; margin: 16px 0;">
          ${otp}
        </div>
        <p style="color: #666; font-size: 13px;">આ OTP 5 મિનિટ માટે માન્ય છે. કૃપા કરીને તેને કોઈની સાથે શેર કરશો નહીં.</p>
        <p style="color: #999; font-size: 12px; margin-top: 24px;">This OTP is valid for 5 minutes. Do not share it with anyone.</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOtpEmail };
