# AI Features - Technical Architecture

## System Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                      CLIENT LAYER (React)                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─────────────────────┐  ┌──────────────────────┐              │
│  │ Gig Description     │  │ Writing Assistant    │              │
│  │ Generator Component │  │ Modal Component      │              │
│  │                     │  │                      │              │
│  │ - Keyword input     │  │ - 5 modes selector   │              │
│  │ - Generate btn      │  │ - Streaming display  │              │
│  │ - Copy-to-clipboard │  │ - Apply changes      │              │
│  │ - Loading states    │  │ - Copy button        │              │
│  └─────────────────────┘  └──────────────────────┘              │
│                                                                   │
│  ┌──────────────────────┐  ┌──────────────────────┐             │
│  │ Quality Reviewer     │  │ Freelancer Matcher   │             │
│  │ Modal Component      │  │ Component            │             │
│  │                      │  │                      │             │
│  │ - Content input      │  │ - Project description│             │
│  │ - Type selector      │  │ - Match cards        │             │
│  │ - Score display      │  │ - Freelancer profiles│             │
│  │ - Issues/suggestions │  │ - Profile links      │             │
│  └──────────────────────┘  └──────────────────────┘             │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                          ↓ HTTP/JSON
┌─────────────────────────────────────────────────────────────────┐
│                    API LAYER (Next.js Routes)                   │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  /api/ai/generate-description      (POST)                       │
│  - Body: { keywords: string[] }                                 │
│  - Response: { description: string }                            │
│                                                                   │
│  /api/ai/writing-assistant         (POST + SSE Stream)         │
│  - Body: { text: string, mode: WritingMode }                   │
│  - Response: EventStream with chunks                           │
│                                                                   │
│  /api/ai/review-quality            (POST)                      │
│  - Body: { content: string, contentType: Type }                │
│  - Response: { score, isApproved, issues, suggestions }        │
│                                                                   │
│  /api/ai/match-freelancers         (POST + Database)           │
│  - Body: { projectDescription: string }                        │
│  - Response: { matches: FreelancerMatch[] }                    │
│                                                                   │
│  /api/ai/stream                    (POST + SSE)                │
│  - Generic streaming endpoint                                   │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
           ↓ Auth Check          ↓ Input Validation
┌─────────────────────────────────────────────────────────────────┐
│               SERVICE LAYER (src/lib/ai.ts)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌────────────────────────────────────────────────────┐         │
│  │ generateGigDescription(keywords)                   │         │
│  │  - Create GPT-4 prompt from keywords              │         │
│  │  - Call OpenAI API                                │         │
│  │  - Return: Professional description               │         │
│  └────────────────────────────────────────────────────┘         │
│                                                                   │
│  ┌────────────────────────────────────────────────────┐         │
│  │ improveWriting(text, mode, onChunk)                │         │
│  │  - Map mode to specific prompt                    │         │
│  │  - Stream from OpenAI with chunks                 │         │
│  │  - Call onChunk callback per chunk                │         │
│  │  - Return: Complete improved text                 │         │
│  └────────────────────────────────────────────────────┘         │
│                                                                   │
│  ┌────────────────────────────────────────────────────┐         │
│  │ reviewQuality(content, contentType)                │         │
│  │  - Analyze based on content type                  │         │
│  │  - Generate score (0-100)                         │         │
│  │  - Identify issues with severity                  │         │
│  │  - Create suggestions                             │         │
│  │  - Return: QualityReviewResult                    │         │
│  └────────────────────────────────────────────────────┘         │
│                                                                   │
│  ┌────────────────────────────────────────────────────┐         │
│  │ matchFreelancers(projectDesc, freelancers)         │         │
│  │  - Format freelancer data                         │         │
│  │  - Create ranking prompt                          │         │
│  │  - Call OpenAI for match scores                   │         │
│  │  - Return: Sorted matches with reasoning          │         │
│  └────────────────────────────────────────────────────┘         │
│                                                                   │
│  ┌────────────────────────────────────────────────────┐         │
│  │ streamAIResponse(prompt, onChunk, onComplete)      │         │
│  │  - Generic streaming function                    │         │
│  │  - Used by improveWriting internally              │         │
│  └────────────────────────────────────────────────────┘         │
│                                                                   │
│  ┌────────────────────────────────────────────────────┐         │
│  │ GeminiClient                                       │         │
│  │  - Wrapper for Google Generative AI               │         │
│  │  - Used as fallback when OpenAI fails             │         │
│  │  - Implements generateResponse()                  │         │
│  │  - Implements streamResponse()                    │         │
│  └────────────────────────────────────────────────────┘         │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
           ↓ Fallback Chain
