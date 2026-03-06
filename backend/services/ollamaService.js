/**
 * Ollama Service Layer — All AI Features
 *
 * Communicates with local Ollama instance (http://localhost:11434).
 * Model configurable via OLLAMA_MODEL env var (default: llama3).
 *
 * Exports 4 async functions:
 *   - analyzeUrgency(symptomsText)
 *   - routeToDepartment(symptomsText)
 *   - summarizeSymptoms(symptomsText)
 *   - suggestReply(queryContext)
 */

const OLLAMA_URL = process.env.OLLAMA_URL || 'http://localhost:11434';
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'llama3';
const IS_DEV = process.env.NODE_ENV === 'development';

// ─────────────────────────────────────────
// Helper: parseJsonFromOllama
// ─────────────────────────────────────────

/**
 * Attempts to parse JSON from Ollama's raw text response.
 * 1. Tries JSON.parse directly on the full string.
 * 2. Falls back to extracting the first {...} block via regex.
 * 3. Throws a descriptive error if both fail.
 */
function parseJsonFromOllama(responseText) {
  // Attempt 1: direct parse
  try {
    return JSON.parse(responseText.trim());
  } catch (_) {
    // continue to regex extraction
  }

  // Attempt 2: extract first JSON object block
  const match = responseText.match(/\{[\s\S]*?\}/);
  if (match) {
    try {
      return JSON.parse(match[0]);
    } catch (_) {
      // continue to error
    }
  }

  // Attempt 3: try extracting with greedy match for nested objects
  const greedyMatch = responseText.match(/\{[\s\S]*\}/);
  if (greedyMatch) {
    try {
      return JSON.parse(greedyMatch[0]);
    } catch (_) {
      // fall through
    }
  }

  throw {
    code: 'OLLAMA_PARSE_ERROR',
    message: `Failed to parse JSON from Ollama response: "${responseText.substring(0, 200)}"`,
  };
}

// ─────────────────────────────────────────
// Helper: callOllama
// ─────────────────────────────────────────

/**
 * Sends a prompt to Ollama's /api/generate endpoint.
 * Returns the raw response text string.
 */
async function callOllama(prompt) {
  const body = {
    model: OLLAMA_MODEL,
    prompt,
    stream: false,
    options: {
      temperature: 0.2,
      num_predict: 500,
    },
  };

  if (IS_DEV) {
    console.log(`\n[Ollama Request] Model: ${OLLAMA_MODEL}`);
    console.log(`[Ollama Prompt] ${prompt.substring(0, 150)}...`);
  }

  let response;
  try {
    response = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60000),
    });
  } catch (err) {
    throw {
      code: 'OLLAMA_ERROR',
      message: `Failed to connect to Ollama at ${OLLAMA_URL}: ${err.message}`,
    };
  }

  if (!response.ok) {
    const errText = await response.text().catch(() => 'Unknown error');
    throw {
      code: 'OLLAMA_ERROR',
      message: `Ollama returned HTTP ${response.status}: ${errText.substring(0, 200)}`,
    };
  }

  const data = await response.json();
  const text = data.response || '';

  if (IS_DEV) {
    console.log(`[Ollama Response] ${text.substring(0, 200)}`);
  }

  if (!text.trim()) {
    throw {
      code: 'OLLAMA_ERROR',
      message: 'Ollama returned an empty response.',
    };
  }

  return text;
}

// ─────────────────────────────────────────
// FUNCTION 1: analyzeUrgency
// ─────────────────────────────────────────

/**
 * Analyze patient symptoms and return urgency level.
 * @param {string} symptomsText - Raw symptom description
 * @returns {{ urgency: string, reasoning: string }}
 */
