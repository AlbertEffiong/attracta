import {
  GetObjectCommand,
  PutObjectCommand,
  S3Client
} from "@aws-sdk/client-s3";

export function requireS3() {
  const config = {
    endpoint: process.env.S3_ENDPOINT,
    region: process.env.S3_REGION,
    bucket: process.env.S3_BUCKET,
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY
  };
  const missing = Object.entries(config)
    .filter(([, value]) => !value)
    .map(([key]) => key);
  if (missing.length) {
    throw new Error(`Missing S3 env vars: ${missing.join(", ")}`);
  }
  return config;
}

export function createS3(config) {
  return new S3Client({
    endpoint: config.endpoint,
    region: config.region,
    credentials: {
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey
    },
    forcePathStyle: true
  });
}

export function publicBase(endpoint, bucket) {
  if (process.env.S3_PUBLIC_BASE) {
    return process.env.S3_PUBLIC_BASE.replace(/\/$/, "");
  }
  return (
    endpoint.replace(/\/s3\/?$/, "").replace(/\/$/, "") +
    `/object/public/${bucket}`
  );
}

export async function putObject({ key, body, contentType, cacheControl }) {
  const config = requireS3();
  const client = createS3(config);
  await client.send(
    new PutObjectCommand({
      Bucket: config.bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      ...(cacheControl ? { CacheControl: cacheControl } : {})
    })
  );
  return { key, config };
}

export async function getObjectBytes(key) {
  const config = requireS3();
  const client = createS3(config);
  const response = await client.send(
    new GetObjectCommand({ Bucket: config.bucket, Key: key })
  );
  const bytes = await response.Body.transformToByteArray();
  return {
    bytes,
    contentType: response.ContentType || "application/octet-stream",
    contentLength: response.ContentLength || bytes.byteLength
  };
}
