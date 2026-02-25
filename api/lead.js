// Vercel Serverless Function — POST /api/lead
// Sends lead notification email via Resend and adds lead to subscriber database
//
// Required env var in Vercel dashboard:
//   RESEND_API_KEY = re_xxxxxxxxx (from resend.com/api-keys)
//
// Optional env vars:
//   NOTIFY_EMAIL = henry@aliofoundry.com (defaults to this)
//   FROM_EMAIL   = leads@aliofoundry.com (must be verified domain in Resend)

export default async function handler(req, res) {
  // CORS headers for the landing page
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { name, email, company, role, challenge, source } = req.body;

  // Validate required fields
  if (!name || !email || !company) {
    return res.status(400).json({ error: 'Missing required fields: name, email, company' });
  }

  const RESEND_API_KEY = process.env.RESEND_API_KEY;
  if (!RESEND_API_KEY) {
    console.error('RESEND_API_KEY not set');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || 'henry@aliofoundry.com';
  const FROM_EMAIL = process.env.FROM_EMAIL || 'Alio Foundry Leads <leads@aliofoundry.com>';

  // Parse first/last name for subscriber database
  const nameParts = name.trim().split(/\s+/);
  const first_name = nameParts[0] || '';
  const last_name = nameParts.slice(1).join(' ') || '';

  // Format role and challenge for readability
  const roleLabels = {
    'controller': 'Controller / Asst. Controller',
    'cfo': 'CFO / VP Finance',
    'cost-accountant': 'Cost Accountant / Sr. Accountant',
    'vp-ops': 'VP Operations / Plant Manager',
    'supply-chain': 'Supply Chain / Procurement',
    'quality': 'Quality / Regulatory Affairs',
    'owner': 'Owner / President / CEO',
    'other': 'Other'
  };

  const challengeLabels = {
    'close': 'Month-end close takes too long',
    'cost-accounting': 'Cost accounting / standard cost maintenance',
    'lot-tracking': 'Lot tracking / inventory management',
    'ap-ar': 'AP/AR automation',
    'erp': 'ERP limitations / manual workarounds',
    'compliance': 'FDA compliance documentation',
    'reporting': 'Reporting / dashboards',
    'other': 'Something else'
  };

  const roleText = roleLabels[role] || role || 'Not specified';
  const challengeText = challengeLabels[challenge] || challenge || 'Not specified';
  const timestamp = new Date().toLocaleString('en-US', {
    timeZone: 'America/Chicago',
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  // Build the HTML email
  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">

      <!-- Header -->
      <div style="background: linear-gradient(135deg, #0d3b3b, #0f172a); padding: 32px; border-radius: 8px 8px 0 0;">
        <h1 style="color: #2dd4bf; font-size: 20px; margin: 0 0 4px 0;">🔔 New Lead — Medtech Assessment</h1>
        <p style="color: #94a3b8; font-size: 13px; margin: 0;">${timestamp} CT · Source: ${source || 'medtech-assessment'}</p>
      </div>

      <!-- Lead Details -->
      <div style="padding: 28px 32px; border: 1px solid #e2e8f0; border-top: none;">

        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 13px; width: 120px; vertical-align: top;">Name</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-size: 15px; font-weight: 600; color: #0f172a;">${name}</td>
          </tr>
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 13px; vertical-align: top;">Email</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-size: 15px; color: #0f172a;">
              <a href="mailto:${email}" style="color: #0d9488; text-decoration: none;">${email}</a>
            </td>
          </tr>
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 13px; vertical-align: top;">Company</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-size: 15px; font-weight: 600; color: #0f172a;">${company}</td>
          </tr>
          <tr>
            <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; color: #64748b; font-size: 13px; vertical-align: top;">Role</td>
            <td style="padding: 12px 0; border-bottom: 1px solid #f1f5f9; font-size: 15px; color: #0f172a;">${roleText}</td>
          </tr>
          <tr>
            <td style="padding: 12px 0; color: #64748b; font-size: 13px; vertical-align: top;">Challenge</td>
            <td style="padding: 12px 0; font-size: 15px; color: #0f172a;">
              <span style="display: inline-block; background: #f0fdfa; color: #0f766e; padding: 4px 12px; border-radius: 4px; font-size: 13px; font-weight: 500;">${challengeText}</span>
            </td>
          </tr>
        </table>

        <!-- Quick Action -->
        <div style="margin-top: 24px; padding: 16px; background: #f0fdfa; border-radius: 8px; border-left: 3px solid #14b8a6;">
          <p style="margin: 0 0 8px 0; font-size: 13px; font-weight: 600; color: #0f766e;">⚡ Quick Actions</p>
          <p style="margin: 0; font-size: 13px; color: #334155;">
            <a href="mailto:${email}?subject=Alio%20Foundry%20%E2%80%94%20Your%20Free%20AI%20Assessment&body=Hi%20${encodeURIComponent(name)}%2C%0A%0AThank%20you%20for%20requesting%20a%20free%20AI%20assessment.%20I%27d%20love%20to%20schedule%20a%2030-minute%20diagnostic%20call%20to%20discuss%20${encodeURIComponent(challengeText.toLowerCase())}%20at%20${encodeURIComponent(company)}.%0A%0AWould%20any%20of%20these%20times%20work%20this%20week%3F%0A%0ABest%2C%0AHenry%20Papiz%2C%20CPA%0AAlio%20Foundry" style="color: #0d9488; text-decoration: none; font-weight: 500;">Reply to ${name} →</a>
            &nbsp;&nbsp;|&nbsp;&nbsp;
            <a href="https://www.google.com/search?q=${encodeURIComponent(company + ' ' + 'Warsaw Indiana medical device')}" style="color: #0d9488; text-decoration: none; font-weight: 500;">Research ${company} →</a>
          </p>
        </div>
      </div>

      <!-- Footer -->
      <div style="padding: 16px 32px; background: #f8fafc; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
        <p style="margin: 0; font-size: 11px; color: #94a3b8;">Alio Foundry Lead Notification · Bing Ads · aliofoundry.com/medtech-assessment</p>
      </div>
    </div>
  `;

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: FROM_EMAIL,
        to: [NOTIFY_EMAIL],
        subject: `🔔 New Lead: ${name} at ${company} — ${roleText}`,
        html: html,
        reply_to: email,
        tags: [
          { name: 'source', value: source || 'medtech-assessment' },
          { name: 'role', value: role || 'unknown' },
          { name: 'challenge', value: challenge || 'unknown' },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Resend error:', data);
      return res.status(500).json({ error: 'Failed to send notification', detail: data });
    }

    // Fire-and-forget: add lead to Alio Foundry subscriber database with tags
    const subscribeTags = ['medtech', 'bing-ads', role, challenge].filter(Boolean);
    fetch('https://aliofoundry.com/api/subscribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email,
        first_name,
        last_name,
        source: 'medtechads',
        source_detail: 'bing-ads-medtech-assessment',
        landing_page: '/medtech-assessment',
        utm_source: 'bing',
        utm_medium: 'cpc',
        utm_campaign: 'medtech-assessment',
        tags: subscribeTags,
        persona: role || null,
        notes: challengeText !== 'Not specified' ? `Challenge: ${challengeText}` : null,
      }),
    }).catch(err => console.error('Subscribe call failed (non-fatal):', err));

    return res.status(200).json({ success: true, id: data.id });
  } catch (err) {
    console.error('Server error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
}
