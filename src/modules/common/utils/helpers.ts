/** @format */

// export const cleanupFiles = async (filePaths: string[]) => {
//     await Promise.allSettled(
//         filePaths.map(async path => {
//             try {
//                 await fs.unlink(path)
//             } catch (err) {
//                 console.error(`Cleanup failed for ${path}:`, err)
//                 throw err
//             }
//         })
//     )
// }

export const extractPublicIdFromUrl = (secureUrl: string) => {
    const matches = secureUrl.match(/upload\/(?:v\d+\/)?([^\.]+)/)

    if (!matches || matches.length < 2) {
        throw new Error("Invalid Cloudinary URL format")
    }

    return matches[1]
}

export function addDays(baseDate: Date, months: number): string {
    const days = months * 30
    const result = new Date(baseDate)
    result.setDate(result.getDate() + days)

    // Format YYYY-MM-DD
    const year = result.getFullYear()
    const month = String(result.getMonth() + 1).padStart(2, "0") // Months are 0-based
    const day = String(result.getDate()).padStart(2, "0")

    return `${day}/${month}/${year}`
}

export function generateSimpleCode(length: number = 8): string {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
    let code = ""

    for (let i = 0; i < length; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length))
    }

    return code
}
