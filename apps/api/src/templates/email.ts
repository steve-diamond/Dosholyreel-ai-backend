// ====================================================
// Email HTML Templates
// Brand: Purple #6366f1 + Gold #fcc419, dark background
// ====================================================

const BASE_URL = process.env['APP_URL'] ?? 'https://dosholyreel.com'

function layout(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>DosHolyReel</title>
</head>
<body style="margin:0;padding:0;background-color:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation">
    <tr>
      <td align="center" style="padding:40px 16px;">
        <table width="600" cellpadding="0" cellspacing="0" role="presentation"
          style="max-width:600px;background:#13131f;border-radius:16px;overflow:hidden;border:1px solid #1e1e2e;">

          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#6366f1 0%,#4f46e5 100%);padding:32px 40px;text-align:center;">
              <h1 style="margin:0;font-size:28px;font-weight:800;color:#ffffff;letter-spacing:-0.5px;">
                Dos<span style="color:#fcc419;">Holy</span>Reel
              </h1>
              <p style="margin:6px 0 0;font-size:13px;color:rgba(255,255,255,0.75);">AI-Powered Ministry Content</p>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              ${content}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px;border-top:1px solid #1e1e2e;text-align:center;">
              <p style="margin:0;font-size:12px;color:#64748b;">
                © ${new Date().getFullYear()} DosHolyReel · All rights reserved<br/>
                <a href="${BASE_URL}/settings/notifications" style="color:#6366f1;text-decoration:none;">Manage notifications</a>
                &nbsp;·&nbsp;
                <a href="${BASE_URL}/unsubscribe" style="color:#6366f1;text-decoration:none;">Unsubscribe</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

function button(text: string, url: string): string {
  return `<div style="text-align:center;margin:32px 0;">
    <a href="${url}"
      style="display:inline-block;background:linear-gradient(135deg,#6366f1,#4f46e5);
             color:#ffffff;text-decoration:none;font-weight:700;font-size:15px;
             padding:14px 32px;border-radius:10px;letter-spacing:0.2px;">
      ${text}
    </a>
  </div>`
}

function heading(text: string): string {
  return `<h2 style="margin:0 0 16px;font-size:22px;font-weight:700;color:#f1f5f9;">${text}</h2>`
}

function para(text: string): string {
  return `<p style="margin:0 0 16px;font-size:15px;line-height:1.7;color:#94a3b8;">${text}</p>`
}

function highlight(label: string, value: string): string {
  return `<div style="background:#1e1e2e;border-radius:10px;padding:16px 20px;margin:8px 0;display:flex;justify-content:space-between;">
    <span style="font-size:14px;color:#64748b;">${label}</span>
    <span style="font-size:14px;font-weight:700;color:#f1f5f9;">${value}</span>
  </div>`
}

// ---- Template functions ----

export function welcomeTemplate({ firstName }: { firstName: string }): string {
  return layout(`
    ${heading(`Welcome aboard, ${firstName}! 🙌`)}
    ${para('Your DosHolyReel account is ready. Start creating AI-powered sermon videos, devotionals, and worship content that reaches your congregation and beyond.')}
    ${para('Here\'s what you can do right now:')}
    <ul style="margin:0 0 20px;padding-left:20px;color:#94a3b8;font-size:15px;line-height:2;">
      <li>Generate a sermon video from your notes in minutes</li>
      <li>Auto-post to YouTube, Instagram &amp; TikTok</li>
      <li>Connect with your church community</li>
      <li>Track analytics across all platforms</li>
    </ul>
    ${button('Get Started', `${BASE_URL}/dashboard`)}
    ${para('If you have any questions, reply to this email — we\'d love to help.')}
  `)
}

export function verifyEmailTemplate({ firstName, link }: { firstName: string; link: string }): string {
  return layout(`
    ${heading('Verify your email address')}
    ${para(`Hi ${firstName}, please verify your email address to activate all features of your DosHolyReel account.`)}
    ${button('Verify Email Address', link)}
    ${para('This link expires in 24 hours. If you didn\'t create an account, you can safely ignore this email.')}
  `)
}

export function passwordResetTemplate({ firstName, link }: { firstName: string; link: string }): string {
  return layout(`
    ${heading('Reset your password')}
    ${para(`Hi ${firstName}, we received a request to reset your DosHolyReel password.`)}
    ${button('Reset Password', link)}
    ${para('This link expires in 1 hour. If you didn\'t request a password reset, please secure your account immediately.')}
    ${para('<strong style="color:#f87171;">Never share this link with anyone.</strong>')}
  `)
}

export function videoReadyTemplate({
  firstName,
  videoTitle,
  link,
}: {
  firstName: string
  videoTitle: string
  link: string
}): string {
  return layout(`
    ${heading('Your video is ready! 🎬')}
    ${para(`Hi ${firstName}, your AI-generated video is processed and ready to publish.`)}
    <div style="background:#1e1e2e;border-left:4px solid #fcc419;border-radius:0 10px 10px 0;padding:16px 20px;margin:20px 0;">
      <p style="margin:0;font-size:14px;color:#64748b;">Video title</p>
      <p style="margin:4px 0 0;font-size:16px;font-weight:700;color:#f1f5f9;">${videoTitle}</p>
    </div>
    ${button('View & Publish Video', link)}
    ${para('You can preview the video, make edits, or publish it directly to your connected social accounts.')}
  `)
}

export function subscriptionConfirmTemplate({
  firstName,
  plan,
  renewsAt,
}: {
  firstName: string
  plan: string
  renewsAt: Date
}): string {
  return layout(`
    ${heading('Subscription confirmed ✅')}
    ${para(`Hi ${firstName}, your DosHolyReel ${plan} plan is now active.`)}
    ${highlight('Plan', plan)}
    ${highlight('Next renewal', renewsAt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }))}
    ${button('Go to Dashboard', `${BASE_URL}/dashboard`)}
    ${para('You can manage your subscription at any time from your billing settings.')}
  `)
}

export function subscriptionCancelledTemplate({
  firstName,
  plan,
  expiresAt,
}: {
  firstName: string
  plan: string
  expiresAt: Date
}): string {
  return layout(`
    ${heading('Subscription cancelled')}
    ${para(`Hi ${firstName}, your DosHolyReel ${plan} subscription has been cancelled.`)}
    ${highlight('Access until', expiresAt.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }))}
    ${para('You\'ll retain full access until the end of your billing period. After that, your account will revert to the free plan.')}
    ${button('Reactivate Subscription', `${BASE_URL}/billing`)}
    ${para('We\'d love to have you back whenever you\'re ready.')}
  `)
}

export function weeklyDigestTemplate({
  firstName,
  stats,
}: {
  firstName: string
  stats: { videosCreated: number; totalViews: number; totalLikes: number; topVideo?: string }
}): string {
  return layout(`
    ${heading(`Your weekly recap, ${firstName} 📊`)}
    ${para('Here\'s how your ministry content performed this week:')}
    ${highlight('Videos created', String(stats.videosCreated))}
    ${highlight('Total views', stats.totalViews.toLocaleString())}
    ${highlight('Total likes', stats.totalLikes.toLocaleString())}
    ${stats.topVideo ? highlight('Top performing video', stats.topVideo) : ''}
    ${button('View Full Analytics', `${BASE_URL}/analytics`)}
    ${para('Keep creating — your message is reaching people! 🙏')}
  `)
}
