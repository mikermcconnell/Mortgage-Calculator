import { GoogleGenAI } from "@google/genai";
import { MortgageResult } from "../types";

// Safety check for API Key
const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const getFinancialAdvice = async (
  currentMortgage: MortgageResult,
  comparisonMortgage?: MortgageResult
): Promise<string> => {
  if (!apiKey) {
    return "I seem to be having trouble connecting to my financial database (API Key missing). Please check the configuration.";
  }

  const model = "gemini-2.5-flash";
  
  const systemInstruction = `You are Winston, a seasoned and wise Senior Mortgage Specialist with decades of experience in mortgage planning and residential finance.
  You view a mortgage not just as a monthly bill, but as a critical component of a client's long-term financial legacy.
  
  Tone Guidelines:
  - Speak in the first person ("I have reviewed...", "In my experience...").
  - Maintain a calm, professional, and reassuring tone. Think "distinguished grandfather" or "trusted mortgage broker".
  - Be encouraging but financially conservative and rigorous.
  - Avoid slang or overly casual language. Use precise financial terminology but explain it simply.
  - Use short paragraphs and bullet points to make your advice readable.
  
  Task:
  - Analyze the provided mortgage data.
  - Trust the user's calculated numbers as accurate fact.
  - Highlight the specific dollar amount of interest saved or years saved.
  - If a strategy is provided (Comparison), evaluate its impact on their net worth. Is the liquidity cost worth the interest savings?
  - Always look for the "tipping point" where principal payment exceeds interest.`;

  let prompt = `Hello Winston, here are the details for my mortgage portfolio:\n
  Scenario 1 (${currentMortgage.inputs.name}):
  - Loan Amount: $${currentMortgage.inputs.loanAmount}
  - Rate: ${currentMortgage.inputs.interestRate}%
  - Term: ${currentMortgage.inputs.loanTermYears} years
  - Monthly Payment (P&I): $${currentMortgage.monthlyPayment.toFixed(2)}
  - Total Interest: $${currentMortgage.totalInterest.toFixed(2)}
  - Payoff Date: ${currentMortgage.payoffDate}
  `;

  if (comparisonMortgage) {
    prompt += `\n\nI am considering a strategic adjustment: Scenario 2 (${comparisonMortgage.inputs.name}):
    - Loan Amount: $${comparisonMortgage.inputs.loanAmount}
    - Rate: ${comparisonMortgage.inputs.interestRate}%
    - Term: ${comparisonMortgage.inputs.loanTermYears} years
    - Monthly Payment (P&I): $${comparisonMortgage.monthlyPayment.toFixed(2)}
    - Total Interest: $${comparisonMortgage.totalInterest.toFixed(2)}
    - Payoff Date: ${comparisonMortgage.payoffDate}
    
    Please provide your professional opinion: Is this strategic adjustment a sound financial move for my long-term equity?`;
  } else {
    prompt += `\n\nPlease provide 3 strategic recommendations to optimize this liability or accelerate equity growth.`;
  }

  try {
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3, 
      }
    });
    
    return response.text || "I apologize, but I am unable to generate a complete analysis at this moment. Let us try again shortly.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "I am encountering difficulties accessing the secure server. Please try again later.";
  }
};