┌─────────────────────────────────────────────────────────────────┐
│                  EXTERNAL AI APIs                               │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌──────────────────────────────┐                              │
│  │ OpenAI (Primary)             │                              │
│  │ - Model: gpt-4              │                              │
│  │ - Streaming support         │                              │
│  │ - Higher quality responses  │                              │
│  └──────────────────────────────┘                              │
│           ↓ (fails/unavailable)                                │
│  ┌──────────────────────────────┐                              │
│  │ Google Gemini (Fallback)      │                              │
│  │ - Model: gemini-pro          │                              │
│  │ - Streaming support         │                              │
│  │ - Cost-effective             │                              │
│  └──────────────────────────────┘                              │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│              DATA LAYER (Database Queries)                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                   │
│  matchFreelancers endpoint queries:                             │
│  - SELECT users with gigs                                      │
│  - Including skills, ratings, stats                            │
│  - For AI matching against project description                │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagrams

### 1. Gig Description Generation Flow

```
User Input                API Call              AI Processing        Response
(keywords)                  ↓                         ↓                  ↓
  ↓                                                                       
Input keywords  →  /api/ai/generate-description  →  generateGigDesc   →  Return
["React", ...]     { keywords }          (OpenAI)   description       description
                                              ↓
                                          (fails)
                                              ↓
                                        GeminiClient
                                              ↓
                                        (succeeds)
                                              ↓
                                          Return
                                        description
```

### 2. Writing Assistant Streaming Flow

```
User Text           API Call              Stream Setup        Chunks Streamed
Input mode            ↓                       ↓                     ↓
  ↓                                                                   
Input text  →  /api/ai/writing-assistant  →  OpenAI.stream   →  data: {chunk: ""}
Mode: improve { text, mode }       +         data: {chunk: ""}
                                     SSE      data: {chunk: ""}
                                   Headers    data: {complete: true, text: "..."}
                                     ↓
                                 (failures)
                                     ↓
                                GeminiClient
                                   .stream()
                                     ↓
                                Send chunks
```

### 3. Quality Review Flow

```
User Content          API Call              Validation         AI Analysis        Response
  ↓                     ↓                      ↓                    ↓                ↓

Content text →  /api/ai/review-quality  →  validateType  →  OpenAI analyze  →  Return
ContentType    { content, type }        (critical, ...)   score + issues    { score,
                                                                               issues,
                                                                               approved }
                                                             ↓
                                                          (fails)
                                                             ↓
                                                       GeminiClient
                                                             ↓
                                                          analyze
```

### 4. Freelancer Matching Flow

```
Project Description    API Call              Query DB           AI Ranking        Response
  ↓                      ↓                       ↓                   ↓               ↓

Description  →  /api/ai/match-freelancers  →  SELECT users  →  OpenAI rank  →  Return
"I need React"  { projectDesc }          with gigs        matches with   [
  ...                                    Get: skills,      scores &       {
                                         ratings,stats      reasoning      match,
                                         profiles                          score,
                                                                          reason...
                                                          ↓              }
                                                       (fails)           ]
                                                          ↓
                                                    GeminiClient
                                                       .rank()
```

---

## Component Integration Points

### Create Gig Page (`/create-gig`)

