const { Resend } = require("resend");

// Uses Resend (HTTP-based email API) — bypasses Render's SMTP port block.
// Requires RESEND_API_KEY in .env
const resend = new Resend(process.env.RESEND_API_KEY);

const sendOtpEmail = async (toEmail, otp) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "GramSahay <onboarding@resend.dev>",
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
    });

    if (error) {
      console.error("Resend error:", error);
      throw error;
    }

    console.log("OTP email sent:", data);
    return data;
  } catch (err) {
    console.error("Failed to send OTP email:", err);
    throw err;
  }
};

module.exports = { sendOtpEmail };