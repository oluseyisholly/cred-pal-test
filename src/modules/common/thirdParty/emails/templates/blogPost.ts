/** @format */


import baseEmailTemplate from "./baseTemplate"

const investorSite = "https://monkfish-app-27ebq.ondigitalocean.app/home";

const blogPost = (title: string) => `
<p>
Dear Investor,
</p>

<p>There's a new read available for your eye</p>

<div align="center" style="background-color:#ffffff;padding:1px;border-radius:10px;">
${title}

<a href="${investorSite}" target="_blank" rel="noopener noreferrer">
  <button
    style="
      background-color: #1a73e8;
      color: white;
      border: none;
      padding: 10px 20px;
      font-size: 16px;
      border-radius: 8px;
      cursor: pointer;
      transition: background 0.3s;
    "
    onmouseover="this.style.backgroundColor='#155ab6'"
    onmouseout="this.style.backgroundColor='#1a73e8'"
  >
    Read More
  </button>
</a>

</div>
`

export default function newBlogPost(
    title: string,
) {
    return baseEmailTemplate(title, blogPost(title))
}
