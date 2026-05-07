# AI Resume Screener & Job Match Analyzer

A Next.js app that scores a resume against a job description, surfaces skill gaps, and explains why a candidate is or is not a strong fit.

## Features
- Resume and job description input
- ATS-style match score
- Skill overlap and missing-skill analysis
- Strengths, gaps, and improvement suggestions
- Fast local scoring API

## Stack
- Next.js
- React
- TypeScript
- CSS modules / global CSS

## Run locally
1. Install dependencies:
   ```bash
   npm install
   ```
2. Start development mode:
   ```bash
   npm run dev
   ```
3. Open the local URL shown by Next.js.

## Notes
The current analyzer uses a deterministic scoring engine so the app works without external API keys. It can be extended later with an LLM-backed evaluator.
