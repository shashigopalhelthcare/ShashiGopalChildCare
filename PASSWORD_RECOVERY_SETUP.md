# Admin Password Recovery Setup Guide (Supabase Auth + Resend SMTP)

This document explains how to configure transactional email delivery with **Resend SMTP** inside **Supabase Auth** for the **Shashi Gopal Health Care** & **Shashi Gopal Navdhara Foundation** Admin CMS.

> **Architecture Note:** No Nodemailer, Resend SDK, custom reset-token tables, or separate email servers are used. Password recovery is handled natively by Supabase Auth (`resetPasswordForEmail` + `verifyOtp` / `exchangeCodeForSession` + `updateUser`) with server-side rate limiting and `public.profiles` role/active-status enforcement.

---

## 1. Resend Account & Domain Verification

1. Create or sign in to your **Resend** account at [resend.com](https://resend.com).
2. Go to **Domains → Add Domain** and enter your verified sending domain (e.g., `CLIENT_VERIFIED_DOMAIN`).
3. Add the DNS records provided by Resend to your domain registrar / DNS provider:
   - **DKIM (`TXT`)** records (for cryptographic email signing)
   - **SPF (`TXT` / `MX`)** record on the sending subdomain (e.g., `send.CLIENT_VERIFIED_DOMAIN`)
   - **DMARC (`TXT`)** policy record (`_dmarc.CLIENT_VERIFIED_DOMAIN`)
4. Wait until the domain status shows **Verified** in Resend.
5. **Disable Link Tracking (IMPORTANT for Auth Security):**
   - In Resend → **Domains → `<your domain>` → Configuration**, ensure **Click Tracking** and **Open Tracking** are **Disabled**.
   - Rewriting authentication URLs for click tracking can break `token_hash` verification or leak recovery tokens to analytics logs.

---

## 2. Generate a Resend API Key

1. In Resend, go to **API Keys → Create API Key**.
2. Name it `Supabase Auth SMTP - Shashi Gopal Health Care`.
3. Choose **Sending access** scoped to your verified domain.
4. Copy the generated `re_...` API key immediately and store it securely in your password manager (never commit it to Git or expose it in `NEXT_PUBLIC_*` variables).

---

## 3. Configure Custom SMTP in Supabase

1. Open your **Supabase Dashboard → Project Settings → Authentication → SMTP Settings** (or **Authentication → Notifications → SMTP**).
2. Toggle **Enable Custom SMTP** to **ON**.
3. Enter the exact SMTP details:
   - **Host:** `smtp.resend.com`
   - **Port:** `465`
   - **Username:** `resend`
   - **Password:** `<Your Resend API Key (re_...)>`
   - **Sender name:** `Shashi Gopal Health Care`
   - **Sender email:** `noreply@CLIENT_VERIFIED_DOMAIN`
4. Save changes.

---

## 4. Configure Supabase Auth URLs, Password Policy & Rate Limits

### A. URL Configuration (**Authentication → URL Configuration**)
- **Site URL:**
  - Local testing: `http://localhost:3001`
  - Production: `https://CLIENT_VERIFIED_DOMAIN` (replace with the actual production domain once live)
- **Additional Redirect URLs (Allowlist):**
  - `http://localhost:3001/admin/auth/callback`
  - `https://CLIENT_VERIFIED_DOMAIN/admin/auth/callback`

### B. Password Policy (**Authentication → Providers → Email**)
- Set **Minimum password length** to `12` (matching the `/admin/reset-password` validation).
- Keep **Allow new users to sign up** **Disabled** so public visitors cannot self-register.

### C. Rate Limits (**Authentication → Rate Limits**)
- Configure conservative limits for **Email sent** (e.g., `2–5` per hour per project/email as appropriate for your admin team) alongside the application's built-in rate limiter in `src/app/api/admin/forgot-password/route.ts`.

---

## 5. Branded Password Reset Email Template

Go to **Supabase Dashboard → Authentication → Email Templates → Reset Password**.

- **Subject:** `Reset Your Admin Password — Shashi Gopal Health Care`
- **Message Body (HTML):**

> **Before saving:** Replace `https://CLIENT_VERIFIED_DOMAIN/images/logo.png` with the publicly accessible HTTPS URL of the official Shashi Gopal Health Care logo once deployed (emails cannot load `http://localhost:3001` images in external inboxes).
>
> This template uses `{{ .SiteURL }}/admin/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/admin/reset-password` so recovery links work reliably even when opened in a different browser or on a mobile device.

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Reset Your Admin Password</title>
  </head>
  <body style="margin:0;padding:0;background-color:#FAF8F5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#243746;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FAF8F5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#FFFFFF;border:1px solid #E6E0EA;border-radius:6px;overflow:hidden;">
            <!-- Header Accent -->
            <tr>
              <td style="height:4px;background-color:#602D91;font-size:0;line-height:0;">&nbsp;</td>
            </tr>

            <!-- Logo & Brand -->
            <tr>
              <td align="center" style="padding:32px 32px 16px 32px;">
                <img
                  src="https://CLIENT_VERIFIED_DOMAIN/images/logo.png"
                  alt="Shashi Gopal Health Care"
                  width="68"
                  height="68"
                  style="display:block;border:0;outline:none;text-decoration:none;width:68px;height:68px;"
                />
                <p style="margin:14px 0 0 0;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;color:#602D91;">
                  Shashi Gopal Health Care
                </p>
              </td>
            </tr>

            <!-- Body -->
            <tr>
              <td style="padding:8px 32px 28px 32px;">
                <h1 style="margin:0 0 12px 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;font-weight:600;line-height:1.3;color:#243746;text-align:center;">
                  Reset Your Admin Password
                </h1>
                <p style="margin:0 0 24px 0;font-size:15px;line-height:1.6;color:#4B5563;text-align:center;">
                  We received a request to reset the password for your Shashi Gopal Health Care Admin CMS account. Click the button below to choose a new password.
                </p>

                <!-- CTA Button -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td align="center" style="padding:4px 0 24px 0;">
                      <a
                        href="{{ .SiteURL }}/admin/auth/callback?token_hash={{ .TokenHash }}&type=recovery&next=/admin/reset-password"
                        target="_blank"
                        rel="noopener noreferrer"
                        style="display:inline-block;background-color:#602D91;color:#FAF8F5;font-size:15px;font-weight:600;text-decoration:none;padding:13px 28px;border-radius:4px;"
                      >
                        Reset Password
                      </a>
                    </td>
                  </tr>
                </table>

                <!-- Security Notice -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#FAF8F5;border:1px solid #EAE4EF;border-radius:4px;">
                  <tr>
                    <td style="padding:14px 16px;font-size:13px;line-height:1.55;color:#4B5563;">
                      <strong style="color:#243746;">Security Notice:</strong> This recovery link expires shortly and can only be used once. If you did not request a password reset, you can safely ignore this email — your password will remain unchanged.
                    </td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td style="border-top:1px solid #EAE4EF;background-color:#FAF8F5;padding:18px 32px;text-align:center;">
                <p style="margin:0;font-size:12px;line-height:1.5;color:#6B7280;">
                  Shashi Gopal Health Care · Bilaspur, Chhattisgarh, India
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>
```

---

## 6. Environment Variables

Set `NEXT_PUBLIC_SITE_URL` in `.env.local` (and in your production hosting provider):
- **Local:** `NEXT_PUBLIC_SITE_URL=http://localhost:3001`
- **Production:** `NEXT_PUBLIC_SITE_URL=https://CLIENT_VERIFIED_DOMAIN`

---

## 7. Testing Instructions

### Local Testing (`http://localhost:3001`)
1. Ensure `NEXT_PUBLIC_SITE_URL=http://localhost:3001` is set in `.env.local`.
2. Start the dev server: `npx next dev -p 3001`.
3. Visit `http://localhost:3001/admin/login` and click **Forgot Password?**.
4. Test an unregistered email: confirm the generic message appears and no user existence is leaked.
5. Test an active admin email (once Resend SMTP + Supabase URL settings are configured):
   - Open the email link (also test opening it in a second/incognito browser to verify cross-device `token_hash` support).
   - Verify you land on `/admin/reset-password`, test password mismatch and `< 12` character rejection, then set a strong 12+ character password.
   - Verify redirect to `/admin/login?reset=success`, sign in with the new password, and confirm the old password is rejected.
6. Test `/admin/reset-password` directly without a recovery session: confirm the invalid/expired link screen appears.
7. Test an inactive `public.profiles` user (`is_active = FALSE`): confirm recovery is blocked and dashboard access is denied.

### Production Testing
1. Set `NEXT_PUBLIC_SITE_URL=https://CLIENT_VERIFIED_DOMAIN` in your hosting environment.
2. Update Supabase **Site URL** and **Redirect URLs** to `https://CLIENT_VERIFIED_DOMAIN`.
3. Update the logo `src` in the Supabase email template to `https://CLIENT_VERIFIED_DOMAIN/images/logo.png`.
4. Repeat the end-to-end recovery check with an authorized admin inbox.

---

## 8. Client Handover Checklist

- [ ] Client domain verified in Resend (SPF, DKIM, DMARC green)
- [ ] Resend click/open tracking disabled for auth domain
- [ ] Resend API key created and entered into Supabase Custom SMTP (`smtp.resend.com:465`)
- [ ] Supabase Site URL & Redirect URLs updated to production domain
- [ ] Supabase Reset Password HTML template applied with production HTTPS logo URL
- [ ] Supabase minimum password length set to `12` and public signups disabled
- [ ] `NEXT_PUBLIC_SITE_URL` set in production environment
- [ ] End-to-end password reset verified on desktop and mobile
