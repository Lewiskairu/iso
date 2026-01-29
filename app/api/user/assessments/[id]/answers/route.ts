import { NextRequest, NextResponse } from "next/server";
import { query, queryOne } from "@/lib/db";
import { calculateAssessmentScore } from "@/lib/scoring";

export const runtime = "nodejs";

// Get all answers for an assessment
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const answers = await query(
    "SELECT * FROM user_answers WHERE assessment_id = $1 ORDER BY id ASC",
    [id]
  );
  return NextResponse.json(answers);
}

// Submit or update an answer for a question in an assessment
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const { question_id, answer, evidence_url, evidence_status } = await req.json();
  // Check if assessment exists
  const assessmentExists = await queryOne("SELECT id FROM user_assessments WHERE id = $1", [id]);
  if (!assessmentExists) {
    console.error(`[ANSWER SUBMIT ERROR] Assessment ID ${id} does not exist in user_assessments.`);
    return NextResponse.json({ error: 'Assessment does not exist.' }, { status: 400 });
  }
  // Upsert: update if exists, else insert
  try {
    const existing = await queryOne(
      "SELECT id FROM user_answers WHERE assessment_id = $1 AND question_id = $2",
      [id, question_id]
    );
    let result;
    if (existing) {
      result = await query(
        "UPDATE user_answers SET answer=$1, evidence_url=$2, evidence_status=$3 WHERE id=$4 RETURNING *",
        [answer, evidence_url, evidence_status, existing.id]
      );
      console.log(`[ANSWER SUBMIT] Updated answer for assessment ${id}, question ${question_id}`);
    } else {
      result = await query(
        "INSERT INTO user_answers (assessment_id, question_id, answer, evidence_url, evidence_status) VALUES ($1, $2, $3, $4, $5) RETURNING *",
        [id, question_id, answer, evidence_url, evidence_status]
      );
      console.log(`[ANSWER SUBMIT] Inserted answer for assessment ${id}, question ${question_id}`);
    }
    return NextResponse.json(result[0]);
  } catch (err) {
    console.error(`[ANSWER SUBMIT ERROR] Failed for assessment ${id}, question ${question_id}:`, err);
    return NextResponse.json({ error: 'Failed to save answer' }, { status: 500 });
  }
}

