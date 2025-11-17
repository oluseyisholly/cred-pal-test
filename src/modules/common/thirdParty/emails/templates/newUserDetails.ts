/** @format */

import { IUser } from "../../../../../types"
import baseEmailTemplate from "./baseTemplate"

const welcomeMessage = (password: string, investor: IUser) => `
<p>
Hello ${investor.firstName} ${investor.lastName},
</p>

<p>Welcome to Ikoyi Lagoons Platform. We're delighted to have you as a new investor. Below is your details to login to our platform</p>

<div align="center" style="background-color:#ffffff;padding:1px;border-radius:10px;">
<p>Email: ${investor.email}</p>
<p>Password: ${password}</p>
</div>
`

export default function newInvestorAdmin(
    subject: string,
    password: string,
    investor: IUser
) {
    return baseEmailTemplate(subject, welcomeMessage(password, investor))
}
