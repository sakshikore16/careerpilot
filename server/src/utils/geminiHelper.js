import dotenv from 'dotenv';

dotenv.config();

const API_KEY = process.env.GEMINI_API_KEY;

const GEMINI_MODELS = [
  'gemini-3.5-flash',
  'gemini-2.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-flash-latest',
  'gemini-2.0-flash',
  'gemini-2.0-flash-lite'
];

const parseGeminiError = (status, body) => {
  try {
    const parsed = JSON.parse(body);
    return parsed?.error?.message || body;
  } catch {
    return body;
  }
};

const parseJsonResponse = (textResponse) => {
  let cleanText = textResponse.trim();
  if (cleanText.startsWith('```json')) cleanText = cleanText.slice(7);
  if (cleanText.startsWith('```')) cleanText = cleanText.slice(3);
  if (cleanText.endsWith('```')) cleanText = cleanText.slice(0, -3);
  return JSON.parse(cleanText.trim());
};

/**
 * Call Gemini with model fallback. Throws on failure (no silent mock when API key exists).
 */
const queryGemini = async (prompt) => {
  if (!API_KEY) {
    throw new Error('Gemini API key is not configured. Add GEMINI_API_KEY to server/.env');
  }

  const payload = {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: { responseMimeType: 'application/json', temperature: 0.7 }
  };

  let lastError = null;

  for (const model of GEMINI_MODELS) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorDetails = await response.text();
        const message = parseGeminiError(response.status, errorDetails);
        lastError = new Error(message);

        // Continue to other models on transient issues, not-found (404), model-specific rate limits (429), or server errors (5xx)
        if (
          response.status === 404 ||
          response.status === 429 ||
          response.status === 500 ||
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504
        ) {
          console.warn(`Gemini model ${model} returned status ${response.status}. Trying next model...`);
          continue;
        }
        throw lastError;
      }

      const data = await response.json();
      const textResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (!textResponse) throw new Error('Gemini returned an empty response.');
      return parseJsonResponse(textResponse);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError || new Error('All Gemini models failed. Please try again shortly.');
};

export const analyzeResumeProfile = async (profileData) => {
  const resumeSection = profileData.resumeText
    ? `\nPrimary Resume PDF (${profileData.resumeName || 'Uploaded'} — ${profileData.resumeType || 'General'}):\n${profileData.resumeText}`
    : '\nNo resume PDF text extracted. Score based on profile fields only — encourage uploading a PDF.';

  const prompt = `You are an expert ATS resume reviewer. Analyze THIS specific candidate — do not use generic scores.

Candidate Profile:
- Name: ${profileData.name}
- Skills: ${profileData.skills?.join(', ') || 'None'}
- Bio: ${profileData.bio || 'None'}
- College: ${profileData.college || 'None'}
- Degree: ${profileData.degree || 'None'}
- Graduation Year: ${profileData.graduationYear || 'Not set'}
${resumeSection}

Score strictly based on actual content quality, metrics in bullet points, ATS formatting, skills match, and completeness.
Different resumes MUST get different scores. Quote real weak lines from the resume text when available.

Return ONLY valid JSON:
{
  "score": number,
  "summary": "string",
  "weakBulletPoints": [{ "original": "string", "improvement": "string" }],
  "recommendedSkills": ["string"],
  "atsSuggestions": ["string"]
}`;

  return queryGemini(prompt);
};

export const generateMockInterviewQuestions = async (company, role, difficulty) => {
  const prompt = `Generate 5 unique mock interview questions for:
- Company: ${company}
- Role: ${role}
- Difficulty: ${difficulty}

Questions must be specific to ${company} and ${role}, not generic templates.
Mix Technical, Behavioral, and HR types. Vary by difficulty.

Return ONLY valid JSON array:
[
  { "id": "q1", "questionText": "string", "questionType": "Technical|Behavioral|HR" }
]`;

  return queryGemini(prompt);
};

export const evaluateMockInterviewAnswers = async (company, role, questionsWithAnswers) => {
  const prompt = `Evaluate mock interview answers for ${role} at ${company}.

Answers:
${JSON.stringify(questionsWithAnswers, null, 2)}

Give honest, specific feedback per question. Score 1-5 per question. Overall score 0-100.

Return ONLY valid JSON:
{
  "score": number,
  "overallFeedback": "string",
  "questions": [
    {
      "questionText": "string",
      "questionType": "string",
      "userAnswer": "string",
      "feedback": "string",
      "rating": number
    }
  ]
}`;

  return queryGemini(prompt);
};

export const generateCareerRoadmap = async (targetRole, currentSkills, graduationYear) => {
  const prompt = `Create a personalized 12-week career roadmap for a student targeting: "${targetRole}".

Current skills: ${currentSkills?.join(', ') || 'Beginner'}
Graduation year: ${graduationYear || '2027'}

The roadmap MUST be unique to "${targetRole}" — use role-specific tools, projects, certifications, and learning paths.
Do NOT reuse generic software-engineer advice for unrelated roles (e.g. Data Analyst vs DevOps vs UI Designer need different content).

Return ONLY valid JSON:
{
  "targetRole": "${targetRole}",
  "timeline": [
    {
      "phaseTitle": "string",
      "duration": "string",
      "description": "string",
      "resources": [{ "resourceName": "string", "url": "string" }]
    }
  ],
  "recommendedSkills": ["string"],
  "recommendedProjects": ["string"],
  "recommendedCertifications": ["string"]
}`;

  return queryGemini(prompt);
};
