import nodemailer from "nodemailer";

// Shared SMTP transporter for the contact routes. Returns null when SMTP env
// is absent (development), and callers log instead of sending.
export function createTransporter() {
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || "587"),
      secure: process.env.SMTP_SECURE === "true",
      // On port 587, refuse to send unless STARTTLS upgrades the connection;
      // certificate verification stays at nodemailer's default (on) everywhere.
      requireTLS: process.env.SMTP_SECURE !== "true",
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
  }
  return null;
}

export const FROM = () => process.env.SMTP_FROM || "info@allostasis.ai";
export const TO = () => process.env.SMTP_TO || "info@allostasis.ai";