async function analyzeUrgency(symptomsText) {
  const prompt = `You are a medical triage assistant. Analyze the patient's symptoms and respond ONLY with a JSON object in this exact format:
{ "urgency": "Low|Medium|High|Critical", "reasoning": "one sentence explanation" }
Do not include any text outside the JSON. Do not use markdown code blocks.

Patient symptoms: "${symptomsText}"`;

  try {
    const text = await callOllama(prompt);
    const parsed = parseJsonFromOllama(text);

    // Validate urgency value
    const validUrgencies = ['Low', 'Medium', 'High', 'Critical'];
    if (!validUrgencies.includes(parsed.urgency)) {
      throw { code: 'OLLAMA_PARSE_ERROR', message: `Invalid urgency value: ${parsed.urgency}` };
    }

    return {
      urgency: parsed.urgency,
      reasoning: parsed.reasoning || 'No reasoning provided.',
    };
  } catch (err) {
    if (err.code === 'OLLAMA_PARSE_ERROR') {
      // Retry once with stricter prompt
      const retryPrompt = `Respond with ONLY valid JSON. No other text at all. No markdown.
Return exactly: {"urgency":"Low","reasoning":"..."}  or  {"urgency":"Medium","reasoning":"..."}  or  {"urgency":"High","reasoning":"..."}  or  {"urgency":"Critical","reasoning":"..."}

Patient symptoms: "${symptomsText}"

JSON response:`;

      try {
        const retryText = await callOllama(retryPrompt);
        const retryParsed = parseJsonFromOllama(retryText);
        const validUrgencies = ['Low', 'Medium', 'High', 'Critical'];
        if (!validUrgencies.includes(retryParsed.urgency)) {
          throw new Error('Invalid urgency on retry');
        }
        return {
          urgency: retryParsed.urgency,
          reasoning: retryParsed.reasoning || 'No reasoning provided.',
        };
      } catch (retryErr) {
        throw {
          code: 'OLLAMA_ERROR',
          message: `analyzeUrgency failed after retry: ${retryErr.message || retryErr}`,
        };
      }
    }
    throw err;
  }
}

// ─────────────────────────────────────────
// FUNCTION 2: routeToDepartment
// ─────────────────────────────────────────

/**
 * Route patient to the most appropriate hospital department.
 * @param {string} symptomsText - Raw symptom description
 * @returns {{ department: string, confidence: string }}
 */
async function routeToDepartment(symptomsText) {
  const prompt = `You are a hospital routing assistant. Based on the patient's symptoms, pick the single most appropriate hospital department.

Choose from: Cardiology, Neurology, General Medicine, Orthopedics, Psychiatry, Dermatology, ENT, Pediatrics, Emergency, Oncology, Gastroenterology, Pulmonology, Ophthalmology, Urology, Nephrology, Endocrinology, Rheumatology.

Respond ONLY with a JSON object in this exact format:
{ "department": "DepartmentName", "confidence": "high|medium|low" }
Do not include any text outside the JSON. No markdown code blocks.

Patient symptoms: "${symptomsText}"`;

  try {
    const text = await callOllama(prompt);
    const parsed = parseJsonFromOllama(text);

    return {
      department: parsed.department || 'General Medicine',
      confidence: ['high', 'medium', 'low'].includes(parsed.confidence) ? parsed.confidence : 'medium',
    };
  } catch (err) {
    if (err.code === 'OLLAMA_PARSE_ERROR') {
      // Retry
      const retryPrompt = `Respond with ONLY valid JSON. No other text. No markdown.
{"department":"<department name>","confidence":"high|medium|low"}

Patient symptoms: "${symptomsText}"

JSON:`;
      try {
        const retryText = await callOllama(retryPrompt);
        const retryParsed = parseJsonFromOllama(retryText);
        return {
          department: retryParsed.department || 'General Medicine',
          confidence: ['high', 'medium', 'low'].includes(retryParsed.confidence) ? retryParsed.confidence : 'medium',
        };
      } catch (retryErr) {
        throw {
          code: 'OLLAMA_ERROR',
          message: `routeToDepartment failed after retry: ${retryErr.message || retryErr}`,
        };
      }
    }
    throw err;
  }
}

// ─────────────────────────────────────────
// FUNCTION 3: summarizeSymptoms
// ─────────────────────────────────────────

/**
 * Condense messy patient text into a structured clinical summary.
 * @param {string} symptomsText - Raw patient free-text
 * @returns {{ summary: string, keySymptoms: string[], duration: string, severity: string }}
 */
