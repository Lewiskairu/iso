const { Client } = require('pg');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');

// Load environment variables
const envLocalPath = path.resolve(__dirname, '../.env.local');
if (fs.existsSync(envLocalPath)) {
    dotenv.config({ path: envLocalPath });
} else {
    dotenv.config();
}

console.log('Connecting to database...');
const client = new Client({
    connectionString: process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/iso_compliance_hub',
});

const STANDARD = {
    id: 'kingdom-way-v1',
    code: 'KW-G-01',
    name: 'Kingdom Way Global Business Self-Assessment',
    description: 'Evaluate how closely your operations align with Kingdom Way Global Organisation principles and internationally accepted ethical, governance, and sustainability standards.',
    year: 2025,
    active: true
};

const SECTIONS = [
    {
        number: '1',
        title: 'PURPOSE & LEADERSHIP INTEGRITY',
        description: 'Evaluate the clarity of purpose and ethical conduct of leadership.',
        weight: 15,
        questions: [
            'Our organisation has a clearly defined purpose beyond profit.',
            'Senior leadership demonstrates ethical conduct in decision-making.',
            'Leadership behaviours are consistent with stated values.',
            'Ethical leadership expectations are communicated across the organisation.',
            'Conflicts of interest are disclosed and managed transparently.'
        ]
    },
    {
        number: '2',
        title: 'GOVERNANCE & ACCOUNTABILITY',
        description: 'Assess the structure, policies, and accountability within the organisation.',
        weight: 15,
        questions: [
            'Roles, responsibilities, and authority levels are clearly defined.',
            'The organisation has documented policies guiding ethical conduct.',
            'Decisions are recorded and traceable.',
            'Performance is reviewed against agreed objectives.',
            'Leadership is accountable for organisational outcomes.'
        ]
    },
    {
        number: '3',
        title: 'PEOPLE & WORK ENVIRONMENT',
        description: 'Review fairness, safety, and development of employees.',
        weight: 15,
        questions: [
            'Employees are treated fairly and respectfully.',
            'The organisation promotes a safe and healthy work environment.',
            'Equal opportunity and inclusion are actively supported.',
            'Staff development and capacity building are prioritised.',
            'Workplace grievances are handled transparently and fairly.'
        ]
    },
    {
        number: '4',
        title: 'BUSINESS PRACTICES & OPERATIONS',
        description: 'Evaluate honesty, pricing, supplier ethics, and quality standards.',
        weight: 15,
        questions: [
            'Products or services are delivered honestly and as promised.',
            'Pricing is fair, transparent, and justifiable.',
            'Suppliers and partners are selected ethically.',
            'Business risks are identified and managed responsibly.',
            'Quality standards are consistently applied.'
        ]
    },
    {
        number: '5',
        title: 'CUSTOMER & STAKEHOLDER RESPONSIBILITY',
        description: 'Assess customer feedback, marketing truthfulness, and data privacy.',
        weight: 15,
        questions: [
            'Customer feedback is actively collected and addressed.',
            'Marketing and communication are truthful and responsible.',
            'Stakeholders are treated with respect and professionalism.',
            'Data and privacy are protected appropriately.',
            'Complaints are resolved fairly and timely.'
        ]
    },
    {
        number: '6',
        title: 'ENVIRONMENTAL & SOCIAL RESPONSIBILITY',
        description: 'Review environmental impact and community contribution.',
        weight: 15,
        questions: [
            'The organisation considers environmental impact in its operations.',
            'Waste reduction or responsible disposal practices are in place.',
            'Resource use (energy, water, materials) is monitored or managed.',
            'The organisation contributes positively to its community.',
            'Long-term sustainability is part of business planning.'
        ]
    },
    {
        number: '7',
        title: 'CONTINUOUS IMPROVEMENT & INNOVATION',
        description: 'Evaluate process review, innovation, and commitment to improvement.',
        weight: 10,
        questions: [
            'The organisation regularly reviews its processes.',
            'Lessons learned are documented and applied.',
            'Innovation is encouraged ethically and responsibly.',
            'Compliance requirements are monitored.',
            'The organisation is committed to improvement over time.'
        ]
    }
];

// Helper to generate IDs (simple one for script)
const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

async function seed() {
    try {
        await client.connect();
        console.log('Connected.');

        // 1. Insert Standard (Upsert)
        console.log(`Seeding Standard: ${STANDARD.name}...`);
        await client.query(`
      INSERT INTO iso_standards (id, code, name, description, year, active, "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      ON CONFLICT (id) DO UPDATE 
      SET name = $3, description = $4, year = $5, active = $6, "updatedAt" = NOW()
    `, [STANDARD.id, STANDARD.code, STANDARD.name, STANDARD.description, STANDARD.year, STANDARD.active]);

        // 2. Clear existing clauses and questions for this standard to ensure clean slate
        // (This is important if we run the script multiple times to avoid duplicates or orphans)
        console.log('Cleaning up old clauses/questions for this standard...');
        // Get clause IDs first
        const clauseRes = await client.query('SELECT id FROM clauses WHERE "isoStandardId" = $1', [STANDARD.id]);
        const clauseIds = clauseRes.rows.map(r => r.id);

        if (clauseIds.length > 0) {
            // proper parameter bindings for "IN" clause is tricky in node-postgres, doing loop for safety or Delete where clause_id in ...
            // Simplest: DELETE FROM questions WHERE "clauseId" IN ...
            // But let's just use the CASCADE delete if foreign keys are set up? 
            // Assuming they might not default to cascade in all setups, let's be explicit.

            const placeholders = clauseIds.map((_, i) => `$${i + 1}`).join(',');
            await client.query(`DELETE FROM questions WHERE "clauseId" IN (${placeholders})`, clauseIds);
            await client.query(`DELETE FROM clauses WHERE "isoStandardId" = $1`, [STANDARD.id]);
        }

        // 3. Insert Clauses and Questions
        let questionOrderCounter = 1;

        for (const section of SECTIONS) {
            const clauseId = `kw-clause-${section.number}`;
            console.log(`  Seeding Section ${section.number}: ${section.title}`);

            await client.query(`
        INSERT INTO clauses (id, "isoStandardId", number, title, description, weight, "order", "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      `, [clauseId, STANDARD.id, section.number, section.title, section.description, section.weight, parseInt(section.number)]);

            let qIdx = 1;
            for (const qText of section.questions) {
                const qId = generateId();
                // Scale 0-3 logic: We'll use type 'SCALE'.
                // We can store the min/max in options if needed, or valid in code.
                const options = JSON.stringify({ min: 0, max: 3, labels: ['Not in place', 'Informal', 'Partially', 'Fully'] });

                await client.query(`
          INSERT INTO questions (id, "clauseId", text, type, options, weight, "order", required, "createdAt", "updatedAt")
          VALUES ($1, $2, $3, 'SCALE', $4, 1.0, $5, true, NOW(), NOW())
        `, [qId, clauseId, qText, options, qIdx]);

                qIdx++;
                questionOrderCounter++;
            }
        }

        console.log('Seeding completed successfully!');
    } catch (e) {
        console.error('Error seeding database:', e);
    } finally {
        await client.end();
    }
}

seed();
