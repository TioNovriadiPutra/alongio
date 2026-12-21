export type OtpEmailPurpose = "verify-email" | "reset-password";

const OTP_EMAIL_COPY: Record<
  OtpEmailPurpose,
  {
    title: string;
    preheader: (code: string) => string;
    badge: string;
    headingHtml: string;
    description: string;
    codeLabel: string;
    securityNoteHtml: string;
    textIntro: string;
    textCodeLine: (code: string) => string;
    textSecurityNote: string;
    subject: (code: string) => string;
  }
> = {
  "verify-email": {
    title: "Verify your email — Alongio",
    preheader: (code) =>
      `Your Alongio verification code is ${code}. It expires in 10 minutes.`,
    badge: "Verify Email",
    headingHtml: "Verify your<br />email.",
    description:
      "Enter this six-digit code in Alongio to finish setting up your space.",
    codeLabel: "Verification Code",
    securityNoteHtml:
      "Didn&rsquo;t sign up for Alongio? You can safely ignore this email &mdash; no changes were made.",
    textIntro: "Verify your email — Alongio",
    textCodeLine: (code) => `Your 6-digit verification code is: ${code}`,
    textSecurityNote:
      "Didn't sign up for Alongio? You can safely ignore this email.",
    subject: (code) => `${code} is your Alongio verification code`,
  },
  "reset-password": {
    title: "Reset your password — Alongio",
    preheader: (code) =>
      `Your Alongio password reset code is ${code}. It expires in 10 minutes.`,
    badge: "Reset Password",
    headingHtml: "Reset your<br />password.",
    description: "Enter this six-digit code in Alongio to reset your password.",
    codeLabel: "Reset Code",
    securityNoteHtml:
      "Didn&rsquo;t request a password reset? You can safely ignore this email &mdash; your password won&rsquo;t change.",
    textIntro: "Reset your password — Alongio",
    textCodeLine: (code) => `Your 6-digit password reset code is: ${code}`,
    textSecurityNote:
      "Didn't request a password reset? You can safely ignore this email — your password won't change.",
    subject: (code) => `${code} is your Alongio password reset code`,
  },
};