async function summarizeSymptoms(symptomsText) {
  const prompt = `You are a clinical documentation assistant. The patient has described their symptoms in free text. Your job is to produce a clean, structured clinical summary for medical staff.

Respond ONLY with a JSON object in this exact format:
{
  "summary": "2-3 sentence clinical-style summary",
  "keySymptoms": ["symptom1", "symptom2", "symptom3"],
  "duration": "extracted or inferred duration, or 'unknown' if not mentioned",
  "severity": "patient-described severity, or 'not specified' if absent"
}
Do not include any text outside the JSON. No markdown code blocks.

Patient's raw description: "${symptomsText}"`;

  try {
    const text = await callOllama(prompt);
    const parsed = parseJsonFromOllama(text);

    return {
      summary: parsed.summary || 'Summary not available.',
      keySymptoms: Array.isArray(parsed.keySymptoms) ? parsed.keySymptoms : [],
      duration: parsed.duration || 'unknown',
      severity: parsed.severity || 'not specified',
    };
  } catch (err) {
    if (err.code === 'OLLAMA_PARSE_ERROR') {
      // Retry
      const retryPrompt = `Respond with ONLY valid JSON. No markdown. No extra text.
{"summary":"...","keySymptoms":["..."],"duration":"...","severity":"..."}

Patient text: "${symptomsText}"

JSON:`;
      try {
        const retryText = await callOllama(retryPrompt);
        const retryParsed = parseJsonFromOllama(retryText);
        return {
          summary: retryParsed.summary || 'Summary not available.',
          keySymptoms: Array.isArray(retryParsed.keySymptoms) ? retryParsed.keySymptoms : [],
          duration: retryParsed.duration || 'unknown',
          severity: retryParsed.severity || 'not specified',
        };
      } catch (retryErr) {
        throw {
          code: 'OLLAMA_ERROR',
          message: `summarizeSymptoms failed after retry: ${retryErr.message || retryErr}`,
        };
      }
    }
    throw err;
  }
}

// ─────────────────────────────────────────
// FUNCTION 4: suggestReply
// ─────────────────────────────────────────

/**
 * Draft a warm, professional reply for staff to review.
 * @param {{ symptoms: string, summary: string, urgency: string, department: string, patientName: string }} queryContext
 * @returns {{ suggestedReply: string }}
 */
async function suggestReply(queryContext) {
  const { symptoms, summary, urgency, department, patientName } = queryContext;

  const prompt = `You are a compassionate healthcare professional drafting a reply to a patient. Use the following context to write a warm, professional, medically appropriate message that a doctor or receptionist could review and send.

Patient Name: ${patientName || 'Patient'}
Symptoms: ${symptoms}
Clinical Summary: ${summary}
Urgency Level: ${urgency}
Assigned Department: ${department}

Write a reply directly addressing the patient. It should:
- Acknowledge their symptoms with empathy
- Mention the department they've been routed to
- Provide appropriate next steps based on urgency
- Be 3-5 sentences long
- Use plain, reassuring language

Write ONLY the reply text. Do not include any JSON, labels, or meta text.`;

  try {
    const text = await callOllama(prompt);

    // Clean up — remove any accidental quotes or labels
    let reply = text.trim();
    reply = reply.replace(/^["']|["']$/g, '');
    reply = reply.replace(/^(Reply|Response|Message|Dear Patient)[:\s]*/i, '');

    if (!reply || reply.length < 20) {
      throw {
        code: 'OLLAMA_ERROR',
        message: 'suggestReply returned an insufficient response.',
      };
    }

    return { suggestedReply: reply };
  } catch (err) {
    throw {
      code: err.code || 'OLLAMA_ERROR',
      message: `suggestReply failed: ${err.message || err}`,
    };
  }
}

// ─────────────────────────────────────────
// FUNCTION 5: chatWithPatient
// ─────────────────────────────────────────

/**
 * Handle general chat queries from the patient portal.
 * @param {string} currentMessage - The patient's latest message
 * @param {Array<{role: string, content: string}>} history - Previous messages
 * @returns {string} - AI response
 */
async function chatWithPatient(currentMessage, history = []) {
  let prompt = `You are a helpful, professional AI medical assistant for the MediCore healthcare portal. 
Answer the user's health questions safely and kindly.
IMPORTANT DISCLAIMER RULE: Always remind them briefly that you are an AI and they should consult doctors for real diagnosis.
Please keep responses concise and formatted well.

Conversation History:
`;
  history.forEach(msg => {
    let roleName = msg.role === 'assistant' ? 'AI ASSISTANT' : 'PATIENT';
    prompt += `${roleName}: ${msg.content}\n\n`;
  });
  prompt += `PATIENT: ${currentMessage}\n\nAI ASSISTANT:`;

  try {
    const text = await callOllama(prompt);
    return text.trim();
  } catch (err) {
    throw {
      code: err.code || 'OLLAMA_ERROR',
      message: `chatWithPatient failed: ${err.message || err}`,
    };
  }
}

// ─────────────────────────────────────────
// Exports
// ─────────────────────────────────────────

module.exports = {
  analyzeUrgency,
  routeToDepartment,
  summarizeSymptoms,
  suggestReply,
  chatWithPatient,
};
