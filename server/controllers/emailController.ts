import { Response } from "express";
import ScheduledEmail from "../models/ScheduledEmail";
import { AuthRequest } from "../middleware/auth";
import nodemailer from "nodemailer";

// Create email transport
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || "587"),
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

export const getAllEmails = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const userId = req.userId;
    const emails = await ScheduledEmail.find({ userId }).sort({ date: 1 });
    res.json(emails);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: (error as Error).message });
  }
};

export const getEmailById = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const email = await ScheduledEmail.findOne({ _id: id, userId });
    if (!email) {
      res.status(404).json({ message: "Email not found" });
      return;
    }

    res.json(email);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: (error as Error).message });
  }
};

export const createEmail = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { email, date, description } = req.body;
    const userId = req.userId;

    const scheduledEmail = new ScheduledEmail({
      email,
      date,
      description,
      userId,
      status: "pending",
    });

    await scheduledEmail.save();
    res.status(201).json(scheduledEmail);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: (error as Error).message });
  }
};

export const updateEmail = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const { email, date, description } = req.body;
    const userId = req.userId;

    const scheduledEmail = await ScheduledEmail.findOneAndUpdate(
      { _id: id, userId },
      { email, date, description },
      { new: true }
    );

    if (!scheduledEmail) {
      res.status(404).json({ message: "Email not found" });
      return;
    }

    res.json(scheduledEmail);
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: (error as Error).message });
  }
};

export const deleteEmail = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const scheduledEmail = await ScheduledEmail.findOneAndDelete({
      _id: id,
      userId,
    });

    if (!scheduledEmail) {
      res.status(404).json({ message: "Email not found" });
      return;
    }

    res.json({ message: "Email deleted successfully" });
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: (error as Error).message });
  }
};

export const sendEmail = async (
  req: AuthRequest,
  res: Response
): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.userId;

    const scheduledEmail = await ScheduledEmail.findOne({ _id: id, userId });

    if (!scheduledEmail) {
      res.status(404).json({ message: "Email not found" });
      return;
    }

    try {
      const transporter = createTransporter();

      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to: scheduledEmail.email,
        subject: "Scheduled Email",
        text: "Hi Salam kenal",
        html: `<p>Hi Salam kenal</p> <p>${scheduledEmail.description}</p>`,
      });

      scheduledEmail.status = "sent";
      scheduledEmail.sentAt = new Date();
      await scheduledEmail.save();

      res.json({ message: "Email sent successfully", email: scheduledEmail });
    } catch (emailError) {
      scheduledEmail.status = "failed";
      await scheduledEmail.save();

      res.status(500).json({
        message: "Failed to send email",
        error: (emailError as Error).message,
      });
    }
  } catch (error) {
    res
      .status(500)
      .json({ message: "Server error", error: (error as Error).message });
  }
};
