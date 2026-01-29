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
    id: 'kw-iso-combined-v1',
    code: 'KW-ISO-COMBINED',
    name: 'Integrated Kingdom Way & ISO 9001 Assessment',
    description: 'A comprehensive assessment combining Kingdom Way Global principles with ISO 9001:2015 Quality Management standards.',
    year: 2025,
    active: true
};

const SECTIONS = [
    // --- Kingdom Way Sections ---
    {
        number: 'KW-1',
        title: 'KW: PURPOSE & LEADERSHIP INTEGRITY',
        description: 'Evaluate the clarity of purpose and ethical conduct of leadership (Kingdom Way).',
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
        number: 'KW-2',
        title: 'KW: GOVERNANCE & ACCOUNTABILITY',
        description: 'Assess the structure, policies, and accountability within the organisation (Kingdom Way).',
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
        number: 'KW-3',
        title: 'KW: PEOPLE & WORK ENVIRONMENT',
        description: 'Review fairness, safety, and development of employees (Kingdom Way).',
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
        number: 'KW-4',
        title: 'KW: BUSINESS PRACTICES & OPERATIONS',
        description: 'Evaluate honesty, pricing, supplier ethics, and quality standards (Kingdom Way).',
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
        number: 'KW-5',
        title: 'KW: CUSTOMER & STAKEHOLDER RESPONSIBILITY',
        description: 'Assess customer feedback, marketing truthfulness, and data privacy (Kingdom Way).',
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
        number: 'KW-6',
        title: 'KW: ENVIRONMENTAL & SOCIAL RESPONSIBILITY',
        description: 'Review environmental impact and community contribution (Kingdom Way).',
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
        number: 'KW-7',
        title: 'KW: CONTINUOUS IMPROVEMENT & INNOVATION',
        description: 'Evaluate process review, innovation, and commitment to improvement (Kingdom Way).',
        weight: 10,
        questions: [
            'The organisation regularly reviews its processes.',
            'Lessons learned are documented and applied.',
            'Innovation is encouraged ethically and responsibly.',
            'Compliance requirements are monitored.',
            'The organisation is committed to improvement over time.'
        ]
    },

    // --- ISO 9001:2015 Sections ---
    {
        number: 'ISO-4',
        title: 'ISO: Context of the Organization',
        description: 'Understanding the organization and its context (ISO 9001:2015).',
        weight: 10,
        questions: [
            'Has the organization identified internal and external issues relevant to its purpose and strategic direction?',
            'Are the needs and expectations of interested parties determined and reviewed?',
            'Is the scope of the QMS documented and maintained?'
        ]
    },
    {
        number: 'ISO-5',
        title: 'ISO: Leadership',
        description: 'Leadership and commitment to the QMS (ISO 9001:2015).',
        weight: 10,
        questions: [
            'Has top management demonstrated leadership and commitment to the QMS?',
            'Is a quality policy established, implemented, and communicated?',
            'Are roles, responsibilities, and authorities assigned and communicated?'
        ]
    },
    {
        number: 'ISO-6',
        title: 'ISO: Planning',
        description: 'Actions to address risks and opportunities (ISO 9001:2015).',
        weight: 10,
        questions: [
            'Are risks and opportunities that could affect the QMS identified and addressed?',
            'Are quality objectives established at relevant functions and levels?',
            'Are changes to the QMS planned and managed?'
        ]
    },
    {
        number: 'ISO-7',
        title: 'ISO: Support',
        description: 'Resources, competence, awareness, communication, documented information (ISO 9001:2015).',
        weight: 10,
        questions: [
            'Are resources determined and provided for the QMS?',
            'Are personnel competent based on education, training, or experience?',
            'Are employees aware of the quality policy and their contribution to the QMS?',
            'Is documented information controlled and maintained?'
        ]
    },
    {
        number: 'ISO-8',
        title: 'ISO: Operation',
        description: 'Operational planning and control (ISO 9001:2015).',
        weight: 10,
        questions: [
            'Are processes for operational planning and control implemented?',
            'Are customer requirements for products and services determined and reviewed?',
            'Is design and development controlled (if applicable)?',
            'Are controls in place for externally provided processes, products, and services?',
            'Is production and service provision carried out under controlled conditions?',
            'Are products and services released only after meeting requirements?',
            'Are nonconforming outputs identified and controlled?'
        ]
    },
    {
        number: 'ISO-9',
        title: 'ISO: Performance Evaluation',
        description: 'Monitoring, measurement, analysis, evaluation, audit, management review (ISO 9001:2015).',
        weight: 10,
        questions: [
            'Are monitoring, measurement, analysis, and evaluation activities conducted?',
            'Are internal audits planned and conducted?',
            'Does management review the QMS at planned intervals?'
        ]
    },
    {
        number: 'ISO-10',
        title: 'ISO: Improvement',
        description: 'Nonconformity, corrective action, continual improvement (ISO 9001:2015).',
        weight: 10,
        questions: [
            'Are nonconformities and corrective actions managed?',
            'Is there evidence of continual improvement of the QMS?'
        ]
    }
];

// Helper to generate IDs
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

        // 2. Clear existing clauses/questions for this standard
        console.log('Cleaning up old clauses/questions for this standard...');
        const clauseRes = await client.query('SELECT id FROM clauses WHERE "isoStandardId" = $1', [STANDARD.id]);
        const clauseIds = clauseRes.rows.map(r => r.id);

        if (clauseIds.length > 0) {
            const placeholders = clauseIds.map((_, i) => `$${i + 1}`).join(',');
            await client.query(`DELETE FROM questions WHERE "clauseId" IN (${placeholders})`, clauseIds);
            await client.query(`DELETE FROM clauses WHERE "isoStandardId" = $1`, [STANDARD.id]);
        }

        // 3. Insert Clauses and Questions
        let sectionOrder = 1;

        for (const section of SECTIONS) {
            const clauseId = `combined-clause-${section.number}`;
            console.log(`  Seeding Section ${section.number}: ${section.title}`);

            await client.query(`
        INSERT INTO clauses (id, "isoStandardId", number, title, description, weight, "order", "createdAt", "updatedAt")
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
      `, [clauseId, STANDARD.id, section.number, section.title, section.description, section.weight, sectionOrder]);

            let qIdx = 1;
            for (const qText of section.questions) {
                const qId = generateId();
                // Scale 0-3 logic for all questions to keep it consistent
                const options = JSON.stringify({ min: 0, max: 3, labels: ['Not in place', 'Informal', 'Partially', 'Fully'] });

                await client.query(`
          INSERT INTO questions (id, "clauseId", text, type, options, weight, "order", required, "createdAt", "updatedAt")
          VALUES ($1, $2, $3, 'SCALE', $4, 1.0, $5, true, NOW(), NOW())
        `, [qId, clauseId, qText, options, qIdx]);

                qIdx++;
            }
            sectionOrder++;
        }

        console.log('Seeding completed successfully!');
    } catch (e) {
        console.error('Error seeding database:', e);
    } finally {
        await client.end();
    }
}

seed();