```
CreateGigPage
├── Step 1: Overview
│   ├── Title input
│   ├── Category selector
│   ├── Description textarea
│   │
│   └── ✨ GigDescriptionGenerator
│       ├── Keywords input
│       ├── Generate button
│       └── Output display
│           └── onDescriptionGenerated → update form state
│
├── Step 2: Pricing
│   ├── Price input
│   └── Delivery days
│
└── Step 3: Media & Tags
    ├── Image uploader
    └── Tags input
```

### Order Detail Page (`/orders/[id]`)

```
OrderDetailPage
├── Success banner
├── Gig overview
├── Timeline
├── Actions (Accept/Deliver/Complete)
│
├── ✨ Writing Assistant (if ACTIVE/DELIVERED)
│   ├── Toggle button
│   └── WritingAssistantModal
│       ├── Mode selector (5 options)
│       ├── Text input
│       └── Streaming result with copy button
│
├── Review section
│   ├── Rating stars
│   └── Comment textarea
│
├── Order info
├── Client card
└── Freelancer card
```

---

## Request/Response Flow

### Complete Request Lifecycle

```
1. CLIENT SENDS REQUEST
   Browser → fetch("/api/ai/generate-description", {
     method: "POST",
     body: JSON.stringify({ keywords: [...] })
   })

2. NEXTAUTH VALIDATION
   Middleware checks session
   ↓ No session → 401 Unauthorized
   ↓ Has session → Continue

3. INPUT VALIDATION
   Zod schema validates request body
   ↓ Invalid → 400 Bad Request
   ↓ Valid → Continue

4. SERVICE LAYER CALL
   API route calls generateGigDescription()
   Service formats prompt for OpenAI

5. PRIMARY AI PROVIDER
   OpenAI API call with gpt-4 model
   ↓ Success → Get response
   ↓ Fail → Next step

6. FALLBACK MECHANISM
   If OpenAI fails:
   ├── Log error
   ├── Initialize GeminiClient
   └── Call Gemini API
       ↓ Success → Get response
       ↓ Fail → Error response

7. RESPONSE FORMATTING
   Convert AI response to JSON format
   Add metadata (timestamp, tokens, etc.)

8. SEND TO CLIENT
   Return NextResponse.json(data)
   Client receives and updates UI
```

---

## Error Handling Architecture

```
                      Request
                        ↓
                   ┌─────────────┐
                   │ OpenAI Call │
                   └─────────────┘
                        ↓
              ┌─────────┴──────────┐
              ↓                    ↓
            Pass              Fail/Error
              ↓                    ↓
          Return             Log Error
         Response                 ↓
                            ┌──────────────┐
                            │ Gemini Call  │
                            └──────────────┘
                                  ↓
                        ┌─────────┴──────────┐
                        ↓                    ↓
                      Pass              Fail/Error
                        ↓                    ↓
                    Return             User Error
                   Response            Response
```

---

## Type System Architecture

```
External Types (from database/prisma)
├── User
├── Gig
├── Order
└── Freelancer

Custom AI Types (src/types/profile.ts)
├── WritingAssistantMode
│   └── "improve" | "summarize" | "code" | "grammar" | "expand"
├── FreelancerMatch
│   ├── id, name, username
│   ├── matchScore (0-100)
│   ├── reasoning, skills
│   └── user (with stats)
├── QualityReviewResult
│   ├── isApproved (boolean)
│   ├── score (0-100)
│   ├── issues[] (with severity)
│   └── suggestions[]
└── AIResponse types
    ├── GenerateDescriptionResponse
    ├── ReviewQualityResponse
    └── MatchFreelancersResponse

Component Props Types
├── GigDescriptionGeneratorProps
├── WritingAssistantModalProps
├── QualityReviewerModalProps
└── FreelancerMatcherProps
```

---

## Environment & Configuration

```
.env (Production Environment)
├── OPENAI_API_KEY          → OpenAI authentication
├── GOOGLE_GEMINI_API_KEY   → Google Gemini authentication
├── DATABASE_URL            → Database connection
├── NEXTAUTH_SECRET         → NextAuth security
├── NEXTAUTH_URL            → NextAuth callback URL
└── Other variables         → Existing app config

Development (.env.local)
├── Same as .env but with dev credentials
└── May include additional debug flags
```

