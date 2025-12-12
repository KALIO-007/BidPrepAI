import { GoogleGenAI, Type, Schema } from "@google/genai";
import { ChecklistItem, EvaluationResult, Priority } from "../types";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const modelName = "gemini-2.5-flash";

// --- Schema Definitions ---

const checklistSchema: Schema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      task: { type: Type.STRING, description: "The specific action item to complete" },
      priority: { type: Type.STRING, enum: ["High", "Medium", "Low"], description: "The importance of the task" },
      category: { type: Type.STRING, description: "Category like 'Legal', 'Technical', 'Financial', 'Team'" },
      estimatedDays: { type: Type.NUMBER, description: "Estimated days to complete" }
    },
    required: ["task", "priority", "category"]
  }
};

const evaluationSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    score: { type: Type.NUMBER, description: "A score from 0 to 100 based on the criteria" },
    complianceStatus: { type: Type.STRING, enum: ["Compliant", "Non-Compliant", "Partial"] },
    strengths: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of strong points in the proposal"
    },
    weaknesses: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "List of weak points or risks"
    },
    missingEvidence: { 
      type: Type.ARRAY, 
      items: { type: Type.STRING },
      description: "Specific evidence or documents that seem missing based on standard tender requirements"
    },
    recommendation: { type: Type.STRING, description: "Actionable advice to improve the score" }
  },
  required: ["score", "complianceStatus", "strengths", "weaknesses", "recommendation"]
};

// --- API Methods ---

export const generateChecklistFromText = async (tenderText: string): Promise<ChecklistItem[]> => {
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `Analyze the following tender description/requirements and extract a structured checklist of tasks required to submit a compliant bid. Focus on document preparation, compliance checks, and required plans.\n\nTender Text:\n${tenderText}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: checklistSchema,
        temperature: 0.3
      }
    });

    const data = JSON.parse(response.text || "[]");
    
    // Transform to ChecklistItem interface
    return data.map((item: any, index: number) => ({
      id: `gen-${Date.now()}-${index}`,
      task: item.task,
      assignee: "Unassigned",
      dueDate: new Date(Date.now() + (item.estimatedDays || 3) * 86400000).toISOString().split('T')[0],
      completed: false,
      priority: item.priority as Priority,
      category: item.category
    }));
  } catch (error) {
    console.error("AI Checklist Generation Error:", error);
    throw error;
  }
};

export const evaluateProposalSection = async (
  proposalText: string, 
  criteriaName: string, 
  criteriaDescription: string
): Promise<EvaluationResult> => {
  try {
    const prompt = `
      You are a strict tender evaluator. Evaluate the provided proposal text against the specific criteria below.
      
      Criteria Name: ${criteriaName}
      Criteria Description: ${criteriaDescription}
      
      Proposal Text:
      "${proposalText}"
      
      Provide a rigorous assessment including a score (0-100), compliance status, and actionable feedback.
    `;

    const response = await ai.models.generateContent({
      model: modelName,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: evaluationSchema,
        temperature: 0.2
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result as EvaluationResult;
  } catch (error) {
    console.error("AI Evaluation Error:", error);
    throw error;
  }
};

export const draftProposalSection = async (
  sectionTopic: string,
  context: string,
  tone: string = "Professional and persuasive"
): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: modelName,
      contents: `Draft a proposal section for a tender.\n\nTopic: ${sectionTopic}\nContext/Key Points to Include: ${context}\nTone: ${tone}\n\nOutput only the drafted text, formatted with Markdown headers where appropriate.`,
    });
    return response.text || "";
  } catch (error) {
    console.error("AI Drafting Error:", error);
    throw error;
  }
};
