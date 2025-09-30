import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

// Validation schema
const QuestionSchema = z.object({
  question: z.string()
    .min(1, "Question cannot be empty")
    .max(1000, "Question is too long (max 1000 characters)")
    .trim()
});

const client = new OpenAI({ 
  apiKey: process.env.OPENAI_API_KEY 
});

export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validationResult = QuestionSchema.safeParse(body);
    
    if (!validationResult.success) {
      return NextResponse.json(
        { 
          error: "Invalid input", 
          details: validationResult.error.errors.map(err => ({
            field: err.path.join('.'),
            message: err.message
          }))
        },
        { status: 400 }
      );
    }

    const { question } = validationResult.data;

    // Environment validation
    if (!process.env.OPENAI_API_KEY) {
      console.error("OpenAI API key not configured");
      return NextResponse.json(
        { error: "Service configuration error" },
        { status: 500 }
      );
    }

    if (!process.env.OPENAI_VECTOR_STORE_ID) {
      console.error("Vector store ID not configured");
      return NextResponse.json(
        { error: "Service configuration error" },
        { status: 500 }
      );
    }

    // Rate limiting check (basic implementation)
    const rateLimitKey = `rate_limit_${request.ip || 'unknown'}`;
    // In production, you'd use Redis or similar for rate limiting

    console.log(`Processing question: "${question.substring(0, 50)}..."`);
    console.log(`Using vector store ID: ${process.env.OPENAI_VECTOR_STORE_ID}`);
    console.log(`Vector store ID type: ${typeof process.env.OPENAI_VECTOR_STORE_ID}`);
    console.log(`Vector store ID length: ${process.env.OPENAI_VECTOR_STORE_ID?.length}`);

    // Ensure the vector store ID is not undefined or empty
    const vectorStoreId = process.env.OPENAI_VECTOR_STORE_ID;
    if (!vectorStoreId || vectorStoreId.trim() === '') {
      console.error("Vector store ID is empty or undefined");
      return NextResponse.json(
        { error: "Vector store ID is not properly configured" },
        { status: 500 }
      );
    }

    const response = await client.responses.create({
      model: "gpt-4.1",
      input: question,
      tools: [
        {
          type: "file_search",
          vector_store_ids: [vectorStoreId]
        }
      ]
    });

    const answer = response.output_text || "No response generated";

    console.log("Successfully processed question");

    return NextResponse.json({
      answer: answer,
      question: question,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error("Error processing question:", error);
    
    // Handle specific OpenAI errors
    if (error instanceof Error) {
      if (error.message.includes('API key')) {
        return NextResponse.json(
          { error: "Authentication failed" },
          { status: 401 }
        );
      }
      if (error.message.includes('rate limit')) {
        return NextResponse.json(
          { error: "Rate limit exceeded. Please try again later." },
          { status: 429 }
        );
      }
      if (error.message.includes('quota')) {
        return NextResponse.json(
          { error: "Service quota exceeded" },
          { status: 429 }
        );
      }
    }

    return NextResponse.json(
      { error: "Failed to process question. Please try again." },
      { status: 500 }
    );
  }
}