export function renderOtpEmail(
  code: string,
  purpose: OtpEmailPurpose = "verify-email",
) {
  const cleanCode = code.replace(/\D/g, "").slice(0, 6);
  const copy = OTP_EMAIL_COPY[purpose];
  const digits = cleanCode.split("");

  const digitCells = digits
    .map(
      (digit, index) => `
        <td align="center" style="padding: 0 ${index === 5 ? "0" : "6px"} 0 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td
                align="center"
                valign="middle"
                width="44"
                height="54"
                style="
                  width: 44px;
                  height: 54px;
                  background-color: #FFFFFF;
                  border: 1.5px solid #29272B;
                  border-radius: 12px;
                  font-family: 'Space Grotesk', 'Helvetica Neue', Arial, sans-serif;
                  font-size: 24px;
                  font-weight: 700;
                  line-height: 54px;
                  color: #29272B;
                  text-align: center;
                "
              >
                ${digit}
              </td>
            </tr>
          </table>
        </td>
      `,
    )
    .join("");

  const html = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="color-scheme" content="light" />
    <meta name="supported-color-schemes" content="light" />
    <title>${copy.title}</title>
    <link
      href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Space+Grotesk:wght@600;700&display=swap"
      rel="stylesheet"
    />
  </head>
  <body
    style="
      margin: 0;
      padding: 0;
      background-color: #EFE6D8;
      font-family: 'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Arial, sans-serif;
      color: #29272B;
      -webkit-font-smoothing: antialiased;
    "
  >
    <!-- Preheader (muncul di preview notifikasi email) -->
    <div style="display: none; max-height: 0; overflow: hidden; opacity: 0;">
      ${copy.preheader(cleanCode)}
    </div>

    <table
      role="presentation"
      width="100%"
      cellpadding="0"
      cellspacing="0"
      border="0"
      style="background-color: #EFE6D8; padding: 32px 16px;"
    >
      <tr>
        <td align="center">
          <!-- Main Card -->
          <table
            role="presentation"
            width="100%"
            cellpadding="0"
            cellspacing="0"
            border="0"
            style="
              max-width: 460px;
              background-color: #F8F1E5;
              border: 1.5px solid #29272B;
              border-radius: 24px;
              overflow: hidden;
            "
          >
            <!-- Top Bauhaus Color Strip -->
            <tr>
              <td style="padding: 0; border-bottom: 1.5px solid #29272B;">
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td width="30%" height="12" style="background-color: #E88C9F; font-size: 0; line-height: 0;">&nbsp;</td>
                    <td width="25%" height="12" style="background-color: #F3D36B; font-size: 0; line-height: 0;">&nbsp;</td>
                    <td width="25%" height="12" style="background-color: #A6A3E3; font-size: 0; line-height: 0;">&nbsp;</td>
                    <td width="20%" height="12" style="background-color: #A1C5A1; font-size: 0; line-height: 0;">&nbsp;</td>
                  </tr>
                </table>
              </td>
            </tr>

            <!-- Body Content -->
            <tr>
              <td style="padding: 28px 24px 28px 24px;">
                <!-- Header: Geometric Brand Mark + Tag -->
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-bottom: 24px;">
                  <tr>
                    <td align="left" valign="middle">
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          <!-- Two-character geometric brand dots (couple motif) -->
                          <td
                            width="16"
                            height="16"
                            style="
                              width: 16px;
                              height: 16px;
                              background-color: #E88C9F;
                              border: 1.5px solid #29272B;
                              border-radius: 999px;
                              font-size: 0;
                              line-height: 0;
                            "
                          >&nbsp;</td>
                          <td width="4" style="font-size: 0;">&nbsp;</td>
                          <td
                            width="16"
                            height="16"
                            style="
                              width: 16px;
                              height: 16px;
                              background-color: #A6A3E3;
                              border: 1.5px solid #29272B;
                              border-radius: 6px;
                              font-size: 0;
                              line-height: 0;
                            "
                          >&nbsp;</td>
                          <td width="10" style="font-size: 0;">&nbsp;</td>
                          <td
                            style="
                              font-family: 'Space Grotesk', 'Helvetica Neue', Arial, sans-serif;
                              font-size: 18px;
                              font-weight: 700;
                              letter-spacing: -0.5px;
                              color: #29272B;
                            "
                          >
                            alongio
                          </td>
                        </tr>
                      </table>
                    </td>
                    <td align="right" valign="middle">
                      <span
                        style="
                          display: inline-block;
                          background-color: #F3D36B;
                          border: 1px solid #29272B;
                          border-radius: 999px;
                          padding: 4px 12px;
                          font-family: 'DM Sans', Arial, sans-serif;
                          font-size: 11px;
                          font-weight: 700;
                          letter-spacing: 0.6px;
                          text-transform: uppercase;
                          color: #29272B;
                        "
                      >
                        ${copy.badge}
                      </span>
                    </td>
                  </tr>
                </table>

                <!-- Heading (senada dengan VerifyEmail.tsx) -->
                <h1
                  style="
                    margin: 0 0 10px 0;
                    font-family: 'Space Grotesk', 'Helvetica Neue', Arial, sans-serif;
                    font-size: 32px;
                    font-weight: 700;
                    line-height: 1.12;
                    letter-spacing: -1px;
                    color: #29272B;
                  "
                >
                  ${copy.headingHtml}
                </h1>

                <p
                  style="
                    margin: 0 0 24px 0;
                    font-family: 'DM Sans', Arial, sans-serif;
                    font-size: 15px;
                    line-height: 1.5;
                    color: #70686A;
                  "
                >
                  ${copy.description}
                </p>

                <!-- OTP Lavender Container -->
                <table
                  role="presentation"
                  width="100%"
                  cellpadding="0"
                  cellspacing="0"
                  border="0"
                  style="
                    background-color: #DDD5F3;
                    border: 1.5px solid #29272B;
                    border-radius: 20px;
                    margin-bottom: 20px;
                  "
                >
                  <tr>
                    <td align="center" style="padding: 20px 14px 20px 14px;">
                      <p
                        style="
                          margin: 0 0 14px 0;
                          font-family: 'DM Sans', Arial, sans-serif;
                          font-size: 12px;
                          font-weight: 700;
                          letter-spacing: 0.8px;
                          text-transform: uppercase;
                          color: #29272B;
                        "
                      >
                        ${copy.codeLabel}
                      </p>

                      <!-- 6 Digit Boxes -->
                      <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                        <tr>
                          ${digitCells}
                        </tr>
                      </table>

                      <!-- Expiry Pill -->
                      <div style="margin-top: 16px;">
                        <span
                          style="
                            display: inline-block;
                            background-color: #F8F1E5;
                            border: 1px solid #29272B;
                            border-radius: 999px;
                            padding: 4px 12px;
                            font-family: 'DM Sans', Arial, sans-serif;
                            font-size: 12px;
                            font-weight: 500;
                            color: #29272B;
                          "
                        >
                          Expires in 10 minutes
                        </span>
                      </div>
                    </td>
                  </tr>
                </table>

                <!-- Security Note -->
                <p
                  style="
                    margin: 0;
                    font-family: 'DM Sans', Arial, sans-serif;
                    font-size: 13px;
                    line-height: 1.55;
                    color: #70686A;
                  "
                >
                  ${copy.securityNoteHtml}
                </p>
              </td>
            </tr>

            <!-- Footer -->
            <tr>
              <td
                style="
                  padding: 16px 24px;
                  background-color: #FFFFFF;
                  border-top: 1.5px solid #29272B;
                "
              >
                <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td
                      align="left"
                      style="
                        font-family: 'DM Sans', Arial, sans-serif;
                        font-size: 12px;
                        color: #70686A;
                      "
                    >
                      Alongio &middot; Organize everyday life together
                    </td>
                    <td align="right" style="font-size: 0;">
                      <span style="display:inline-block;width:8px;height:8px;background:#E88C9F;border-radius:999px;margin-left:4px;"></span>
                      <span style="display:inline-block;width:8px;height:8px;background:#F3D36B;border-radius:999px;margin-left:4px;"></span>
                      <span style="display:inline-block;width:8px;height:8px;background:#A1C5A1;border-radius:999px;margin-left:4px;"></span>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;

  const text = [
    copy.textIntro,
    "",
    copy.textCodeLine(cleanCode),
    "This code expires in 10 minutes.",
    "",
    copy.textSecurityNote,
  ].join("\n");

  return {
    subject: copy.subject(cleanCode),
    html,
    text,
  };
}
