// backend/routes/tickets.js
const express = require('express');
const router = express.Router();
const nodemailer = require('nodemailer');
const puppeteer = require('puppeteer');

// SMTP transport (uses your .env)
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT || 587),
  secure: Number(process.env.SMTP_PORT) === 465, // true if 465
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// POST /api/tickets/email
// body: { booking_id, email, html, filename }
router.post('/email', async (req, res) => {
  const { booking_id, email, html, filename } = req.body || {};
  if (!email || !html) {
    return res.status(400).json({ message: 'email and html are required' });
  }

  try {
    // 1) Render HTML → PDF
    const browser = await puppeteer.launch({
      // These flags make headless Chrome run reliably on most servers
      executablePath: process.env.PUPPETEER_EXECUTABLE_PATH, 
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'],
    });
    const page = await browser.newPage();

    // Increase to match your largest ticket content (prevents clipped fonts)
    await page.setContent(html, { waitUntil: 'networkidle0' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: { top: '14mm', right: '12mm', bottom: '14mm', left: '12mm' },
    });

    await browser.close();

    // 2) Email PDF
    await transporter.sendMail({
      from: process.env.MAIL_FROM || 'BluBus Support <support@blubus.shop>',
      to: email,
      subject: `BluBus Ticket ${booking_id || ''}`.trim(),
      text: 'Please find your BluBus ticket attached.',
      attachments: [
        {
          filename: filename || `BluBus_Ticket_${booking_id || 'ticket'}.pdf`,
          content: pdfBuffer,
        },
      ],
    });

    return res.json({ message: 'Ticket emailed successfully' });
  } catch (err) {
    console.error('tickets/email error:', err);
    return res.status(500).json({ message: 'Unable to email ticket' });
  }
});

module.exports = router;