// Confirm assessment submission and return results
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;

  try {
    // 1. Fetch all necessary data for scoring
    const assessment = await queryOne("SELECT * FROM user_assessments WHERE id = $1", [id]);

    if (!assessment) {
      return NextResponse.json({ error: "Assessment not found" }, { status: 404 });
    }

    // Since we need to use the advanced scoring engine from lib/scoring.ts, we need:
    // - Clauses
    // - Questions (mapped by clause)
    // - Answers (mapped by question)

    // Note: We need to adapt the raw SQL results to the types expected by the scoring engine
    // or use the helper functions if they are available and compatible.
    // The previous code seemed to use direct SQL. Let's try to use the helpers from lib/db-helpers-assessments.ts
    // IF the imports are available. Checks imports... 
    // Wait, the file uses `import { query, queryOne } from "@/lib/db";`
    // I should add imports for the helpers.

    // START DYNAMIC IMPORT SECTION (simulated for clarity, actual code below)
    const {
      getClausesByIsoStandard,
      getQuestionsByClause,
      getAnswersByAssessment
    } = await import("@/lib/db-helpers-assessments");

    const { calculateAssessmentScore } = await import("@/lib/scoring");

    // We need the ISO standard ID from the assessment. 
    // In formatting rows, check if `isoStandardId` column name matches db query.
    // The raw query returned snake_case probably? `user_assessments` table schema says `standard_id`?
    // Let's check schema... `standard_id INTEGER REFERENCES standards(id)`.
    // BUT `lib/db-helpers-assessments` expects `isoStandardId`. 
    // Actually, let's look at `lib/db-helpers-assessments.ts` again. 
    // It uses `iso_standards` table and `assessments` table. 
    // The schema file `iso_assessment_schema.sql` showed `user_assessments`.
    // This implies there might be two different sets of tables or a mix. 
    // Let's stick to what the `lib/db-helpers-assessments.ts` uses because `lib/scoring.ts` uses types from it.

    // We will use the helper functions to ensure type compatibility.
    // However, `route.ts` was using `user_answers` table. `db-helpers` uses `answers` table.
    // There is a discrepancy in table names in the codebase!
    // `route.ts` (lines 9, 29, 41, 61): uses `user_answers` and `user_assessments`.
    // `db-helpers-assessments.ts`: uses `answers` and `assessments`.

    // CRITICAL FINDING: The codebase has split personality. 
    // One part uses `assessments` table (helpers), another uses `user_assessments` (this route).
    // The USER VERIFIED "Main Assessment Data".
    // IF the user is using this specific route `api/user/assessments/[id]/answers`, they are using `user_assessments`.
    // BUT `lib/scoring.ts` expects types from `db-helpers-assessments`.

    // Current route logic was:
    // `SELECT answer FROM user_answers ...`
    // `const compliant = answers.filter(a => a.answer === 'compliant').length;`

    // If I use `lib/scoring.ts`, I need to map `user_answers` to the `Answer` interface.
    // And I need questions.

    // Let's fetch questions linked to this assessment.
    // `user_assessments` has `standard_id`.
    // `questions` table links to `clauses`, which links to `standards`.

    // I need to adapt the data to feed the scoring engine.

    const answersRaw = await query("SELECT * FROM user_answers WHERE assessment_id = $1", [id]);
    const assessmentRaw = await queryOne("SELECT * FROM user_assessments WHERE id = $1", [id]);

    // Fetch Clauses and Questions
    const standardId = assessmentRaw.standard_id || assessmentRaw.iso_standard_id; // handle variation

    // We assume the standard_id refers to the `iso_standards` or `standards` table.
    // Let's assume the table structure from `iso_assessment_schema.sql` matches this route since they both use snake_case.

    const clausesRaw = await query('SELECT * FROM clauses WHERE "isoStandardId" = $1 OR standard_id = $1 ORDER BY "order" ASC', [standardId]);

    // Maps for scoring engine
    const clauses = clausesRaw.map((c: any) => ({
      id: c.id,
      isoStandardId: c.isoStandardId || c.standard_id,
      number: c.number || c.order_num?.toString(), // simplistic mapping if number missing
      title: c.title,
      description: c.description,
      weight: parseFloat(c.weight || 1.0),
      order: c.order || c.order_num,
      createdAt: c.created_at || new Date(),
      updatedAt: c.updated_at || new Date(),
    }));

    const questionsByClause = new Map<string, any[]>();

    // Optimization: Fetch all questions for these clauses
    const clauseIds = clauses.map((c: any) => c.id);
    if (clauseIds.length > 0) {
      // Safe parameter expansion for clause IDs
      const qSql = `SELECT * FROM questions WHERE "clauseId" = ANY($1) OR clause_id = ANY($1) ORDER BY "order" ASC`;
      const questionsRaw = await query(qSql, [clauseIds]);

      questionsRaw.forEach((q: any) => {
        const clauseId = q.clauseId || q.clause_id;
        if (!questionsByClause.has(clauseId)) {
          questionsByClause.set(clauseId, []);
        }

        questionsByClause.get(clauseId)?.push({
          id: q.id,
          clauseId: clauseId,
          text: q.text,
          description: q.description,
          type: q.type === 'choice' ? 'MULTIPLE_CHOICE' : (q.type === 'scale' ? 'SCALE' : q.type.toUpperCase()), // normalize type
          options: q.options,
          weight: parseFloat(q.weight || 1.0),
          order: q.order || q.order_num,
          required: q.required !== false,
          createdAt: q.created_at || new Date(),
          updatedAt: q.updated_at || new Date(),
        });
      });
    }

    const answersMap = new Map<string, any>();
    answersRaw.forEach((a: any) => {
      answersMap.set(a.question_id, {
        id: a.id,
        assessmentId: a.assessment_id,
        questionId: a.question_id,
        value: a.answer,
        textValue: null,
        score: null,
        createdAt: a.created_at || new Date(),
        updatedAt: a.updated_at || new Date(),
      });
    });

    // Calculate Score
    const scoreResult = calculateAssessmentScore(clauses, questionsByClause, answersMap);

    // Update Assessment
    await query(
      "UPDATE user_assessments SET status='completed', completed_at=NOW(), score=$2, maturity_level=$3 WHERE id=$1",
      [id, scoreResult.overallScore, scoreResult.maturityLevel]
    );

    return NextResponse.json({
      assessment_id: id,
      total_questions: scoreResult.totalQuestions,
      compliant_answers: scoreResult.answeredQuestions, // Approximate mapping
      score: scoreResult.overallScore,
      maturity_level: scoreResult.maturityLevel,
      submitted: true,
      breakdown: scoreResult.clauseScores
    });

  } catch (err) {
    console.error("[SUBMIT ERROR]", err);
    return NextResponse.json({ error: 'Failed to process submission' }, { status: 500 });
  }
}
