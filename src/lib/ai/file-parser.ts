import mammoth from "mammoth";
import { extractText as extractPdfText } from "unpdf";


const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  // Text file
  "text/plain",

  // Word document
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

  // PDF
  "application/pdf",

];

export async function extractTextFromFile(
  file: File
): Promise<string> {

  //validate file size
  if (file.size > MAX_FILE_SIZE) {
    throw new Error("File size must be less than 10MB.");
  }

  //validate file type
  if (!ALLOWED_TYPES.includes(file.type)) {
    throw new Error("Unsupported file format.");
  }

  try{

  // TXT file
  if (file.type === "text/plain") {
    const text = await file.text();

     if (!text.trim()) {
        throw new Error("The uploaded file contains no readable text.");
      }

      return text;
  }

   //convert file to Buffer
  const buffer = Buffer.from(await file.arrayBuffer());


  // DOCX file
  if (file.type ===
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  ) {  
    const result = await mammoth.extractRawText({ buffer });
     if (!result.value.trim()) {
        throw new Error("The document contains no readable text.");
      }
    return result.value;
  }

  // PDF file
  if (file.type === "application/pdf") {
      const result = await extractPdfText(
         new Uint8Array(buffer),
      { mergePages: true }
      );
       if (!result.text.trim()) {
        throw new Error(
          "No readable text found in PDF. It may be scanned or empty."
        );
      }
      return result.text;
    } 

      throw new Error("Unable to process this file.");
  }catch(error){
     console.error("File extraction error:", error);

       if (error instanceof Error && error.message.startsWith("The document")) {
      throw error;
    }

    if (
      error instanceof Error &&
      error.message.startsWith("No readable text")
    ) {
      throw error;
    }

    if (
      error instanceof Error &&
      error.message.startsWith("The uploaded file")
    ) {
      throw error;
    }

    throw new Error(
      "Unable to read this file. Please upload a valid PDF, DOCX or TXT file."
    );
  }

   // Images require multimodal processing with Gemini
  // if (
  //   ["image/png", "image/jpeg", "image/webp"].includes(file.type)
  // ) {
  //   throw new Error(
  //     "Images require Gemini multimodal processing instead of text extraction."
  //   );
 // }

}
