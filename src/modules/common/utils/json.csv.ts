/** @format */

import { json2csv } from "json-2-csv"
import { Response } from "express"
import { catchError } from "."

/**
 * Utility to convert JSON data to CSV and return as binary data in Express.js
 */
class JsonToCsvUtility {
    /**
     * Converts JSON data to CSV and returns it as a binary Buffer
     * @param jsonData - Array of JSON objects to convert
     * @param fields - Array of field names or field configuration
     * @param options - Optional json2csv options
     * @returns Promise resolving to a binary Buffer containing CSV data
     */
    static async convertToCsvBuffer(
        jsonData: Array<Record<string, any>>
    ): Promise<Buffer> {
        try {
            if (!Array.isArray(jsonData) || jsonData.length === 0) {
                throw new Error("JSON data must be a non-empty array")
            }

            const csv = await json2csv(jsonData)
            return Buffer.from(csv, "utf-8") // Convert CSV string to binary Buffer
        } catch (error: any) {
            throw new Error(`Failed to convert JSON to CSV: ${error.message}`)
        }
    }

    static async sendCsvBinaryResponse(
        jsonData: Array<any>,
        fileName: string,
        res: Response
    ): Promise<void> {
        try {
            if (jsonData.length === 0) {
                throw catchError("No Data", 500)
            }
            const csvBuffer = await this.convertToCsvBuffer(jsonData)

            // Set headers for file download
            res.setHeader("Content-Type", "text/csv")
            res.setHeader(
                "Content-Disposition",
                `attachment; filename="${fileName}"`
            )
            res.setHeader("Access-Control-Expose-Headers", "Content-Disposition, Content-Length");
            res.send(csvBuffer)
        } catch (error: any) {
            res.status(500).json({
                error: `Failed to generate CSV: ${error.message}`,
            })
        }
    }
}

export default JsonToCsvUtility
