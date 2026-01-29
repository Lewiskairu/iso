-- Migration: Make clauses.id and questions.clauseId both varchar for foreign key compatibility

-- Change clauses.id to varchar
ALTER TABLE clauses
ALTER COLUMN id TYPE varchar USING id::varchar;

-- Change questions.clauseId to varchar
ALTER TABLE questions
ALTER COLUMN "clauseId" TYPE varchar USING "clauseId"::varchar;

-- Drop old foreign key constraint if it exists
ALTER TABLE questions
DROP CONSTRAINT IF EXISTS questions_clauseid_fkey;

-- Add the correct foreign key constraint
ALTER TABLE questions
ADD CONSTRAINT questions_clauseid_fkey FOREIGN KEY ("clauseId") REFERENCES clauses(id);
