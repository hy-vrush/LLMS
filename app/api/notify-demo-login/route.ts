import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { username, loginTime } = await req.json();

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER || 'auto.reply.project54.from@gmail.com',
        pass: process.env.SMTP_PASS || 'gffbabodeblejalo',
      },
    });

    const adminEmail = 'vrushpatel.project01@gmail.com';
    
    await transporter.sendMail({
      from: `"LearnHub Security" <${process.env.SMTP_USER || 'auto.reply.project54.from@gmail.com'}>`,
      to: adminEmail,
      subject: `Security Alert: Someone logged in from the demo site`,
      html: `
        <div style="font-family: 'Inter', system-ui, -apple-system, sans-serif; max-width: 500px; margin: 0 auto; color: #ffffff; background: #050811; border-radius: 32px; border: 1px solid rgba(255,50,50,0.1); overflow: hidden; box-shadow: 0 40px 100px rgba(0,0,0,0.8);">
          <div style="background: linear-gradient(135deg, #ef4444 0%, #7f1d1d 100%); padding: 40px; text-align: center;">
            <div style="width: 64px; height: 64px; background: rgba(0,0,0,0.3); border-radius: 20px; display: inline-flex; align-items: center; justify-content: center; margin-bottom: 20px; backdrop-filter: blur(10px);">
              <span style="font-size: 28px;">🔏</span>
            </div>
            <h2 style="margin: 0; font-size: 24px; font-weight: 950; letter-spacing: -1px; text-transform: uppercase;">Security Alert</h2>
            <p style="margin: 8px 0 0 0; font-size: 11px; font-weight: 800; color: rgba(255,255,255,0.7); text-transform: uppercase; letter-spacing: 2px;">Unauthorized System Access</p>
          </div>
          
          <div style="padding: 40px; background: #0a0f1d;">
            <div style="background: rgba(255,255,255,0.02); padding: 32px; border-radius: 24px; border: 1px solid rgba(255,255,255,0.05);">
              <div style="margin-bottom: 24px; text-align: center;">
                <span style="display: inline-block; padding: 4px 12px; background: rgba(239, 68, 68, 0.1); color: #ef4444; border-radius: 100px; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 1px;">Demo Session Detected</span>
              </div>

              <div style="margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 15px;">
                <span style="color: #64748b; font-size: 10px; text-transform: uppercase; font-weight: 900; letter-spacing: 1px;">User Identity</span>
                <p style="margin: 5px 0 0 0; font-size: 16px; font-weight: 800; color: #fff;">${username}</p>
              </div>
              
              <div style="margin-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,0.05); padding-bottom: 15px;">
                <span style="color: #64748b; font-size: 10px; text-transform: uppercase; font-weight: 900; letter-spacing: 1px;">Event Timestamp</span>
                <p style="margin: 5px 0 0 0; font-size: 14px; font-weight: 700; color: #94a3b8;">${loginTime}</p>
              </div>

              <div style="margin-top: 30px; padding: 15px; background: rgba(239, 68, 68, 0.05); border-radius: 16px; border: 1px dashed rgba(239, 68, 68, 0.2);">
                <p style="margin: 0; font-size: 11px; color: #f87171; line-height: 1.6; font-weight: 600;">
                  Someone has successfully accessed the platform using the shared demo credentials. This is a standard notification for audit tracking.
                </p>
              </div>
            </div>

            <div style="margin-top: 40px; text-align: center;">
              <p style="color: #334155; font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 3px; margin-bottom: 10px;">Security Infrastructure</p>
              <p style="color: #1e293b; font-size: 8px; font-weight: 900; letter-spacing: 1px;">
                ENGINEERED BY VS-CODE-CRAFT & CODE_WITH_VRUSH
              </p>
            </div>
          </div>
        </div>
      `,
    });

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Demo Notification Error:', error);
    return NextResponse.json({ 
      error: 'Failed to send notification',
      details: error.message || 'Unknown error'
    }, { status: 500 });
  }
}
