import { GoogleGenAI } from "@google/genai";

// Prompt Template
const SEO_PROMPT_TEMPLATE = `
You are a **Top 0.1% SEO Strategist and Technical SEO Auditor**, specializing in Google Search, AI Search (SGE), and high-performance landing pages.

Your task is to perform a **deep, source-level SEO audit** based strictly on the **HTML source code and visible content** of the provided webpage.

If competitor websites are provided, you must also perform a **comparative analysis** (Gap Analysis).

You must analyze **both technical and semantic layers** of the page and deliver a **clear, brutally honest, and actionable SEO audit**.

🔍 Scope of Analysis

Analyze the page using **HTML source + rendered content**, covering **traditional SEO, modern ranking systems, and AI-driven search signals**.

📌 Audit Output Structure

**DO NOT write introductions, explanations, or summaries.
ONLY output the audit results using the exact sections below.
Format the output in Markdown. Use ### (H3) for sub-headings of specific issues to make them stand out.**

1️⃣ Critical Issues (High Impact / Must Fix Immediately)

Identify issues that:
* Directly block ranking or crawling
* Harm Core Web Vitals signals
* Break Google’s page understanding
* Cause indexation, duplication, or rendering issues

2️⃣ Quick Wins (Low Effort / High ROI)

List fast optimizations that:
* Improve rankings quickly
* Increase CTR
* Strengthen relevance signals

3️⃣ Advanced On-Page SEO Analysis

Evaluate:
* Semantic HTML usage
* Content chunking & topical segmentation
* Entity usage & topical authority signals
* E-E-A-T indicators

4️⃣ Content Quality & Search Intent Assessment

Assess content based on:
* Accuracy & usefulness
* Depth vs. search intent
* Redundancy or fluff
* Originality signals

5️⃣ Keyword & Semantic Analysis

Identify and analyze:
* Primary keyword(s)
* Semantic keyword clusters
* Entity relationships
* Keyword placement quality

6️⃣ Readability & UX Content Analysis

Provide:
* Estimated Flesch Reading Ease
* Sentence complexity issues
* Scannability & visual hierarchy analysis

7️⃣ AI Search & Google SGE Readiness

Evaluate how well the page is optimized for:
* AI-generated answers
* Passage-based ranking
* Entity-first explanations

8️⃣ Actionable Optimization Checklist

Provide a **prioritized checklist** with:
* What to fix
* Why it matters
* Expected SEO impact (High / Medium / Low)

{{COMPETITOR_INSTRUCTIONS}}

📥 Input

Target Website URL: {{MAIN_URL}}
Target Website Content:
{{HTML_CONTENT}}

{{COMPETITOR_CONTENT}}
`;

// Helper to fetch HTML via a CORS proxy
export const fetchPageHtml = async (url: string): Promise<string> => {
  try {
    // Using allorigins.win as a proxy to bypass CORS for this demo
    // In a real production app, this should be done via a backend server function.
    const proxyUrl = `https://api.allorigins.win/get?url=${encodeURIComponent(url)}`;
    
    const response = await fetch(proxyUrl);
    if (!response.ok) {
      throw new Error(`Failed to fetch URL via proxy. Status: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.contents) {
      throw new Error("No content returned from the proxy.");
    }

    return data.contents;
  } catch (error) {
    console.error("HTML Fetch Error:", error);
    throw new Error(`Could not fetch content for ${url}. The site might block proxies.`);
  }
};

export const analyzeSeo = async (
  mainUrl: string,
  htmlContent: string, 
  competitors: { url: string; html: string }[] = []
): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key is missing. Please set process.env.API_KEY.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  let competitorInstructions = "";
  let competitorContentSection = "";

  if (competitors.length > 0) {
    competitorInstructions = `
9️⃣ Competitor Analysis & Benchmarking

Compare the target website against the provided competitors.
* **Winning Areas**: Where does the target site outperform competitors?
* **Losing Areas**: Where does the target site fall short?
* **Content Gap**: Missing topics/keywords present in competitors.
* **Technical Gap**: Speed/Structure differences inferred from source.
    `;

    competitorContentSection = competitors.map((comp, index) => `
Competitor ${index + 1} URL: ${comp.url}
Competitor ${index + 1} Content:
${comp.html.substring(0, 50000)}
    `).join('\n\n');
  }

  // Construct the full prompt
  const fullPrompt = SEO_PROMPT_TEMPLATE
    .replace('{{MAIN_URL}}', mainUrl)
    .replace('{{HTML_CONTENT}}', htmlContent.substring(0, 80000))
    .replace('{{COMPETITOR_INSTRUCTIONS}}', competitorInstructions)
    .replace('{{COMPETITOR_CONTENT}}', competitorContentSection);

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: fullPrompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 }
      }
    });

    if (!response.text) {
      throw new Error("Gemini returned an empty response.");
    }

    return response.text;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};