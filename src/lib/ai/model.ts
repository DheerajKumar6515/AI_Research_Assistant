import {ChatGoogle } from "@langchain/google";

const modelConfig = {
  model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
  temperature: 0,
};

// Normal Gemini model - without Google Search
export const normalModel = new ChatGoogle(modelConfig);

// Gemini model - with Google Search
export const webSearchModel = new ChatGoogle(modelConfig).bindTools([
  {
    googleSearch: {},
  },
]);
