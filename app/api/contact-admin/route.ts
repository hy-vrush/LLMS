import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { userId, email } = await req.json();

    if (!email || !userId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER || 'auto.reply.project54.from@gmail.com',
        pass: process.env.SMTP_PASS || 'gffbabodeblejalo',
      },
    });

    const adminEmail = 'vrushpatel.project01@gmail.com';
    
    await transporter.sendMail({
      from: `"LearnHub Contact" <${process.env.SMTP_USER || 'auto.reply.project54.from@gmail.com'}>`,
      to: adminEmail,
      subject: `Access Request: plz add this usre`,
      text: `Access Request from:\nEmail: ${email}\nUser ID: ${userId}\n\nMessage: plz add this usre`,
      html: `
        <div style="font-family: sans-serif; background: #050811; color: #fff; padding: 20px; border-radius: 10px;">
          <h2 style="color: #3b82f6;">Access Request</h2>
          <p><strong>plz add this usre</strong></p>
          <hr style="border: 1px solid rgba(255,255,255,0.1);" />
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>User ID:</strong> ${userId}</p>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Contact Admin Error:', error);
    return NextResponse.json({ 
      error: 'Failed to notify admin',
      details: error.message || 'Unknown error'
    }, { status: 500 });
  }
}
