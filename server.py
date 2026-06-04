import os
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.text import MIMEText
from flask import Flask, request, jsonify, send_from_directory
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__, static_folder='.', static_url_path='')

# ── CONFIG ─────────────────────────────────────────────────
SMTP_HOST = 'smtp.gmail.com'
SMTP_PORT = 587
USERNAME  = os.getenv('SMTP_USER')   # Gmail address (e.g. jacpano@gmail.com)
APP_PASS  = os.getenv('APP_PASSWORD')  # Gmail App Password
TO_EMAIL  = 'jacpano@gmail.com'

# ── ROUTES ─────────────────────────────────────────────────
@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/send', methods=['POST'])
def send_email():
    try:
        data = request.get_json(force=True)
        sender_name  = data.get('name', '').strip()
        sender_email = data.get('email', '').strip()
        subject      = data.get('subject', '').strip()
        message      = data.get('message', '').strip()

        if not all([sender_name, sender_email, subject, message]):
            return jsonify({'success': False, 'error': 'All fields are required.'}), 400

        now = datetime.now().strftime('%B %d, %Y at %I:%M %p')

        # ── HTML EMAIL BODY ───────────────────────────────────
        html_body = f"""
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Portfolio Contact</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f8;font-family:'Segoe UI',Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#f4f4f8;padding:32px 16px;">
  <tr><td align="center">
    <table width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(0,0,0,0.08);max-width:100%;">

      <!-- HEADER -->
      <tr><td style="background:linear-gradient(135deg,#7c6eff 0%,#5a47cc 100%);padding:32px 40px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td><span style="font-family:'Georgia',serif;font-size:28px;font-weight:900;color:#fff;letter-spacing:-1px;">JAP<span style="color:#00e5a0">.</span></span></td>
            <td align="right"><span style="font-size:12px;color:rgba(255,255,255,0.7);font-family:monospace;letter-spacing:1px;">NEW MESSAGE</span></td>
          </tr>
        </table>
        <h2 style="color:#fff;margin:16px 0 4px;font-size:20px;font-weight:700;">You've got a new message!</h2>
        <p style="color:rgba(255,255,255,0.75);margin:0;font-size:14px;">{now}</p>
      </td></tr>

      <!-- SENDER INFO -->
      <tr><td style="padding:28px 40px 0;">
        <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f7ff;border-radius:12px;overflow:hidden;border:1px solid #ebe9ff;">
          <tr><td style="padding:20px 24px;">
            <table width="100%" cellpadding="0" cellspacing="0">
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#888;font-family:monospace;width:80px;">FROM</td>
                <td style="padding:6px 0;font-size:14px;color:#1a1a2e;font-weight:600;">{sender_name}</td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#888;font-family:monospace;">EMAIL</td>
                <td style="padding:6px 0;"><a href="mailto:{sender_email}" style="color:#7c6eff;font-size:14px;text-decoration:none;">{sender_email}</a></td>
              </tr>
              <tr>
                <td style="padding:6px 0;font-size:13px;color:#888;font-family:monospace;">SUBJECT</td>
                <td style="padding:6px 0;font-size:14px;color:#1a1a2e;font-weight:500;">{subject}</td>
              </tr>
            </table>
          </td></tr>
        </table>
      </td></tr>

      <!-- MESSAGE BODY -->
      <tr><td style="padding:24px 40px 0;">
        <h3 style="font-size:13px;font-family:monospace;color:#7c6eff;letter-spacing:2px;margin:0 0 12px;text-transform:uppercase;">Message</h3>
        <div style="background:#fafafa;border-left:3px solid #7c6eff;border-radius:0 8px 8px 0;padding:20px 24px;">
          <p style="margin:0;font-size:15px;color:#333;line-height:1.75;white-space:pre-line;">{message}</p>
        </div>
      </td></tr>

      <!-- REPLY CTA -->
      <tr><td style="padding:28px 40px;">
        <table cellpadding="0" cellspacing="0">
          <tr><td style="border-radius:10px;overflow:hidden;">
            <a href="mailto:{sender_email}?subject=Re: {subject}" style="display:inline-block;background:linear-gradient(135deg,#7c6eff,#5a47cc);color:#fff;text-decoration:none;padding:14px 28px;font-size:14px;font-weight:600;border-radius:10px;letter-spacing:0.5px;">
              ↩ Reply to {sender_name}
            </a>
          </td></tr>
        </table>
      </td></tr>

      <!-- DIVIDER -->
      <tr><td style="padding:0 40px;"><div style="height:1px;background:#eee;"></div></td></tr>

      <!-- FOOTER -->
      <tr><td style="padding:20px 40px 28px;text-align:center;">
        <p style="margin:0 0 6px;font-size:12px;color:#aaa;">Jhon Anthony Pano · Full Stack Developer · Freelancer</p>
        <p style="margin:0;font-size:12px;color:#aaa;">Buenavista, Bohol, Philippines · <a href="mailto:jacpano@gmail.com" style="color:#7c6eff;text-decoration:none;">jacpano@gmail.com</a></p>
        <p style="margin:8px 0 0;font-size:11px;color:#ccc;">This message was sent via your portfolio contact form.</p>
      </td></tr>

    </table>
  </td></tr>
</table>
</body>
</html>
"""

        # ── PLAIN TEXT FALLBACK ───────────────────────────────
        plain_body = f"""New portfolio contact message

From: {sender_name} <{sender_email}>
Subject: {subject}
Date: {now}

--- MESSAGE ---
{message}

---
Reply to: {sender_email}
Sent from your portfolio contact form.
"""

        # ── COMPOSE EMAIL ─────────────────────────────────────
        msg = MIMEMultipart('alternative')
        msg['Subject'] = f'[Portfolio] {subject} — from {sender_name}'
        msg['From']    = f'JAP Portfolio <{USERNAME}>'
        msg['To']      = TO_EMAIL
        msg['Reply-To'] = f'{sender_name} <{sender_email}>'

        msg.attach(MIMEText(plain_body, 'plain'))
        msg.attach(MIMEText(html_body, 'html'))

        # ── SEND VIA GMAIL SMTP ───────────────────────────────
        with smtplib.SMTP(SMTP_HOST, SMTP_PORT) as server:
            server.ehlo()
            server.starttls()
            server.ehlo()
            server.login(USERNAME, APP_PASS)
            server.sendmail(USERNAME, TO_EMAIL, msg.as_string())

        return jsonify({'success': True, 'message': 'Email sent successfully!'})

    except smtplib.SMTPAuthenticationError:
        return jsonify({'success': False, 'error': 'SMTP authentication failed. Check USERNAME and APP_PASSWORD in .env.'}), 500
    except smtplib.SMTPException as e:
        return jsonify({'success': False, 'error': f'SMTP error: {str(e)}'}), 500
    except Exception as e:
        return jsonify({'success': False, 'error': f'Server error: {str(e)}'}), 500


if __name__ == '__main__':
    missing = []
    if not USERNAME:  missing.append('SMTP_USER')
    if not APP_PASS:  missing.append('APP_PASSWORD')
    if missing:
        print(f"⚠️  Missing .env variables: {', '.join(missing)}")
        print("    Copy .env.example to .env and fill them in.\n")
    else:
        print(f"✅  SMTP ready — sending as: {USERNAME}")

    app.run(debug=False, host='0.0.0.0', port=5000)
