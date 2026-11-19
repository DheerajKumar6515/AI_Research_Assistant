export async function convertImageToBase64(file: File) {
  const buffer = Buffer.from(await file.arrayBuffer());

  return {
    base64:buffer.toString("base64"),
    mimeType:file.type,
  };
}