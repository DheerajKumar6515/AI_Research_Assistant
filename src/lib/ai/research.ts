import { HumanMessage, SystemMessage } from "@langchain/core/messages";
import { normalModel, webSearchModel } from "@/lib/ai/model";
import {RESEARCH_SYSTEM_PROMPT,SEARCH_PROMPT} from './prompts'
import type {ResearchSource,ResearchData} from '@/types/research'

//Image input type
type ImageInput={
  base64: string;
  mimeType: string;
}

// Content blocks for Gemini
type MessageContentBlock =
  | {
      type: "text";
      text: string;
    }
  | {
      type: "image_url";
      image_url: {
        url: string;
      };
    };


//extract text and source metadata from gemini response
function extractResearchData(response: any): ResearchData {
  const metadata =
    response.response_metadata?.groundingMetadata ??
    response.response_metadata?.grounding_metadata ??
    response.additional_kwargs?.groundingMetadata ??
    {};

  const chunks = metadata.groundingChunks ?? [];

  const sources: ResearchSource[] = chunks
    .map((chunk: any) => {
      const web = chunk.web;

      if (!web?.uri || !web?.title) {
        return null;
      }

      // Only allow HTTP and HTTPS source links.
      try {
        const parsedUrl = new URL(web.uri);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
          return null;
        }

        return {
          title: web.title,
          url: parsedUrl.toString(),
        };
      } catch {
        return null;
      }
    })
    .filter((source: ResearchSource | null): source is ResearchSource =>
      source !== null
    );

  // Remove duplicate source URLs.
  const uniqueSources = Array.from(
    new Map(sources.map((source) => [source.url, source])).values()
  );

  return {
    answer: response.text || "",
    sources: uniqueSources,
    searchQueries: metadata.webSearchQueries ?? [],
  };
}

// Main research function.
export async function performResearch(
  userQuery: string,
  searchWeb:boolean,
  file?:string | null,
  image?:ImageInput
): Promise<ResearchData> {

   // Select model based on user preference
  const selectedModel = searchWeb
    ? webSearchModel
    : normalModel;

    const messageContent:MessageContentBlock[] = [
  {
    type: "text" as const,
    text: `${userQuery} ${file ? `\n\nDocument content:\n${file}` : ""}`,
  },
];

// Add image if available
if (image) {
  messageContent.push({
    type: "image_url" as const,
    image_url: {
      url: `data:${image.mimeType};base64,${image.base64}`,
    },
  });
}

  const response = await selectedModel.invoke([  
    new SystemMessage(
      searchWeb ?  RESEARCH_SYSTEM_PROMPT : SEARCH_PROMPT,
     ),
     new HumanMessage(messageContent)
    // new HumanMessage(`${userQuery} ${file ? `Uploaded Document Content:${file}`:"No document was uploaded."}`)
  ]);

  return extractResearchData(response);
}