const express = require('express');
const nodemailer = require('nodemailer');
const cors = require('cors');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 5000;

app.use(express.json());

// CORS configuration
const allowedOrigins = [
  'http://localhost:5173',          // Vite default local port
  'http://localhost:3000',          // Create React App default local port (add if needed)
  'https://tanishjain.in',
  'https://tanish-jain-portfolio.netlify.app'
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.log(`CORS blocked for origin: ${origin}`); // Debug log
      callback(new Error('Not allowed by CORS'), false);
    }
  },
  methods: ['POST', 'OPTIONS', 'GET'], // Added GET for debugging
  allowedHeaders: ['Content-Type'],
}));

// Custom logging function
const log = (message) => {
  console.log(`TJ: ${message}`);
};

// Common email styles
const commonStyle = `
  font-family: Arial, sans-serif;
  line-height: 1.6;
  color: #333;
  background-color: #f9f9f9;
  padding: 20px;
`;

const logo = `
  <div style="text-align:center; margin-bottom:25px;">
    <span style="
      display: inline-block;
      font-size: 48px;
      font-weight: 900;
      color: #4A90E2;
      font-family: 'Verdana', Geneva, sans-serif;
      letter-spacing: 5px;
      text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
    ">
      TJ
    </span>
  </div>
`;

// Nodemailer transporter
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Debug endpoint to test server and env vars
app.get('/api/debug', (req, res) => {
  res.json({
    message: 'Server is running',
    emailUser: process.env.EMAIL_USER ? 'Set' : 'Not set',
    receiverEmail: process.env.RECEIVER_EMAIL ? 'Set' : 'Not set',
    port: port,
  });
});

// Contact form email endpoint
app.post('/api/send-email', async (req, res) => {
  const { name, email, subject, message } = req.body;

  log(`Received contact form submission from ${email} with subject "${subject}"`);

  // Validate input
  if (!name || !email || !subject || !message) {
    log('Validation failed: Missing required fields');
    return res.status(400).json({ error: 'All fields are required' });
  }

  if (!/\S+@\S+\.\S+/.test(email)) {
    log('Validation failed: Invalid email format');
    return res.status(400).json({ error: 'Invalid email format' });
  }

  try {
    // Email to receiver (site owner)
    const receiverMailOptions = {
      from: `"${name}" <${process.env.EMAIL_USER}>`,
      to: process.env.RECEIVER_EMAIL || 'jaintanishh257@gmail.com',
      replyTo: email,
      subject: `${subject} from ${name}`,
      text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      html: `
        <div style="${commonStyle} border: 1px solid #ddd; border-radius: 8px; max-width: 600px; margin: auto;">
          ${logo}
          <h2 style="color:#4A90E2;">New Contact Form Submission</h2>
          <hr style="border:none; border-top:1px solid #ccc; margin: 10px 0;">
          <p><strong>Name:</strong> ${name}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong></p>
          <p style="background:#f0f0f0; padding:10px; border-radius:5px;">${message}</p>
          <footer style="margin-top:20px; font-size:12px; color:#777;">
            This email was sent from your portfolio contact form.
          </footer>
        </div>
      `,
    };

    // Email to sender (confirmation)
    const senderMailOptions = {
      from: `"Tanish Jain" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Thank You for Contacting Tanish Jain`,
      text: `Dear ${name},\n\nThank you for reaching out regarding "${subject}".\n\nYour message:\n${message}\n\nBest regards,\nTanish Jain`,
      html: `
        <div style="${commonStyle} border: 1px solid #ddd; border-radius: 8px; max-width: 600px; margin: auto;">
          ${logo}
          <h2 style="color:#4A90E2;">Thank You for Your Message</h2>
          <hr style="border:none; border-top:1px solid #ccc; margin: 10px 0;">
          <p>Dear <strong>${name}</strong>,</p>
          <p>Thank you for reaching out regarding "<strong>${subject}</strong>".</p>
          <p><strong>Your Message:</strong></p>
          <p style="background:#f0f0f0; padding:10px; border-radius:5px;">${message}</p>
          <p>I'll get back to you soon.</p>
          <footer style="margin-top:20px; font-size:12px; color:#777;">
            This is an automated confirmation from Tanish Jain's portfolio.
          </footer>
        </div>
      `,
    };

    // Send both emails
    await Promise.all([
      transporter.sendMail(receiverMailOptions),
      transporter.sendMail(senderMailOptions),
    ]);

    log(`Contact emails sent successfully to receiver (jaintanishh257@gmail.com) and sender (${email})`);
    res.status(200).json({ success: true });
  } catch (error) {
    log(`Error sending contact emails: ${error.message}`);
    res.status(500).json({ error: 'Failed to send emails. Please try again later.' });
  }
});

