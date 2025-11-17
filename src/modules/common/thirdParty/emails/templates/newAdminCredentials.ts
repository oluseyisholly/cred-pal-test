/** @format */

import { IAdmin } from "../../../../../types"
import baseEmailTemplate from "./baseTemplate"

const welcomeMessage = (password: string, admin: IAdmin, agentCode?: string) => `
<p>
Hello ${admin.firstName} ${admin.lastName},
</p>

<p>Welcome to Ikoyi Lagoons Platform. Your admin account has been created successfully. Below are your login credentials:</p>

<div align="center" style="background-color:#ffffff;padding:20px;border-radius:10px;border:1px solid #e0e0e0;">
<p style="margin:10px 0;"><strong>Email:</strong> ${admin.email}</p>
<p style="margin:10px 0;"><strong>Password:</strong> ${password}</p>
${agentCode ? `<p style="margin:10px 0;"><strong>Agent Code:</strong> ${agentCode}</p>` : ''}
</div>

<p style="margin-top:20px;">Please keep these credentials safe and change your password after your first login.</p>
`

export default function newAdminCredentials(
    subject: string,
    password: string,
    admin: IAdmin,
    agentCode?: string
) {
    return baseEmailTemplate(subject, welcomeMessage(password, admin, agentCode))
}
