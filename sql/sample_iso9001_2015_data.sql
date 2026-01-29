-- ISO 9001:2015 Sample Data for iso_standards, clauses, and questions

-- Insert ISO Standard
INSERT INTO iso_standards (id, code, name, description, year, active)
VALUES ('iso9001-2015', 'ISO 9001:2015', 'Quality Management Systems', 'Requirements for a quality management system', 2015, TRUE);

-- Insert Clauses (main numbered clauses only for brevity)
INSERT INTO clauses (id, "isoStandardId", number, title, description, weight, "order") VALUES
  ('c4', 'iso9001-2015', '4', 'Context of the Organization', 'Understanding the organization and its context', 1.0, 1),
  ('c5', 'iso9001-2015', '5', 'Leadership', 'Leadership and commitment to the QMS', 1.0, 2),
  ('c6', 'iso9001-2015', '6', 'Planning', 'Actions to address risks and opportunities', 1.0, 3),
  ('c7', 'iso9001-2015', '7', 'Support', 'Resources, competence, awareness, communication, documented information', 1.0, 4),
  ('c8', 'iso9001-2015', '8', 'Operation', 'Operational planning and control', 1.0, 5),
  ('c9', 'iso9001-2015', '9', 'Performance Evaluation', 'Monitoring, measurement, analysis, evaluation, audit, management review', 1.0, 6),
  ('c10', 'iso9001-2015', '10', 'Improvement', 'Nonconformity, corrective action, continual improvement', 1.0, 7);

-- Insert Questions for Each Clause
INSERT INTO questions (id, "clauseId", text, description, type, options, requires_evidence, "order") VALUES
  -- Clause 4
  ('q4_1', 'c4', 'Has the organization identified internal and external issues relevant to its purpose and strategic direction?', NULL, 'YES_NO', NULL, TRUE, 1),
  ('q4_2', 'c4', 'Are the needs and expectations of interested parties determined and reviewed?', NULL, 'YES_NO', NULL, FALSE, 2),
  ('q4_3', 'c4', 'Is the scope of the QMS documented and maintained?', NULL, 'YES_NO', NULL, TRUE, 3),
  -- Clause 5
  ('q5_1', 'c5', 'Has top management demonstrated leadership and commitment to the QMS?', NULL, 'YES_NO', NULL, TRUE, 1),
  ('q5_2', 'c5', 'Is a quality policy established, implemented, and communicated?', NULL, 'YES_NO', NULL, FALSE, 2),
  ('q5_3', 'c5', 'Are roles, responsibilities, and authorities assigned and communicated?', NULL, 'YES_NO', NULL, FALSE, 3),
  -- Clause 6
  ('q6_1', 'c6', 'Are risks and opportunities that could affect the QMS identified and addressed?', NULL, 'YES_NO', NULL, TRUE, 1),
  ('q6_2', 'c6', 'Are quality objectives established at relevant functions and levels?', NULL, 'YES_NO', NULL, FALSE, 2),
  ('q6_3', 'c6', 'Are changes to the QMS planned and managed?', NULL, 'YES_NO', NULL, FALSE, 3),
  -- Clause 7
  ('q7_1', 'c7', 'Are resources determined and provided for the QMS?', NULL, 'YES_NO', NULL, FALSE, 1),
  ('q7_2', 'c7', 'Are personnel competent based on education, training, or experience?', NULL, 'YES_NO', NULL, FALSE, 2),
  ('q7_3', 'c7', 'Are employees aware of the quality policy and their contribution to the QMS?', NULL, 'YES_NO', NULL, FALSE, 3),
  ('q7_4', 'c7', 'Is documented information controlled and maintained?', NULL, 'YES_NO', NULL, TRUE, 4),
  -- Clause 8
  ('q8_1', 'c8', 'Are processes for operational planning and control implemented?', NULL, 'YES_NO', NULL, TRUE, 1),
  ('q8_2', 'c8', 'Are customer requirements for products and services determined and reviewed?', NULL, 'YES_NO', NULL, FALSE, 2),
  ('q8_3', 'c8', 'Is design and development controlled (if applicable)?', NULL, 'YES_NO', NULL, FALSE, 3),
  ('q8_4', 'c8', 'Are controls in place for externally provided processes, products, and services?', NULL, 'YES_NO', NULL, FALSE, 4),
  ('q8_5', 'c8', 'Is production and service provision carried out under controlled conditions?', NULL, 'YES_NO', NULL, FALSE, 5),
  ('q8_6', 'c8', 'Are products and services released only after meeting requirements?', NULL, 'YES_NO', NULL, TRUE, 6),
  ('q8_7', 'c8', 'Are nonconforming outputs identified and controlled?', NULL, 'YES_NO', NULL, TRUE, 7),
  -- Clause 9
  ('q9_1', 'c9', 'Are monitoring, measurement, analysis, and evaluation activities conducted?', NULL, 'YES_NO', NULL, TRUE, 1),
  ('q9_2', 'c9', 'Are internal audits planned and conducted?', NULL, 'YES_NO', NULL, TRUE, 2),
  ('q9_3', 'c9', 'Does management review the QMS at planned intervals?', NULL, 'YES_NO', NULL, TRUE, 3),
  -- Clause 10
  ('q10_1', 'c10', 'Are nonconformities and corrective actions managed?', NULL, 'YES_NO', NULL, TRUE, 1),
  ('q10_2', 'c10', 'Is there evidence of continual improvement of the QMS?', NULL, 'YES_NO', NULL, TRUE, 2);
