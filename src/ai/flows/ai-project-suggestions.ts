'use server';
/**
 * @fileOverview A Genkit flow for generating AI-powered project suggestions for specific countries.
 *
 * - getAiProjectSuggestions - A function that fetches and returns AI-generated project suggestions.
 * - AiProjectSuggestionsInput - The input type for the getAiProjectSuggestions function.
 * - AiProjectSuggestionsOutput - The return type for the getAiProjectSuggestions function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AiProjectSuggestionsInputSchema = z.object({
  countryName: z.string().describe('The name of the country for which to generate suggestions.'),
  countryCode: z
    .string()
    .length(3)
    .describe('The 3-letter ISO country code (e.g., USA, ETH).'),
  gdpPerCapita: z.number().optional().describe('GDP per capita for the country.'),
  co2EmissionsPerCapita: z
    .number()
    .optional()
    .describe('CO2 emissions per capita for the country (in metric tons).'),
  renewableEnergyShare: z
    .number()
    .optional() 
    .describe('Share of renewable energy in total final energy consumption (in percent).'),
  climateVulnerabilityIndex: z
    .number()
    .optional()
    .describe('A numerical index indicating the country\'s climate vulnerability (e.g., 0-100).'),
  totalClimateInvestment: z
    .number()
    .optional()
    .describe('Total climate-related investment in the country (in USD).'),
  keyClimatePolicies: z
    .array(z.string())
    .optional()
    .describe('A list of key climate policies implemented in the country.'),
  investmentOpportunitiesOverview: z
    .string()
    .optional()
    .describe('An overview of potential investment sectors and opportunities.'),
});
export type AiProjectSuggestionsInput = z.infer<typeof AiProjectSuggestionsInputSchema>;

const ProjectSuggestionSchema = z.object({
  title: z.string().describe('A concise title for the project suggestion.'),
  description: z.string().describe('A detailed description of the project idea.'),
  metric: z
    .string()
    .describe('An actionable metric associated with the project (e.g., "Reduce CO2 by 15% in 5 years").'),
  impactCategory: z
    .string()
    .describe('The primary category of impact (e.g., Energy, Transport, Agriculture, Adaptation).'),
});

const AiProjectSuggestionsOutputSchema = z.object({
  suggestions: z
    .array(ProjectSuggestionSchema)
    .describe('A list of AI-generated climate project suggestions.'),
});
export type AiProjectSuggestionsOutput = z.infer<typeof AiProjectSuggestionsOutputSchema>;

export async function getAiProjectSuggestions(
  input: AiProjectSuggestionsInput
): Promise<AiProjectSuggestionsOutput> {
  return aiProjectSuggestionsFlow(input);
}

const aiProjectSuggestionsPrompt = ai.definePrompt({
  name: 'aiProjectSuggestionsPrompt',
  input: { schema: AiProjectSuggestionsInputSchema },
  output: { schema: AiProjectSuggestionsOutputSchema },
  prompt: `You are an expert climate policy analyst and investment strategist.
Your task is to generate actionable, high-impact climate project suggestions for {{countryName}} based on the provided indicators and context.

Consider the country's current status and potential areas for improvement or investment.
Each suggestion should be concise, clear, and include a specific, measurable metric for impact.
Focus on areas like emissions reduction, renewable energy adoption, climate resilience, and sustainable development.

Country: {{countryName}} ({{countryCode}})

Available Indicators:
{{#if gdpPerCapita}} - GDP Per Capita: 
{{{gdpPerCapita}}}
{{/if}}
{{#if co2EmissionsPerCapita}} - CO2 Emissions Per Capita: 
{{{co2EmissionsPerCapita}}} metric tons
{{/if}}
{{#if renewableEnergyShare}} - Renewable Energy Share in Total Final Energy Consumption: 
{{{renewableEnergyShare}}}%
{{/if}}
{{#if climateVulnerabilityIndex}} - Climate Vulnerability Index: 
{{{climateVulnerabilityIndex}}}
{{/if}}
{{#if totalClimateInvestment}} - Total Climate Investment: 
USD {{{totalClimateInvestment}}}
{{/if}}
{{#if keyClimatePolicies}} - Key Climate Policies:
{{#each keyClimatePolicies}}   - {{{this}}}
{{/each}}{{/if}}
{{#if investmentOpportunitiesOverview}} - Investment Opportunities Overview:
{{{investmentOpportunitiesOverview}}}
{{/if}}

Generate 3-5 distinct project suggestions. For each suggestion, provide a 'title', a 'description', an 'actionable metric', and an 'impactCategory'.

Format your output as a JSON object with a single key 'suggestions' which contains an array of these project objects.
`,
});

const aiProjectSuggestionsFlow = ai.defineFlow(
  {
    name: 'aiProjectSuggestionsFlow',
    inputSchema: AiProjectSuggestionsInputSchema,
    outputSchema: AiProjectSuggestionsOutputSchema,
  },
  async (input) => {
    const { output } = await aiProjectSuggestionsPrompt(input);
    if (!output) {
      throw new Error('Failed to generate AI project suggestions.');
    }
    return output;
  }
);
