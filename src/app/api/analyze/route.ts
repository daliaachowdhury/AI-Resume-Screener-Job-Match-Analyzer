import { analyzeMatch } from '@/lib/scoring';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const resumeText = String(payload.resumeText ?? '').trim();
    const jobDescription = String(payload.jobDescription ?? '').trim();

    if (!resumeText || !jobDescription) {
      return NextResponse.json(
        { error: 'Resume and job description are required.' },
        { status: 400 }
      );
    }

    if (resumeText.length < 50) {
      return NextResponse.json(
        { error: 'Resume is too short. Please provide more details.' },
        { status: 400 }
      );
    }

    if (jobDescription.length < 50) {
      return NextResponse.json(
        { error: 'Job description is too short. Please provide more details.' },
        { status: 400 }
      );
    }

    const analysis = analyzeMatch(resumeText, jobDescription);
    return NextResponse.json(analysis);
  } catch (error) {
    return NextResponse.json(
      { error: 'Analysis failed. Please try again.' },
      { status: 500 }
    );
  }
}
