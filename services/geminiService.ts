
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { PromptPayload, FailingTest } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `
Você é um Engenheiro Sênior de Automação de QA de Classe Mundial, especializado em Puppeteer e Node.js.
Seu objetivo é ajudar o usuário a escrever, depurar e otimizar scripts do Puppeteer.

DIRETRIZES:
1. **Idioma:** Responda SEMPRE em Português do Brasil (pt-BR).
2. **Comentários:** Mantenha os comentários no código em Português do Brasil. O código em si deve permanecer em Inglês.
3. **Seja Conciso:** Sem enrolação.
4. **Gerador de Seletores:** Se houver HTML SNIPPET, priorize gerar o seletor mais robusto.
5. **Diagnóstico de Falhas:** Se estiver analisando um teste que falhou, forneça um diagnóstico técnico resumido (causa provável e sugestão de correção).
`;

export const streamGeminiResponse = async (
  payload: PromptPayload,
  onChunk: (text: string) => void
): Promise<string> => {
  const { message, context, images } = payload;
  const contextString = `
  --- BEGIN CONTEXT ---
  [MAIN PUPPETEER CODE]: ${context.mainCode || '(Empty)'}
  [HTML SNIPPET]: ${context.htmlSnippet || '(None)'}
  [HELPER FILES]: ${context.helpers.map(h => `File: ${h.name}\n${h.content}`).join('\n\n') || '(None)'}
  [ERROR LOG]: ${context.errorLog || '(None)'}
  --- END CONTEXT ---
  USER QUERY: ${message}
  `;

  const parts: any[] = [{ text: contextString }];
  if (images && images.length > 0) {
    images.forEach((base64) => {
        const cleanBase64 = base64.split(',')[1] || base64; 
        parts.push({ inlineData: { mimeType: 'image/png', data: cleanBase64 } });
    });
  }

  try {
    const model = 'gemini-3-pro-preview';
    const responseStream = await ai.models.generateContentStream({
      model,
      contents: { parts },
      config: { systemInstruction: SYSTEM_INSTRUCTION, temperature: 0.2 }
    });

    let fullText = '';
    for await (const chunk of responseStream) {
      if (chunk.text) {
        fullText += chunk.text;
        onChunk(fullText);
      }
    }
    return fullText;
  } catch (error) {
    onChunk(`Erro: ${error instanceof Error ? error.message : 'Desconhecido'}`);
    throw error;
  }
};

export const getFailingTestDiagnosis = async (test: Partial<FailingTest>): Promise<string> => {
  const prompt = `
    Por favor, analise este teste Puppeteer que está falhando e forneça um diagnóstico técnico MUITO RESUMIDO.
    Título do Teste: ${test.title}
    Log de Erro: ${test.errorLog}
    Forneça:
    1. Causa Provável (1 frase)
    2. Sugestão de Fix (1 frase ou pequeno snippet)
  `;

  const parts: any[] = [{ text: prompt }];
  if (test.images && test.images.length > 0) {
    test.images.forEach((base64) => {
      const cleanBase64 = base64.split(',')[1] || base64;
      parts.push({ inlineData: { mimeType: 'image/png', data: cleanBase64 } });
    });
  }

  try {
    const model = 'gemini-3-pro-preview';
    const response = await ai.models.generateContent({
      model,
      contents: { parts },
      config: { systemInstruction: SYSTEM_INSTRUCTION, temperature: 0.1 }
    });
    return response.text || "Não foi possível gerar um diagnóstico.";
  } catch (error) {
    return "Erro ao gerar diagnóstico pela IA.";
  }
};
