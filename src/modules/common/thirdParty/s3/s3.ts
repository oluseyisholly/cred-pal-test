/** @format */

import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3"
import { configs } from "../../utils/config"
import { UploadFile } from "../../../../types"
import { catchError, createReference } from "../../utils"

class S3Service {
    private static s3 = new S3Client({
        credentials: {
            accessKeyId: configs.S3_ACCESS_KEY.trim(),
            secretAccessKey: configs.S3_ACCESS_SECRET.trim(),
        },
        apiVersion: "v3",
        region: configs.S3_REGION,
    })

    static async upload(file: UploadFile, key: string) {
        const params = {
            Bucket: configs.S3_BUCKET_NAME,
            Key: createReference(key),
            Body: file.data,
            ContentType: file.mimetype,
        }
        const command = new PutObjectCommand(params)
        await this.s3.send(command).catch(() => {
            throw catchError("Error uploading file", 500)
        })
        return { url: `${configs.S3_UPLOAD_BASE}/${params.Key}` }
    }
}

export default S3Service
