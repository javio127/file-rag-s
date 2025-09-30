# AI Knowledge Assistant

A Next.js application that provides AI-powered question answering using OpenAI's Responses API and vector store retrieval.

## Features

- 🤖 AI-powered question answering using OpenAI's Responses API
- 🔍 Vector store retrieval for context-aware responses
- 💬 Beautiful chat interface built with shadcn/ui components
- ⚡ Real-time responses with loading states
- 📱 Responsive design for all devices

## Setup

### 1. Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
OPENAI_VECTOR_STORE_ID=your_vector_store_id_here

# Next.js Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## How It Works

1. **User Input**: Users enter questions through the chat interface
2. **API Processing**: The `/api/ask` route processes the question
3. **Vector Search**: OpenAI's Responses API queries your vector store for relevant context
4. **AI Synthesis**: The API generates answers using both the question and retrieved context
5. **Response Display**: Answers are displayed in the chat interface

## API Endpoint

### POST `/api/ask`

Sends a question to the OpenAI Responses API with vector store retrieval.

**Request Body:**
```json
{
  "question": "Your question here"
}
```

**Response:**
```json
{
  "answer": "AI-generated answer based on vector store context",
  "question": "Your original question"
}
```

## Technologies Used

- **Next.js 15** - React framework
- **TypeScript** - Type safety
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **OpenAI SDK** - AI integration
- **Lucide React** - Icons

## Configuration

The app uses OpenAI's Responses API with the following configuration:

- **Model**: `gpt-4.1-mini` (cost-efficient option)
- **Tool**: `file_search` with your vector store ID
- **Tool Choice**: `auto` (automatically decides when to use retrieval)

## Customization

You can customize the application by:

- Modifying the UI components in `src/components/QAChat.tsx`
- Adjusting the API logic in `src/app/api/ask/route.ts`
- Changing the OpenAI model or parameters
- Adding additional features like conversation history persistence

## Troubleshooting

### Common Issues

1. **API Key Not Set**: Ensure `OPENAI_API_KEY` is set in your `.env.local` file
2. **Vector Store ID Missing**: Make sure `VECTOR_STORE_ID` is configured
3. **Dependency Conflicts**: If you encounter Zod version conflicts, use `--legacy-peer-deps` when installing

### Error Messages

- "OpenAI API key not configured" - Check your `.env.local` file
- "Vector store ID not configured" - Verify your vector store ID
- "Failed to process question" - Check your OpenAI API key and vector store access