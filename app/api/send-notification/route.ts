import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { recipients, moduleName, directVideoLink, courseDetails } = await req.json();

    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return NextResponse.json({ error: 'No recipients provided' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: process.env.SMTP_USER || 'auto.reply.project54.from@gmail.com',
        pass: process.env.SMTP_PASS || 'gffbabodeblejalo',
      },
    });

    const sendPromises = recipients.map(async (user: any) => {
      const html = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Enrollment Update</title>
          <style>
            @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700;900&display=swap');
            body { margin: 0; padding: 0; background-color: #050811; }
            .container { font-family: 'Inter', system-ui, -apple-system, sans-serif; max-width: 600px; margin: 0 auto; color: #ffffff; background: #050811; border-radius: 40px; border: 1px solid rgba(255,255,255,0.08); overflow: hidden; box-shadow: 0 40px 100px rgba(0,0,0,0.5); }
            @media screen and (max-width: 600px) {
              .container { border-radius: 0; }
              .header { padding: 40px 20px !important; }
              .content { padding: 0 20px 40px 20px !important; }
              .card { padding: 24px !important; }
              h1 { font-size: 32px !important; }
            }
          </style>
        </head>
        <body>
          <div class="container">
            <!-- Ambient Glow Background -->
            <div class="header" style="background: radial-gradient(circle at top right, rgba(99, 102, 241, 0.15), transparent 40%), radial-gradient(circle at bottom left, rgba(59, 130, 246, 0.15), transparent 40%); padding: 60px 40px; text-align: center;">
              
              <!-- Logo Container -->
              <div style="margin-bottom: 40px;">
                <div style="width: 80px; height: 80px; background: linear-gradient(135deg, #6366f1 0%, #3b82f6 100%); border-radius: 24px; display: inline-flex; align-items: center; justify-content: center; box-shadow: 0 20px 40px rgba(99, 102, 241, 0.3);">
                  <span style="color: #ffffff; font-size: 32px; font-weight: 950; letter-spacing: -2px;">LH</span>
                </div>
                <div style="margin-top: 20px;">
                  <span style="font-size: 10px; font-weight: 900; color: #6366f1; text-transform: uppercase; letter-spacing: 4px;">Premium Learning Platform</span>
                </div>
              </div>

              <!-- Welcome Badge -->
              <div style="display: inline-block; padding: 8px 16px; background: rgba(99, 102, 241, 0.1); border: 1px solid rgba(99, 102, 241, 0.2); border-radius: 100px; margin-bottom: 24px;">
                <span style="font-size: 11px; font-weight: 900; color: #a5b4fc; text-transform: uppercase; letter-spacing: 1px;">Engagement Dispatch</span>
              </div>

              <h1 style="margin: 0; font-size: 42px; font-weight: 950; color: #ffffff; letter-spacing: -2px; line-height: 1.1; margin-bottom: 16px;">
                ${moduleName}
              </h1>
              
              <p style="font-size: 18px; color: #94a3b8; font-weight: 500; margin-bottom: 0;">Hello ${user.name}, your premium resources are ready.</p>
            </div>

            <!-- Main Content Section -->
            <div class="content" style="padding: 0 40px 60px 40px;">
              <div class="card" style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.05); border-radius: 32px; padding: 40px; text-align: left;">
                
                ${courseDetails ? `
                  <!-- Course Card Integration -->
                  <div style="margin-bottom: 40px; background: #0a0f1d; border-radius: 24px; border: 1px solid rgba(255,255,255,0.1); overflow: hidden; box-shadow: 0 10px 30px rgba(0,0,0,0.3);">
                    <div style="aspect-ratio: 16/9; overflow: hidden;">
                      <img src="${courseDetails.thumbnailUrl}" alt="${courseDetails.title}" style="width: 100%; height: auto; display: block;" />
                    </div>
                    <div style="padding: 24px;">
                      <div style="color: #6366f1; font-size: 10px; font-weight: 900; text-transform: uppercase; letter-spacing: 2px; margin-bottom: 8px;">${courseDetails.batch}</div>
                      <h3 style="color: #ffffff; font-size: 20px; font-weight: 900; margin: 0 0 12px 0; letter-spacing: -0.5px;">${courseDetails.title}</h3>
                      <p style="color: #94a3b8; font-size: 13px; margin: 0; line-height: 1.6;">${courseDetails.description}</p>
                    </div>
                  </div>
                ` : ''}

                <div style="margin-bottom: 32px;">
                  <p style="font-size: 16px; color: #e2e8f0; line-height: 1.8; margin: 0;">
                    We are pleased to provide you with the latest updates for <strong>${moduleName}</strong>. 
                    <br/><br/>
                    Currently, we are catering to your growth by setting new standards of excellence together. You have the quality resources, guidance, and tools you need - the hard work belongs to you.
                  </p>
                </div>

                ${directVideoLink ? `
                  <!-- Video Action -->
                  <div style="padding: 24px; background: rgba(99, 102, 241, 0.05); border: 1px dashed rgba(99, 102, 241, 0.3); border-radius: 20px; text-align: center; margin-bottom: 32px;">
                    <div style="color: #a5b4fc; font-size: 12px; font-weight: 700; margin-bottom: 12px; text-transform: uppercase; letter-spacing: 1px;">Direct Resource Link</div>
                    <a href="${directVideoLink}" style="color: #ffffff; font-size: 14px; font-weight: 800; text-decoration: none; word-break: break-all; display: block; padding: 12px; border-radius: 12px; background: rgba(255,255,255,0.05);">
                      ${directVideoLink}
                    </a>
                  </div>
                ` : ''}

                <!-- CTA Container -->
                <div style="background: #ffffff; border-radius: 24px; padding: 32px; text-align: center; margin-top: 40px;">
                  <h3 style="color: #050811; font-size: 20px; font-weight: 900; margin: 0 0 8px 0; letter-spacing: -0.5px;">Ready to Dive In?</h3>
                  <p style="color: #64748b; font-size: 14px; margin: 0 0 24px 0; font-weight: 600;">Access your personalized learning ecosystem immediately.</p>
                  
                  <a href="https://learnhub-by-vs-code-craft.netlify.app/" style="display: inline-block; background: #6366f1; color: #ffffff; text-decoration: none; padding: 18px 44px; border-radius: 16px; font-weight: 900; text-transform: uppercase; font-size: 13px; letter-spacing: 1.5px; box-shadow: 0 10px 20px rgba(99, 102, 241, 0.3);">
                    Launch Dashboard
                  </a>
                </div>
              </div>

              <!-- Enhanced Footer -->
              <div style="text-align: center; margin-top: 60px;">
                <div style="margin-bottom: 30px;">
                  <h2 style="color: #ffffff; font-size: 24px; font-weight: 950; margin: 0; letter-spacing: -1px;">LearnHub</h2>
                  <div style="height: 2px; width: 40px; background: #6366f1; margin: 12px auto;"></div>
                  <p style="color: #6366f1; font-size: 12px; font-weight: 800; text-transform: uppercase; margin: 0; letter-spacing: 3px;">Where Education Meets World</p>
                </div>
                
                <div style="padding: 24px; border-top: 1px solid rgba(255,255,255,0.05);">
                  <p style="color: #64748b; font-size: 11px; margin: 0; font-weight: 600;">
                    &copy; 2026 LearnHub LMS • Elite Learning Ecosystem<br/>
                    All Intellectual Rights Reserved
                  </p>
                  <div style="margin-top: 16px;">
                    <span style="display: inline-block; padding: 4px 12px; background: rgba(255,255,255,0.03); border-radius: 8px; color: #475569; font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 1px;">
                      Crafted with Distinction by vs-code-craft | code_with_vrush
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </body>
        </html>
      `;

      return transporter.sendMail({
        from: `"LearnHub Notifications" <${process.env.SMTP_USER || 'auto.reply.project54.from@gmail.com'}>`,
        to: user.email,
        subject: `Welcome to ${moduleName} - Experience Excellence`,
        html: html,
      });
    });

    await Promise.all(sendPromises);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Notification Email Error:', error);
    return NextResponse.json({ 
      error: 'Failed to send notifications',
      details: error.message || 'Unknown error'
    }, { status: 500 });
  }
}
