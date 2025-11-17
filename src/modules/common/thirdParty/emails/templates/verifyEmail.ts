/** @format */

import baseEmailTemplate from "./baseTemplate"

const verificationMessage = (otp: string, name: string) => `
<p>
Hello, ${name}, here is your OTP:
</p>

<div align="center" style="background-color:#ffffff;padding:1px;border-radius:10px;">
<p class="fw-bold text-center">${otp}</p>
</div>
`

export default function verifyEmail(
    subject: string,
    otp: string,
    name: string
) {
    return baseEmailTemplate(subject, verificationMessage(otp, name))
}
