// utils/mailer.js
const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,          // e.g. smtp.gmail.com or sandbox smtp
  port: Number(process.env.SMTP_PORT) || 587,
  secure: process.env.SMTP_SECURE === 'true', // true if port 465
  auth: process.env.SMTP_USER ? {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  } : undefined
});

async function sendResetEmail(toEmail, resetLink, expiresAtISO) {
  const html = `
    <p>Hello,</p>
    <p>We received a request to reset your password. Click the link below to choose a new password:</p>
    <p><a href="${resetLink}">Reset your password</a></p>
    <p>This link expires at <b>${new Date(expiresAtISO).toISOString().replace('T', ' ').replace('Z', ' UTC')}</b>.</p>
    <p>If you didn’t request this, you can ignore this email.</p>
  `;
  await transporter.sendMail({
    from: process.env.MAIL_FROM || '"BluBus Support" <info.blubus@gmail.com>',
    to: toEmail,
    subject: 'Reset your password',
    html
  });
}


async function sendOtpEmail(toEmail, otp, minutes) {
  const html = `
    <p>Hello,</p>
    <p>Your BluBus verification code is:</p>
    <p style="font-size:20px;"><b>${otp}</b></p>
    <p>This code expires in <b>${minutes} minutes</b>. Do not share it with anyone.</p>
  `;
  await transporter.sendMail({
    from: process.env.MAIL_FROM || '"BluBus Support" <info.blubus@gmail.com>',
    to: toEmail,
    subject: 'Your BluBus verification code',
    html
  });
}


module.exports = { sendResetEmail, sendOtpEmail };
