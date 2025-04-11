import { GoogleGenerativeAI } from '@google/generative-ai';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
if (!API_KEY) {
  console.error('Gemini API key is not set in environment variables');
}

const genAI = new GoogleGenerativeAI(API_KEY || '');

export const GeminiService = {
  async getInsights(moodData: { [key: string]: number }) {
    if (!API_KEY) {
      console.error('Cannot generate insights: Gemini API key is missing');
      return null;
    }

    if (!moodData || Object.keys(moodData).length === 0) {
      console.error('Cannot generate insights: No mood data provided');
      return null;
    }

    try {
      console.log('Getting Gemini insights for data:', moodData);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const prompt = `Analyze this mood data and provide insights. DO NOT use any markdown formatting (no **, *, etc.) - use plain text only:
      ${JSON.stringify(moodData, null, 2)}
      
      Please provide:
      1. Overall mood summary
      2. Energy patterns
      3. Stress analysis
      4. Focus trends
      
      Keep responses concise and actionable. Use plain text only - no formatting.`;

      console.log('Sending prompt to Gemini:', prompt);
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      console.log('Received Gemini response:', text);
      
      if (!text) {
        console.error('Received empty response from Gemini');
        return null;
      }
      
      return text;
    } catch (error: any) {
      console.error('Error getting Gemini insights:', error);
      if (error.message?.includes('API key')) {
        console.error('Please check your Gemini API key in the .env file');
      } else if (error.message?.includes('404')) {
        console.error('Model not found. Please check if the model name is correct');
      } else if (error.message?.includes('quota')) {
        console.error('API quota exceeded. Please check your API usage limits');
      }
      return null;
    }
  }
}; 