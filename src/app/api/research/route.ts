import { NextRequest, NextResponse } from "next/server";
import { performResearch } from "@/lib/ai/research";
import { extractTextFromFile } from "@/lib/ai/file-parser";
import { convertImageToBase64 } from "@/lib/ai/image-parser";

// POST /api/research
export async function POST(request: NextRequest) {
  const allowedImageTypes = ["image/png", "image/jpeg", "image/webp"];
  const MAX_FILE_SIZE = 10 * 1024 * 1024;
  const MAX_QUERY_LENGTH = 2000;

  try {
    const formData = await request.formData();

    const query = formData.get("query");
    const searchWeb = formData.get("searchWeb") === "true";
    const file = formData.get("file");

    // 3. Check empty queries and maximum length.
    if (typeof query !== "string" || !query.trim()) {
      return Response.json(
        { success: false, message: "Please enter a research query." },
        { status: 400 },
      );
    }

    if (query.length > MAX_QUERY_LENGTH) {
      return NextResponse.json(
        { success: false, message: "Query must not exceed 2000 characters." },
        { status: 400 },
      );
    }

    if (file !== null && !(file instanceof File)) {
      return NextResponse.json(
        { success: false, message: "Invalid file upload." },
        { status: 400 },
      );
    }

    if (file instanceof File && file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { success: false, message: "File size must be less than 10MB." },
        { status: 413 },
      );
    }

    // 4. Check API key configuration.
    if (!process.env.GOOGLE_API_KEY) {
      throw new Error("GOOGLE_API_KEY is not configured.");
    }

    let fileText = "";
    let imageData:
      | {
          base64: string;
          mimeType: string;
        }
      | undefined = undefined;

    if (file instanceof File && file.size > 0) {
      if (file.type.startsWith("image/")) {
        if (!allowedImageTypes.includes(file.type)) {
          return NextResponse.json(
            {
              success: false,
              message:
                "Unsupported image format. Only PNG, JPG and WEBP are allowed.",
            },
            { status: 400 },
          );
        }

        imageData = await convertImageToBase64(file);
      } else {
        try {
          fileText = await extractTextFromFile(file);
        } catch (error) {
          console.error("File Processing Error:", error);
             return NextResponse.json(
        {
          success: false,
          message:
            error instanceof Error
              ? error.message
              : "Unable to read the uploaded file.",
        },
        { status: 400 }
      );
      
        }
      }
    }

    // 5. Execute LangChain research workflow.
    const research = await performResearch(
      query,
      searchWeb,
      fileText,
      imageData,
    );

    // 6. Return research result.
    return NextResponse.json({
      success: true,
      data: {
        answer: research.answer,
        sources: research.sources,
        searchQueries: research.searchQueries,
      },
    });

  } catch (error) {
    console.error("Research API Error:", error);
     const errorMessage = error instanceof Error ? error.message.toLowerCase() : "";

      //rate-limit errors
  if (
    errorMessage.includes("quota") ||
    errorMessage.includes("resource_exhausted") ||
    errorMessage.includes("too many requests") ||
    errorMessage.includes("429")
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "AI usage limit exceeded. Please try again later.",
      },
      { status: 429 }
    );
  }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to complete your research. Please try again.",
      },
      { status: 500 },
    );
  }
}
