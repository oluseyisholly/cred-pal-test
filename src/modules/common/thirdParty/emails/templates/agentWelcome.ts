/** @format */

import baseEmailTemplate from "./baseTemplate"

const welcomeMessage = (name: string) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Prism</title>
  <style>
    body {
      font-family: "Helvetica Neue", Helvetica, Arial, sans-serif;
      background-color: #f7f8fa;
      color: #333;
      margin: 0;
      padding: 0;
    }
    .container {
      max-width: 600px;
      margin: 30px auto;
      background-color: #ffffff;
      border-radius: 10px;
      box-shadow: 0 3px 8px rgba(0, 0, 0, 0.05);
      overflow: hidden;
    }
    .header {
      background-color: #066;
      color: #ffffff;
      padding: 20px;
      text-align: center;
    }
    .header h1 {
      margin: 0;
      font-size: 24px;
    }
    .content {
      padding: 25px 30px;
      line-height: 1.6;
      font-size: 16px;
    }
    .content a {
      color: #2563eb;
      text-decoration: none;
    }
    .content a:hover {
      text-decoration: underline;
    }
    .cta {
      text-align: center;
      margin-top: 25px;
    }
    .cta a {
      background-color: #2563eb;
      color: #fff;
      padding: 12px 25px;
      border-radius: 6px;
      text-decoration: none;
      font-weight: bold;
    }
    .footer {
      background-color: #f2f4f7;
      padding: 15px;
      text-align: center;
      font-size: 14px;
      color: #666;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to Prism!</h1>
    </div>
    <div class="content">
      <p>Hi <strong>${name}</strong>,</p>

      <p>
        Welcome to <strong>Prism</strong> 🎉 We’re thrilled to have you join our network of trusted agents. 
        You now have access to powerful tools to help you list, manage, and close more deals.
      </p>

      <p>
        Before you get started, Please take a moment to review again our key policies which you have agreed to before signing up on the prism platform
      </p>

      <ul>
        <li><a href="https://docs.google.com/document/d/1Ni7it4lgWS7BfATpPIKBLObSbGolxyD4DJsqkW-wXiE/edit?usp=sharing" target="_blank">📘 Terms & Conditions</a></li>
        <li><a href="https://docs.google.com/document/d/1miEj_y4hb9x3sxqGXUNld3svyCjCbnDbfKSmvrfFEX8/edit?usp=sharing" target="_blank">🔒 Privacy Policy</a></li>
      </ul>

      <p>
        By continuing to use your account, you agree to these terms.
      </p>

      <p>Welcome aboard! 🚀<br>
      <strong>The Prism Team</strong></p>
    </div>
  </div>
</body>
</html>
`

export default function sendWelcomeEmail(
    subject: string,
    name: string
) {
    return baseEmailTemplate(subject, welcomeMessage(name))
}
