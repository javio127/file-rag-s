"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Send, MessageSquare } from "lucide-react";

interface Message {
  id: string;
  question: string;
  answer: string;
  timestamp: Date;
}

export default function QAChat() {
  const [question, setQuestion] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Client-side validation
    const trimmedQuestion = question.trim();
    if (!trimmedQuestion || isLoading) return;
    
    if (trimmedQuestion.length > 1000) {
      setError("Question is too long (max 1000 characters)");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: trimmedQuestion }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        
        // Handle specific error types
        if (response.status === 400) {
          if (errorData.details) {
            const validationErrors = errorData.details.map((err: any) => err.message).join(', ');
            throw new Error(`Validation error: ${validationErrors}`);
          }
          throw new Error(errorData.error || "Invalid input");
        }
        
        if (response.status === 401) {
          throw new Error("Authentication failed. Please check your API configuration.");
        }
        
        if (response.status === 429) {
          throw new Error("Rate limit exceeded. Please wait a moment and try again.");
        }
        
        throw new Error(errorData.error || "Failed to get answer");
      }

      const data = await response.json();
      
      const newMessage: Message = {
        id: Date.now().toString(),
        question: data.question,
        answer: data.answer,
        timestamp: new Date(data.timestamp || Date.now()),
      };

      setMessages(prev => [newMessage, ...prev]);
      setQuestion("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card className="border-0 shadow-lg">
          <CardHeader className="text-center pb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <MessageSquare className="h-8 w-8 text-blue-600" />
              <CardTitle className="text-3xl font-bold text-slate-800">
                AI Knowledge Assistant
              </CardTitle>
            </div>
            <p className="text-slate-600">
              Ask questions and get answers powered by your vector store
            </p>
          </CardHeader>
        </Card>

        {/* Question Form */}
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="question" className="text-sm font-medium text-slate-700">
                  Your Question
                </label>
                <Textarea
                  id="question"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask anything about your documents..."
                  className="min-h-[100px] resize-none"
                  disabled={isLoading}
                  maxLength={1000}
                />
                <div className="flex justify-between text-xs text-slate-500">
                  <span>Maximum 1000 characters</span>
                  <span className={question.length > 900 ? "text-orange-500" : ""}>
                    {question.length}/1000
                  </span>
                </div>
              </div>
              
              {error && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-md">
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              <Button 
                type="submit" 
                disabled={!question.trim() || isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Ask Question
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Messages */}
        {messages.length > 0 && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-slate-800">Recent Questions</h2>
            {messages.map((message) => (
              <Card key={message.id} className="border-0 shadow-lg">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg text-slate-800">
                    {message.question}
                  </CardTitle>
                  <p className="text-xs text-slate-500">
                    {message.timestamp.toLocaleString()}
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {message.answer}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {messages.length === 0 && !isLoading && (
          <Card className="border-0 shadow-lg">
            <CardContent className="p-12 text-center">
              <MessageSquare className="h-16 w-16 text-slate-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-slate-600 mb-2">
                Ready to help!
              </h3>
              <p className="text-slate-500">
                Ask your first question above to get started with AI-powered answers.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
