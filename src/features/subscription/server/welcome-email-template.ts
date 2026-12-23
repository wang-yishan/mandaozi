export type WelcomeEmailProps = {
  email: string;
  appName?: string;
  siteUrl?: string;
};

const EMAIL_ASSET_BASE_URL = "https://mandaozi.com";

export function WelcomeEmailTemplate({
  email,
  appName = "Mandaozi",
  siteUrl = "https://mandaozi.com",
}: WelcomeEmailProps) {
  const safeSiteUrl = siteUrl.replace(/\/$/, "");

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="X-UA-Compatible" content="IE=edge">
  <title>Subscription Confirmation | ${appName}</title>
</head>

<body style="
  margin:0;
  padding:0;
  background-color:#f1f0f8;
  font-family:Arial, Helvetica, sans-serif;
  -webkit-text-size-adjust:100%;
  -ms-text-size-adjust:100%;
">

  <!-- EMAIL WRAPPER -->
  <table
    role="presentation"
    width="100%"
    border="0"
    cellspacing="0"
    cellpadding="0"
    style="background-color:#f1f0f8;"
  >
    <tr>
      <td align="center" style="padding:32px 12px;">

        <!-- MAIN CONTAINER -->
        <table
          role="presentation"
          width="600"
          border="0"
          cellspacing="0"
          cellpadding="0"
          style="
            width:100%;
            max-width:600px;
            background-color:#ffffff;
            border-radius:16px;
            overflow:hidden;
          "
        >

          <!-- ================= HEADER ================= -->

          <tr>
            <td style="padding:0; line-height:0;">
              <img
                src="${EMAIL_ASSET_BASE_URL}/email-header-short.png"
                alt="${appName} - Learn, Play, Connect"
                width="600"
                style="
                  display:block;
                  width:100%;
                  max-width:600px;
                  height:auto;
                  border:0;
                  border-radius:16px 16px 0 0;
                "
              >
            </td>
          </tr>

          <!-- ================= CONTENT ================= -->

          <tr>
            <td style="padding:32px 28px;">

              <!-- EMAIL CATEGORY -->
              <p style="
                margin:0 0 12px;
                font-size:11px;
                font-weight:bold;
                letter-spacing:2px;
                color:#6544d8;
                text-transform:uppercase;
              ">
                Subscription Confirmation
              </p>

              <!-- GREETING -->
              <h1 style="
                margin:0 0 16px;
                font-size:25px;
                line-height:1.4;
                font-weight:700;
                color:#211b38;
                word-break:break-word;
              ">
                Halo, ${email}
              </h1>

              <!-- ACCENT LINE -->
              <table
                role="presentation"
                border="0"
                cellspacing="0"
                cellpadding="0"
              >
                <tr>
                  <td
                    width="48"
                    height="4"
                    style="
                      width:48px;
                      height:4px;
                      background-color:#6544d8;
                      border-radius:4px;
                      font-size:0;
                      line-height:0;
                    "
                  >
                    &nbsp;
                  </td>
                </tr>
              </table>

              <!-- MESSAGE -->
              <p style="
                margin:20px 0 0;
                font-size:16px;
                line-height:1.75;
                color:#494459;
              ">
                Terima kasih telah bergabung dalam daftar
                pembaruan <strong>${appName}</strong>.
              </p>

              <p style="
                margin:12px 0 0;
                font-size:16px;
                line-height:1.75;
                color:#494459;
              ">
                Kamu akan menerima informasi terbaru seputar
                materi belajar Mandarin, fitur baru, dan
                penawaran kelas ${appName}.
              </p>

              <!-- CTA BUTTON -->
              <table
                role="presentation"
                border="0"
                cellspacing="0"
                cellpadding="0"
                align="center"
                style="margin:28px auto 0;"
              >
                <tr>
                  <td
                    align="center"
                    bgcolor="#5135d8"
                    style="
                      background-color:#5135d8;
                      border-radius:30px;
                      mso-padding-alt:16px 36px;
                    "
                  >
                    <a
                      href="${safeSiteUrl}"
                      target="_blank"
                      style="
                        display:inline-block;
                        padding:16px 36px;
                        font-size:15px;
                        font-weight:bold;
                        color:#ffffff;
                        text-decoration:none;
                        border-radius:30px;
                      "
                    >
                      Buka ${appName} &rarr;
                    </a>
                  </td>
                </tr>
              </table>

              <!-- SECURITY NOTE -->
              <p style="
                margin:26px 0 0;
                font-size:12px;
                line-height:1.7;
                color:#817b91;
                text-align:center;
              ">
                Jika kamu merasa tidak mendaftar untuk
                menerima pembaruan ini, abaikan email ini.
              </p>

            </td>
          </tr>

          <!-- ================= FOOTER ================= -->

          <tr>
            <td style="
              padding:0;
              line-height:0;
              border-top:1px solid #e9e4f5;
            ">
              <img
                src="${EMAIL_ASSET_BASE_URL}/email-footer.png"
                alt="${appName} - Learn, Play, Connect"
                width="600"
                style="
                  display:block;
                  width:100%;
                  max-width:600px;
                  height:auto;
                  border:0;
                  border-radius:0 0 16px 16px;
                "
              >
            </td>
          </tr>

        </table>

        <!-- COPYRIGHT OUTSIDE CONTAINER -->
        <table
          role="presentation"
          width="600"
          border="0"
          cellspacing="0"
          cellpadding="0"
          style="width:100%; max-width:600px;"
        >
          <tr>
            <td align="center" style="padding:20px 12px;">

              <p style="
                margin:0;
                font-size:12px;
                line-height:1.6;
                color:#888298;
              ">
                &copy; 2026 ${appName}. All rights reserved.
              </p>

            </td>
          </tr>
        </table>

      </td>
    </tr>
  </table>

</body>
</html>`;
}