// Newsletter subscription endpoint
app.post('/api/subscribe', async (req, res) => {
  const { email } = req.body;

  log(`Received subscription request from ${email}`);

  // Validate input
  if (!email) {
    log('Validation failed: Email is required');
    return res.status(400).json({ error: 'Email is required' });
  }

  if (!/\S+@\S+\.\S+/.test(email)) {
    log('Validation failed: Invalid email format');
    return res.status(400).json({ error: 'Invalid email format' });
  }

  try {
    // Email to receiver (site owner)
    const receiverMailOptions = {
      from: `"Newsletter Subscriber" <${process.env.EMAIL_USER}>`,
      to: process.env.RECEIVER_EMAIL || 'jaintanishh257@gmail.com',
      replyTo: email,
      subject: `New Newsletter Subscription from ${email}`,
      text: `A new user has subscribed to your newsletter.\n\nEmail: ${email}`,
      html: `
        <div style="${commonStyle} border: 1px solid #ddd; border-radius: 8px; max-width: 600px; margin: auto;">
          ${logo}
          <h2 style="color:#4A90E2;">New Newsletter Subscription</h2>
          <hr style="border:none; border-top:1px solid #ccc; margin: 10px 0;">
          <p><strong>Email:</strong> ${email}</p>
          <footer style="margin-top:20px; font-size:12px; color:#777;">
            This email was sent from your portfolio newsletter subscription form.
          </footer>
        </div>
      `,
    };

    // Email to sender (confirmation)
    const senderMailOptions = {
      from: `"Tanish Jain" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: `Welcome to Tanish Jain's Newsletter`,
      text: `Dear Subscriber,\n\nThank you for subscribing to my newsletter! You'll receive updates on my latest projects and content.\n\nBest regards,\nTanish Jain`,
      html: `
        <div style="${commonStyle} border: 1px solid #ddd; border-radius: 8px; max-width: 600px; margin: auto;">
          ${logo}
          <h2 style="color:#4A90E2;">Welcome to My Newsletter</h2>
          <hr style="border:none; border-top:1px solid #ccc; margin: 10px 0;">
          <p>Dear <strong>Subscriber</strong>,</p>
          <p>Thank you for subscribing to my newsletter!</p>
          <p>You'll receive updates on my latest projects, insights, and content.</p>
          <footer style="margin-top:20px; font-size:12px; color:#777;">
            This is an automated confirmation from Tanish Jain's portfolio.
          </footer>
        </div>
      `,
    };

    // Send both emails
    await Promise.all([
      transporter.sendMail(receiverMailOptions),
      transporter.sendMail(senderMailOptions),
    ]);

    log(`Subscription emails sent successfully to receiver (jaintanishh257@gmail.com) and sender (${email})`);
    res.status(200).json({ success: true });
  } catch (error) {
    log(`Error sending subscription emails: ${error.message}`);
    res.status(500).json({ error: 'Failed to subscribe. Please try again later.' });
  }
});

app.listen(port, () => {
  log(`Server started on port ${port}`);
});