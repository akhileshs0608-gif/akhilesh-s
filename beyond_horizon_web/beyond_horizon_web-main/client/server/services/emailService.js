const nodemailer = require("nodemailer");
const {
    TransactionalEmailsApi,
    SendSmtpEmail,
    TransactionalEmailsApiApiKeys
  } = require('@getbrevo/brevo');
  const apiInstance = new TransactionalEmailsApi();
  apiInstance.setApiKey(TransactionalEmailsApiApiKeys.apiKey,'YOUR_BREVO_API_KEY');
// create transporter
const transporter = nodemailer.createTransport({
  host: "smtp-relay.brevo.com",
  port: 587,
  secure: false,
  auth: {
   user: "961b26001@smtp-brevo.com",
    pass: "YOUR_BREVO_SMTP_KEY",
  },
  tls: {
    rejectUnauthorized: false,
  },
  timeout: 10000,
  logger: true,
  debug: true,
});

// const transporter = nodemailer.createTransport({
//   host: process.env.MAILGUN_HOST,
//   port: process.env.MAILGUN_PORT,
//   auth: {
//     user: process.env.MAILGUN_USER,
//     pass: process.env.MAILGUN_API_KEY,
//   },
// });

async function sendEmail(to, subject, text ) {
  console.log(to, subject, text);
  await transporter.sendMail({
    from:'beyond Horizon <beyondhorizonbh.ae@gmail.com>',
    to,
    subject,
    text,
  });
  console.log("📨 Email sent to", to);
}

module.exports = { sendEmail };
