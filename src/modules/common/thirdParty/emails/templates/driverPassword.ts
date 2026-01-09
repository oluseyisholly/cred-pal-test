/** @format */

import baseEmailTemplate from "./baseTemplate"

const driverPassword = (firstName: string, password: string) => `
<p>Hello ${firstName},</p>

<p>
Your login password is:
</p>

<div align="center" style="background-color:#e8e8f0;padding:1px;border-radius:10px;">
<p class="fw-bold text-center">${password}</p>
</div>
`

export default function driverPasswordEmail(subject: string, firstName: string, otp: string) {
    return baseEmailTemplate(subject, driverPassword(firstName, otp))
}
