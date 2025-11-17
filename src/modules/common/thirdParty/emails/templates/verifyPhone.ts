/** @format */

import baseEmailTemplate from "./baseTemplate"

const verificationMessage = (otp: string) => `
<p>
Welcome to Misau, here is your OTP:
</p>

<div align="center" style="background-color:#ffffff;padding:1px;border-radius:10px;">
<p class="fw-bold text-center">${otp}</p>
</div>
`

export default function verifyPhone(subject: string, otp: string) {
    return baseEmailTemplate(subject, verificationMessage(otp))
}
