# AI Features API Reference

Complete technical documentation for all AI endpoints and the service layer.

---

## 📋 Table of Contents
1. [Service Layer Functions](#service-layer-functions)
2. [API Endpoints](#api-endpoints)
3. [Type Definitions](#type-definitions)
4. [Error Handling](#error-handling)
5. [Examples](#examples)

---

## Service Layer Functions

### Location: `src/lib/ai.ts`

All AI logic is centralized in the service layer. API routes call these functions.

---

### 1. `generateGigDescription(keywords: string[])`

**Description**: Generates a professional gig description from keywords.

**Parameters**:
- `keywords` (string[]): Array of keywords (3-10 recommended)

**Returns**: Promise<string>

**Response**:
```json
{
  "description": "I will provide a professional gig description...",
  "wordCount": 245
}
```

**Implementation**:
```typescript
const description = await generateGigDescription([
  "React", "Portfolio", "Responsive", "Modern", "E-commerce"
]);
```

**Fallback**: OpenAI → Google Gemini

---

### 2. `matchFreelancers(projectDescription: string, freelancers: any[])`

**Description**: Matches freelancers to a project using AI ranking.

**Parameters**:
- `projectDescription` (string): Detailed project description
- `freelancers` (array): Array of freelancer objects with skills, rating, etc.

**Returns**: Promise<FreelancerMatch[]>

**Response**:
```json
{
  "matches": [
    {
      "id": "freelancer-id",
      "name": "John Developer",
      "username": "johndoe",
      "matchScore": 95,
      "reasoning": "Excellent React experience with 50+ projects...",
      "skills": ["React", "Node.js", "MongoDB", "Docker"]
    }
  ]
}
```

**Implementation**:
```typescript
const matches = await matchFreelancers(
  "Build e-commerce React app with Stripe integration",
  freelancerList
);
```

**Fallback**: OpenAI → Google Gemini

---

### 3. `improveWriting(text: string, mode: WritingMode, onChunk: (chunk: string) => void)`

**Description**: Improves text using streaming with selectable modes.

**Parameters**:
- `text` (string): Text to improve
- `mode` ('improve' | 'summarize' | 'code' | 'grammar' | 'expand')
- `onChunk` (callback): Called for each streamed chunk

**Returns**: Promise<string> (complete improved text)

**Modes**:
- `improve`: Enhance clarity and professionalism
- `summarize`: Condense to key points (2-3 sentences)
- `code`: Code review and best practices
- `grammar`: Fix errors and polish
- `expand`: Add detail and examples (2-3x longer)

**Implementation**:
```typescript
await improveWriting(
  "I need a website for my business",
  "improve",
  (chunk) => {
    // Update UI with each chunk
    setResult(prev => prev + chunk);
  }
);
```

**Fallback**: OpenAI → Google Gemini

---

### 4. `reviewQuality(content: string, contentType: 'description' | 'code' | 'message')`

**Description**: Reviews content quality and provides feedback.

**Parameters**:
- `content` (string): Content to review
- `contentType` ('description' | 'code' | 'message')

**Returns**: Promise<QualityReviewResult>

**Response**:
```json
{
  "isApproved": true,
  "score": 87,
  "issues": [
    {
      "category": "missing-section",
      "severity": "warning",
      "message": "Consider adding a call-to-action statement"
    }
  ],
  "suggestions": [
    "Add more specific details about your delivery process",
    "Include information about revision limits"
  ]
}
```

**Implementation**:
```typescript
const review = await reviewQuality(
  "Your gig description text...",
  "description"
);
```

**Fallback**: OpenAI → Google Gemini

---

### 5. `streamAIResponse(prompt: string, onChunk: (chunk: string) => void, onComplete: (text: string) => void)`

**Description**: Generic streaming function for custom AI prompts. (Internal use)

**Parameters**:
- `prompt` (string): OpenAI prompt
- `onChunk` (callback): Called for each streamed chunk
- `onComplete` (callback): Called when streaming completes

**Returns**: Promise<string>

**Implementation**:
```typescript
await streamAIResponse(
  "Your custom prompt here...",
  (chunk) => console.log(chunk),
  (complete) => console.log("Done:", complete)
);
```

---

### 6. GeminiClient Class

**Description**: Wrapper for Google Generative AI API.

**Methods**:
```typescript
class GeminiClient {
  constructor(apiKey: string)
  
  // Generate response (non-streaming)
  async generateResponse(prompt: string): Promise<string>
  
  // Stream response in chunks
  async streamResponse(
    prompt: string,
    onChunk: (chunk: string) => void
  ): Promise<string>
}
```

**Usage**:
```typescript
const gemini = new GeminiClient(process.env.GOOGLE_GEMINI_API_KEY);
const response = await gemini.generateResponse(prompt);
```

---

## API Endpoints

### Base URL
```
http://localhost:3001/api/ai
```

---

### 1. POST `/api/ai/generate-description`

**Description**: Generate a gig description from keywords.

**Authentication**: Required (NextAuth session)

**Request**:
```json
{
  "keywords": ["React", "Website", "E-commerce"]
}
```

**Response** (200 OK):
```json
{
  "description": "I will build a responsive React website..."
}
```

**Error Response** (401/500):
```json
{
  "error": "Error message"
}
```

**Example**:
```typescript
const response = await fetch("/api/ai/generate-description", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    keywords: ["React", "Node.js", "MongoDB"]
  })
});
const { description } = await response.json();
```

---

### 2. POST `/api/ai/writing-assistant`

**Description**: Improve text with streaming response.

**Authentication**: Required (NextAuth session)

**Request**:
```json
{
  "text": "Your text to improve...",
  "mode": "improve"
}
```

**Modes**: `improve` | `summarize` | `code` | `grammar` | `expand`

**Response** (Server-Sent Events stream):
```
data: {"chunk":"improved "}
data: {"chunk":"text "}
data: {"complete":true,"text":"complete improved text"}
```

**Setup Streaming Listener**:
```typescript
const response = await fetch("/api/ai/writing-assistant", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    text: "Your text...",
    mode: "improve"
  })
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value);
  const lines = chunk.split("\n");
  
  for (const line of lines) {
    if (line.startsWith("data: ")) {
      const data = JSON.parse(line.slice(6));
      if (data.chunk) {
        // Update UI with chunk
        setResult(prev => prev + data.chunk);
      }
      if (data.complete) {
        // Streaming complete
        setResult(data.text);
      }
    }
  }
}
```

---

### 3. POST `/api/ai/review-quality`

**Description**: Review content quality and get feedback.

**Authentication**: Required (NextAuth session)

**Request**:
```json
{
  "content": "Your content to review...",
  "contentType": "description"
}
```

**Content Types**: `description` | `code` | `message`

**Response** (200 OK):
```json
{
  "isApproved": true,
  "score": 87,
  "issues": [
    {
      "category": "clarity",
      "severity": "info",
      "message": "Add more specific details"
    }
  ],
  "suggestions": [
    "Be more specific about delivery timeline"
  ]
}
```

**Example**:
```typescript
const response = await fetch("/api/ai/review-quality", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    content: "Your gig description...",
    contentType: "description"
  })
});
const review = await response.json();
// review.isApproved, review.score, review.issues, review.suggestions
```

---

### 4. POST `/api/ai/match-freelancers`

**Description**: Find matching freelancers for a project.

**Authentication**: Required (NextAuth session)

**Request**:
```json
{
  "projectDescription": "I need a React developer for e-commerce site..."
}
```

**Response** (200 OK):
```json
{
  "matches": [
    {
      "id": "user-id",
      "name": "John Developer",
      "username": "johndoe",
      "matchScore": 95,
      "reasoning": "Excellent React and e-commerce experience...",
      "skills": ["React", "Node.js", "MongoDB"],
      "user": {
        "id": "...",
        "name": "...",
        "profileImage": "url",
        "bio": "...",
        "averageRating": 4.8,
        "_count": {
          "gigs": 5,
          "ordersAsFreelancer": 12
        }
      }
    }
  ]
}
```

**Example**:
```typescript
const response = await fetch("/api/ai/match-freelancers", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    projectDescription: "Build React e-commerce site with Stripe..."
  })
});
const { matches } = await response.json();
// Display matches with scores and profiles
```

---

### 5. POST `/api/ai/stream`

**Description**: Generic streaming endpoint for SSE responses.

**Authentication**: Required

**Request**:
```json
{
  "prompt": "Your custom prompt..."
}
```

**Response**: Server-Sent Events stream

**Usage**: Used internally by the service layer.

---

## Type Definitions

### WritingAssistantMode
```typescript
type WritingAssistantMode = 
  | "improve"      // Enhance clarity and professionalism
  | "summarize"    // Condense to key points
  | "code"         // Code review and best practices
  | "grammar"      // Fix errors and polish
  | "expand";      // Add detail and examples
```

### FreelancerMatch
```typescript
interface FreelancerMatch {
  id: string;
  name: string;
  username: string;
  matchScore: number;        // 0-100
  reasoning: string;         // Why they match
  skills: string[];          // Relevant skills
  user?: {
    id: string;
    name: string | null;
    profileImage: string | null;
    bio: string | null;
    averageRating: number;
    _count: {
      gigs: number;
      ordersAsFreelancer: number;
    };
  };
}
```

### QualityReviewResult
```typescript
interface QualityReviewResult {
  isApproved: boolean;       // Ready to submit?
  score: number;             // 0-100
  issues: Array<{
    category: string;        // Type of issue
    severity: "critical" | "warning" | "info";
    message: string;         // Description
  }>;
  suggestions: string[];     // Actionable improvements
}
```

---

## Error Handling

### Common HTTP Status Codes

**200 OK**
- Request successful
- Response includes requested data

**400 Bad Request**
- Invalid input (missing fields, wrong format)
- Validation failed

**401 Unauthorized**
- No session/authentication required
- User not logged in

**500 Internal Server Error**
- API error
- Fallback mechanism triggered but also failed

### Error Response Format
```json
{
  "error": "Error message describing what went wrong"
}
```

### Automatic Fallback
```
Request → OpenAI
  ↓ (fails or rate limited)
  → Google Gemini
    ↓ (succeeds)
    → Return response
```

---

## Examples

### Example 1: Generate Gig Description

```typescript
// Frontend component
const [description, setDescription] = useState("");
const [loading, setLoading] = useState(false);

const generateDescription = async () => {
  setLoading(true);
  try {
    const response = await fetch("/api/ai/generate-description", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        keywords: ["React", "Website", "E-commerce"]
      })
    });
    
    if (!response.ok) throw new Error("Failed to generate");
    const { description } = await response.json();
    setDescription(description);
  } catch (error) {
    console.error("Error:", error);
  } finally {
    setLoading(false);
  }
};
```

---

### Example 2: Stream Writing Improvement

```typescript
const improveText = async () => {
  const response = await fetch("/api/ai/writing-assistant", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      text: "need website for startup",
      mode: "improve"
    })
  });

  if (!response.body) return;
  
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let result = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const chunk = decoder.decode(value);
      const lines = chunk.split("\n");

      for (const line of lines) {
        if (line.startsWith("data: ")) {
          const data = JSON.parse(line.slice(6));
          if (data.chunk) {
            result += data.chunk;
            setStreamingText(result);  // Update UI in real-time
          }
          if (data.complete) {
            result = data.text;
            setStreamingText(result);  // Final text
          }
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
};
```

---

### Example 3: Review Quality

```typescript
const reviewContent = async () => {
  const response = await fetch("/api/ai/review-quality", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      content: "Build responsive website",
      contentType: "description"
    })
  });

  const review = await response.json();
  
  if (review.isApproved) {
    console.log("✓ Ready to submit! Score:", review.score);
  } else {
    console.log("Issues found:");
    review.issues.forEach(issue => {
      console.log(`- [${issue.severity}] ${issue.message}`);
    });
  }
};
```

---

### Example 4: Match Freelancers

```typescript
const findMatches = async () => {
  const response = await fetch("/api/ai/match-freelancers", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      projectDescription: `
        Build a React e-commerce platform with:
        - Product catalog
        - Shopping cart
        - Stripe payment
        - Admin dashboard
        Timeline: 4 weeks
      `
    })
  });

  const { matches } = await response.json();
  
  matches.forEach(match => {
    console.log(`${match.name}: ${match.matchScore}% match`);
    console.log(`Reason: ${match.reasoning}`);
    console.log(`Skills: ${match.skills.join(", ")}`);
  });
};
```

---

## Rate Limiting

All endpoints implement rate limiting:
- **Default**: 100 requests per hour per user
- **Streaming**: No rate limit (but monitor for abuse)

Rate limit headers:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1234567890
```

---

## Authentication

All AI endpoints require valid NextAuth session:

```typescript
// Session validation in API routes
const session = await getServerSession(authOptions);
if (!session) {
  return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
}
```

---

## Monitoring & Logging

All API calls are logged for:
- Monitoring usage patterns
- Debugging errors
- Cost tracking
- Performance analysis

Logs include:
- Timestamp
- User ID
- Feature used
- Input tokens
- Output tokens
- Response time
- Success/error status

---

## Cost Estimation

**Typical costs** (as of 2024):
- GPT-4: ~$0.03 per 1K input tokens, $0.06 per 1K output tokens
- Gemini: ~$0.0005 per 1K tokens (significantly cheaper)

**Example**:
- Single gig description: ~$0.01-0.05
- Writing improvement: ~$0.02-0.10
- Quality review: ~$0.01-0.03
- Freelancer matching: ~$0.05-0.15

---

## Support & Issues

For API issues:
1. Check error response message
2. Verify authentication/session
3. Check API status
4. Review logs in admin dashboard
5. Contact support with issue details

---

**API Version**: 1.0.0  
**Last Updated**: 2024
