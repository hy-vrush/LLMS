import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { name, email, role, username, password } = await req.json();

    if (!email || !name || !role || !username) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER || 'auto.reply.project54.from@gmail.com',
        // In real production, this MUST be in process.env.SMTP_PASS
        pass: process.env.SMTP_PASS || 'gffbabodeblejalo',
      },
    });

    const isInvite = role === 'ADMIN';
    const subject = isInvite ? `Hello Administrator - ID Verified` : `Welcome to LearnHub - Account Created`;
    
    // Constructing the body similar to the PHP example provided
    const html = `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background: #050811; color: #fff; border-radius: 20px; border: 1px solid rgba(255,255,255,0.1);">
        <div style="text-align: center; margin-bottom: 30px;">
          <h2 style="color: #a855f7; font-size: 24px; font-weight: 900; letter-spacing: -0.05em; margin: 0;">LearnHub LMS</h2>
          <p style="color: #64748b; font-size: 10px; text-transform: uppercase; letter-spacing: 0.2em; margin-top: 5px;">Secure Access Invitation</p>
        </div>
        
        <div style="background: rgba(255,255,255,0.02); padding: 30px; border-radius: 15px; border: 1px solid rgba(255,255,255,0.05);">
          <h3 style="margin-top: 0;">Dear ${name},</h3>
          <p style="color: #94a3b8; font-size: 14px; line-height: 1.6;">
            Your account has been successfully verified. You have been assigned the following credentials for our ${role === 'ADMIN' ? 'Administrator Portal' : 'Student Portal'}.
          </p>
          
          <div style="background: #0a0f1d; padding: 20px; border-radius: 12px; margin: 20px 0; border: 1px solid #1e293b;">
            <p style="margin: 0 0 10px 0; font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 900;">Access Credentials</p>
            <p style="margin: 5px 0; font-size: 14px;"><strong>Role:</strong> <span style="color: #a855f7;">${role}</span></p>
            <p style="margin: 5px 0; font-size: 14px;"><strong>Username:</strong> <span style="color: #3b82f6;">${username}</span></p>
            ${password ? `<p style="margin: 5px 0; font-size: 14px;"><strong>Password:</strong> <span style="color: #ef4444;">${password}</span></p>` : ''}
          </div>
          
          <p style="color: #94a3b8; font-size: 13px; line-height: 1.6; margin-bottom: 0;">
            Please keep these credentials secure. You can log in using your newly generated username and password immediately.
          </p>
        </div>
        
        <div style="text-align: center; margin-top: 30px; color: #475569; font-size: 10px;">
          <p style="margin-bottom: 5px;">Platform Engineered by:</p>
          <p style="margin: 0; font-weight: 900; color: #94a3b8; text-transform: uppercase;">vs-code-craft | code_with_vrush</p>
          <p style="margin-top: 10px;">&copy; 2026 LearnHub LMS • <a href="https://learnhub-by-vs-code-craft.netlify.app/" style="color: #3b82f6; text-decoration: none;">Launch Platform</a></p>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"LearnHub Administrator" <${process.env.SMTP_USER || 'auto.reply.project54.from@gmail.com'}>`,
      to: email,
      subject: subject,
      html: html,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Mail Error:', error);
    return NextResponse.json({ 
      error: 'Failed to send invite email', 
      details: error.message || 'Unknown error' 
    }, { status: 500 });
  }
}
