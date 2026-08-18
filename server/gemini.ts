import { GoogleGenAI, Type } from '@google/genai';
import { Customer, AISummaryResult } from '../src/types/customer.ts';

let genAIClient: GoogleGenAI | null = null;

function getGenAI(): GoogleGenAI | null {
  if (genAIClient) return genAIClient;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }

  genAIClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  return genAIClient;
}

/**
 * Generates an executive AI lead summary based on customer profile, interactions, and notes.
 */
export async function generateCustomerSummary(customer: Customer): Promise<AISummaryResult> {
  const ai = getGenAI();

  if (ai) {
    try {
      const prompt = `Analyze the following customer lead profile and CRM interaction notes, then provide an actionable executive summary, deal health score, sentiment analysis, key takeaways, and recommended next sales actions.

Customer Profile:
- Name: ${customer.firstName} ${customer.lastName}
- Company: ${customer.company}
- Email: ${customer.email}
- Phone: ${customer.phone || 'N/A'}
- Pipeline Status: ${customer.status}
- Account Created: ${customer.createdAt}
- Last Updated: ${customer.updatedAt}
- CRM Notes & Interactions:
"""${customer.notes || 'No interaction notes logged yet.'}"""

Provide a concise, high-impact business analysis tailored for sales executives and account managers.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an expert Enterprise Sales Strategist and CRM Lead Intelligence AI. Analyze lead data objectively, assess pipeline viability, identify potential objections or opportunities, and formulate specific, high-leverage next actions.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: 'A 2-3 sentence executive synthesis of the customer lead state and opportunity.',
              },
              sentiment: {
                type: Type.STRING,
                enum: ['Positive', 'Neutral', 'Needs Attention', 'High Value'],
                description: 'Lead engagement sentiment and classification.',
              },
              keyPoints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '3-4 key bullet points summarizing needs, blockers, budget, or timeline.',
              },
              recommendedNextActions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2-3 concrete, actionable next steps for the account manager.',
              },
              dealHealthScore: {
                type: Type.INTEGER,
                description: 'Estimated deal viability score between 0 and 100.',
              },
            },
            required: ['summary', 'sentiment', 'keyPoints', 'recommendedNextActions', 'dealHealthScore'],
          },
        },
      });

      const text = response.text?.trim();
      if (text) {
        const parsed = JSON.parse(text);
        return {
          summary: parsed.summary || 'Summary generated.',
          sentiment: parsed.sentiment || 'Positive',
          keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
          recommendedNextActions: Array.isArray(parsed.recommendedNextActions) ? parsed.recommendedNextActions : [],
          dealHealthScore: typeof parsed.dealHealthScore === 'number' ? Math.min(100, Math.max(0, parsed.dealHealthScore)) : 75,
          generatedAt: new Date().toISOString(),
        };
      }
    } catch (err) {
      console.warn('Gemini API call failed or encountered error, using intelligent fallback:', (err as Error).message);
    }
  }

  // Intelligent Rule-Based Fallback Synthesis (when GEMINI_API_KEY is not yet populated or offline)
  const statusScores: Record<string, number> = {
    Won: 98,
    Proposal: 85,
    Qualified: 72,
    Contacted: 55,
    New: 40,
    Lost: 15,
  };

  const sentimentMap: Record<string, AISummaryResult['sentiment']> = {
    Won: 'High Value',
    Proposal: 'High Value',
    Qualified: 'Positive',
    Contacted: 'Neutral',
    New: 'Neutral',
    Lost: 'Needs Attention',
  };

  const baseScore = statusScores[customer.status] || 50;
  const notesLengthBonus = customer.notes.length > 50 ? 5 : 0;
  const finalScore = Math.min(100, baseScore + notesLengthBonus);

  return {
    summary: `${customer.firstName} ${customer.lastName} from ${customer.company} is currently in the "${customer.status}" stage. ${
      customer.notes
        ? `Recent activity notes indicate active dialogue with focus on operational requirements.`
        : 'Initial contact made with preliminary information gathered.'
    }`,
    sentiment: sentimentMap[customer.status] || 'Positive',
    keyPoints: [
      `Lead stage: ${customer.status} for ${customer.company}`,
      customer.notes ? `Context: ${customer.notes.slice(0, 100)}${customer.notes.length > 100 ? '...' : ''}` : 'Pending detailed requirements gathering',
      `Primary communication channel: ${customer.email}`,
    ],
    recommendedNextActions: [
      customer.status === 'New' ? 'Conduct discovery call to qualify budget and decision criteria.'
        : customer.status === 'Contacted' ? 'Follow up with customized product demo and deck.'
        : customer.status === 'Qualified' ? 'Prepare tailored proposal and schedule technical deep-dive.'
        : customer.status === 'Proposal' ? 'Check in with economic buyer on contract terms and sign-off.'
        : customer.status === 'Won' ? 'Handover account to Customer Success team for onboarding.'
        : 'Re-engage lead in 60-90 days with recent feature release notes.',
      'Log latest customer meeting notes and set next CRM follow-up task.',
    ],
    dealHealthScore: finalScore,
    generatedAt: new Date().toISOString(),
  };
}