---

## Deployment Architecture

```
Development
├── Local machine
├── npm run dev on port 3001
└── Mock/test API keys

Staging
├── Staging server
├── npm run build + npm start
├── Test API keys
└── Full feature testing

Production
├── Production server (Vercel/Node.js)
├── npm run build + npm start
├── Real API keys
└── Monitoring & logging enabled
```

---

## Performance Characteristics

### Response Times
```
Endpoint                    Avg Time    Max Time    Fallback
─────────────────────────────────────────────────────────────
generate-description        2-4s        8s          +1-2s
writing-assistant (stream)  1-8s        20s         +2-5s
review-quality              2-4s        8s          +1-2s
match-freelancers          4-6s        15s          +2-3s
```

### Throughput
```
Concurrent Users    QPS      Latency Impact
─────────────────────────────────────────
1-10               1-10      <500ms
10-50              10-50     <1s
50-100             50-100    1-2s
100+               100+      2-5s+
```

### Cost per Request
```
Feature                OpenAI Cost    Gemini Cost    Typical
─────────────────────────────────────────────────────────────
generate-description   $0.01-0.05     $0.001-0.005   $0.02
writing-assistant      $0.02-0.10     $0.002-0.01    $0.05
review-quality         $0.01-0.03     $0.001-0.003   $0.015
match-freelancers      $0.05-0.15     $0.005-0.015   $0.08
```

---

## Security Architecture

```
                        User Request
                            ↓
                    ┌───────────────────┐
                    │ NextAuth Check    │
                    │ (session valid?)  │
                    └─────────┬─────────┘
                              ↓
                    ┌─────────────────────┐
                    │ Request Validation  │
                    │ (Zod schema)        │
                    └─────────┬───────────┘
                              ↓
                    ┌─────────────────────┐
                    │ Rate Limit Check    │
                    │ (100 req/hour)      │
                    └─────────┬───────────┘
                              ↓
                    ┌─────────────────────┐
                    │ Safe API Call       │
                    │ (env var keys)      │
                    └─────────┬───────────┘
                              ↓
                    ┌─────────────────────┐
                    │ Response Sanitize   │
                    │ (remove sensitive)  │
                    └─────────┬───────────┘
                              ↓
                        User Response
```

---

## Monitoring & Logging Architecture

```
Request Flow Log
├── Timestamp (when)
├── User ID (who)
├── Endpoint (what)
├── Input tokens (how much input)
├── Output tokens (how much output)
├── Response time (how long)
├── Success/Error (outcome)
└── Error details (if failed)

Analytics Dashboard
├── Usage statistics
│   ├── Feature usage count
│   ├── Peak hours
│   └── User distribution
├── Performance metrics
│   ├── Avg response time
│   ├── P95 latency
│   └── Error rate
├── Cost tracking
│   ├── Cost per feature
│   ├── Total spend
│   └── Forecasted costs
└── Quality metrics
    ├── User satisfaction
    ├── Fallback frequency
    └── Retry rates
```

---

## Future Architecture Improvements

```
Current
├── Direct OpenAI/Gemini calls
└── No caching

v2 (Caching)
├── Redis cache layer
├── Cache frequent requests
└── Reduce API calls & costs

v3 (Queue System)
├── Job queue for high-load
├── Async processing
└── Better reliability

v4 (Custom Models)
├── Fine-tuned models
├── Domain-specific training
└── Better accuracy

v5 (Multi-Provider)
├── Load balancing
├── Provider selection
└── Cost optimization
```

---

## Conclusion

The AI features architecture is:
- ✅ **Modular**: Easy to extend and maintain
- ✅ **Resilient**: Fallback mechanisms built-in
- ✅ **Secure**: Auth and validation at every layer
- ✅ **Scalable**: Ready for production load
- ✅ **Observable**: Logging and monitoring ready
