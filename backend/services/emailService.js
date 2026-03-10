const nodemailer = require('nodemailer');

let transporter;

try {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
} catch (error) {
  console.warn('Email service not configured:', error.message);
}

const sendEmail = async (to, subject, html) => {
  try {
    if (!transporter) {
      console.log(`[Email Simulation] To: ${to}, Subject: ${subject}`);
      return { simulated: true };
    }

    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || 'noreply@dms-platform.com',
      to,
      subject,
      html,
    });

    console.log('Email sent:', info.messageId);
    return info;
  } catch (error) {
    console.error('Email send error:', error.message);
    // Don't throw - email failures shouldn't break the app flow
    return { error: error.message };
  }
};

module.exports = { sendEmail };
