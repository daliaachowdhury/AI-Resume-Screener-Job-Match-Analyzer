const normalize = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9+.#\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const extractSkills = (text: string) => {
  const normalized = normalize(text);
  const skillPatterns: { [key: string]: string[] } = {
    'Frontend': ['react', 'vue', 'angular', 'typescript', 'javascript', 'html', 'css', 'tailwind', 'next.js', 'nextjs', 'svelte'],
    'Backend': ['node', 'node.js', 'express', 'python', 'django', 'flask', 'java', 'spring', 'c#', 'go', 'rust', 'php', 'laravel'],
    'Database': ['sql', 'postgresql', 'mysql', 'mongodb', 'redis', 'elasticsearch', 'dynamodb', 'firebase', 'cassandra'],
    'DevOps': ['docker', 'kubernetes', 'aws', 'azure', 'gcp', 'ci/cd', 'jenkins', 'github', 'terraform', 'ansible'],
    'Data': ['python', 'sql', 'machine learning', 'tensorflow', 'pytorch', 'pandas', 'numpy', 'spark', 'hadoop'],
    'Mobile': ['react native', 'flutter', 'swift', 'kotlin', 'ios', 'android']
  };

  const found: { [key: string]: string[] } = {};
  
  for (const [category, skills] of Object.entries(skillPatterns)) {
    found[category] = skills.filter(skill => normalized.includes(skill));
  }

  return found;
};

const calculateExperienceLevel = (text: string) => {
  const normalized = normalize(text);
  const lines = text.split('\n').length;
  
  const seniorSignals = ['lead', 'manager', 'architect', 'principal', 'director', 'vp', 'c-level', 'mentored', 'interviewed'];
  const seniorCount = seniorSignals.filter(s => normalized.includes(s)).length;
  
  const midSignals = ['senior', 'developed', 'implemented', 'designed', 'optimized', 'created'];
  const midCount = midSignals.filter(s => normalized.includes(s)).length;

  if (seniorCount >= 3 || lines > 40) return { level: 'Senior', score: 85 };
  if (midCount >= 4 || lines > 25) return { level: 'Mid-level', score: 70 };
  if (lines > 15) return { level: 'Junior', score: 50 };
  return { level: 'Entry-level', score: 30 };
};

const calculateImpactScore = (text: string) => {
  const normalized = normalize(text);
  
  const metrics = (text.match(/%|x\d+|[0-9]+\s*(million|thousand|hour|user|customer|request|api|second)/gi) || []).length;
  const leadership = (text.match(/lead|owner|managed|directed|mentored|architected|spearhead/gi) || []).length;
  const achievement = (text.match(/launched|shipped|built|designed|created|developed|improved|increased|reduced|optimized/gi) || []).length;
  
  return Math.min(100, Math.round((metrics * 15 + leadership * 12 + achievement * 8) / 2));
};

const calculateCoverageScore = (jobSkills: string[], resumeSkills: Set<string>) => {
  if (jobSkills.length === 0) return 50;
  const matched = jobSkills.filter(skill => resumeSkills.has(skill)).length;
  return Math.round((matched / jobSkills.length) * 100);
};

export const analyzeMatch = (resumeText: string, jobDescription: string) => {
  const resume = normalize(resumeText);
  const job = normalize(jobDescription);

  const resumeSkillsMap = extractSkills(resumeText);
  const jobSkillsMap = extractSkills(jobDescription);
  
  const resumeSkillsSet = new Set(Object.values(resumeSkillsMap).flat());
  const jobSkillsList = Object.values(jobSkillsMap).flat();
  
  const jobSkillsUnique = Array.from(new Set(jobSkillsList));
  
  const matchedSkills = jobSkillsUnique.filter(skill => resumeSkillsSet.has(skill));
  const missingSkills = jobSkillsUnique.filter(skill => !resumeSkillsSet.has(skill));

  const coverageScore = calculateCoverageScore(jobSkillsUnique, resumeSkillsSet);
  const impactScore = calculateImpactScore(resumeText);
  
  const resumeExp = calculateExperienceLevel(resumeText);
  const jobExp = calculateExperienceLevel(jobDescription);
  
  const expLevels = { 'Entry-level': 1, 'Junior': 2, 'Mid-level': 3, 'Senior': 4 };
  const resumeExpValue = expLevels[resumeExp.level as keyof typeof expLevels] || 1;
  const jobExpValue = expLevels[jobExp.level as keyof typeof expLevels] || 1;
  const expAlignmentDiff = Math.abs(resumeExpValue - jobExpValue);
  const experienceScore = Math.max(40, 100 - expAlignmentDiff * 20);
  
  const finalScore = Math.max(0, Math.min(100, Math.round(
    coverageScore * 0.35 +
    impactScore * 0.30 +
    experienceScore * 0.20 +
    (missingSkills.length > 0 ? 50 : 80) * 0.15
  )));

  const strengths = [];
  if (matchedSkills.length >= jobSkillsUnique.length * 0.7) {
    strengths.push(`Strong skill alignment: ${matchedSkills.length}/${jobSkillsUnique.length} required skills present.`);
  }
  if (impactScore >= 70) {
    strengths.push('Excellent impact language with quantified achievements and business outcomes.');
  }
  if (Math.abs(resumeExpValue - jobExpValue) <= 1) {
    strengths.push(`Experience level matches the role (${resumeExp.level} for ${jobExp.level} position).`);
  }
  if (resumeExp.level === 'Senior' && jobExp.level !== 'Senior') {
    strengths.push('Overqualified - brings senior-level expertise to the role.');
  }
  if (matchedSkills.length > 0) {
    strengths.push(`Core expertise in ${matchedSkills.slice(0, 3).join(', ')}.`);
  }
  if (strengths.length === 0) {
    strengths.push('Resume contains relevant experience; highlighted key accomplishments.');
  }

  const recommendations = [];
  if (missingSkills.length > 0) {
    recommendations.push(`Highlight or develop expertise in: ${missingSkills.slice(0, 3).join(', ')}.`);
  }
  if (impactScore < 60) {
    recommendations.push('Add quantified metrics and business impact to your achievements (%, numbers, scale).');
  }
  if (expAlignmentDiff > 1) {
    recommendations.push(resumeExpValue > jobExpValue ? 
      'Emphasize relevant projects matching this level; avoid overqualification concerns.' :
      'Highlight growth trajectory and leadership in current/past roles.');
  }
  if (matchedSkills.length < jobSkillsUnique.length * 0.5) {
    recommendations.push('Consider adding a skills section or reframing experience to better match job requirements.');
  }
  if (recommendations.length === 0) {
    recommendations.push('Minor tweaks: Ensure all achievements are specific and measurable.');
  }

  return {
    score: finalScore,
    matchedSkills: matchedSkills.slice(0, 10),
    missingSkills: missingSkills.slice(0, 10),
    strengths: strengths.slice(0, 4),
    recommendations: recommendations.slice(0, 4),
    breakdown: {
      coverageScore,
      impactScore,
      experienceScore,
      experienceLevel: resumeExp.level,
      jobLevel: jobExp.level
    },
    matchQuality: finalScore >= 80 ? 'Excellent' : finalScore >= 60 ? 'Good' : finalScore >= 40 ? 'Fair' : 'Needs improvement'
  };
};
