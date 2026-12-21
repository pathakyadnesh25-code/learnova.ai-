
-- =========================================================
-- LEARNOVA.AI
-- BATCH 8 - PART 5
-- SECTION 1: EXAMINATION AND SUBJECT CATALOG
-- =========================================================

-- ---------------------------------------------------------
-- 1. EXAMINATION CATALOG
-- ---------------------------------------------------------

insert into public.exams
(name, slug, description, category, conducting_body, is_active, display_order)
values

(
  'JEE Main',
  'jee-main',
  'Preparation for JEE Main engineering entrance examination.',
  'Engineering Entrance',
  'National Testing Agency',
  true,
  1
),

(
  'JEE Advanced',
  'jee-advanced',
  'Preparation for JEE Advanced examination.',
  'Engineering Entrance',
  'JEE Advanced Joint Admission Board',
  true,
  2
),

(
  'NEET UG',
  'neet-ug',
  'Preparation for the National Eligibility cum Entrance Test.',
  'Medical Entrance',
  'National Testing Agency',
  true,
  3
),

(
  'MHT-CET PCM',
  'mht-cet-pcm',
  'Maharashtra engineering entrance preparation for Physics, Chemistry and Mathematics.',
  'State Entrance',
  'State CET Cell Maharashtra',
  true,
  4
),

(
  'MHT-CET PCB',
  'mht-cet-pcb',
  'Maharashtra medical and allied courses entrance preparation for Physics, Chemistry and Biology.',
  'State Entrance',
  'State CET Cell Maharashtra',
  true,
  5
),

(
  'Maharashtra Board Class 8',
  'maharashtra-board-8',
  'Maharashtra State Board Class 8 learning resources.',
  'School Education',
  'Maharashtra State Board',
  true,
  6
),

(
  'Maharashtra Board Class 9',
  'maharashtra-board-9',
  'Maharashtra State Board Class 9 learning resources.',
  'School Education',
  'Maharashtra State Board',
  true,
  7
),

(
  'Maharashtra Board Class 10',
  'maharashtra-board-10',
  'Maharashtra State Board Class 10 learning resources.',
  'School Education',
  'Maharashtra State Board',
  true,
  8
),

(
  'CBSE Class 8',
  'cbse-8',
  'CBSE Class 8 learning resources.',
  'School Education',
  'Central Board of Secondary Education',
  true,
  9
),

(
  'CBSE Class 9',
  'cbse-9',
  'CBSE Class 9 learning resources.',
  'School Education',
  'Central Board of Secondary Education',
  true,
  10
),

(
  'CBSE Class 10',
  'cbse-10',
  'CBSE Class 10 learning resources.',
  'School Education',
  'Central Board of Secondary Education',
  true,
  11
),

(
  'ICSE Class 8',
  'icse-8',
  'ICSE Class 8 learning resources.',
  'School Education',
  'CISCE',
  true,
  12
),

(
  'ICSE Class 9',
  'icse-9',
  'ICSE Class 9 learning resources.',
  'School Education',
  'CISCE',
  true,
  13
),

(
  'ICSE Class 10',
  'icse-10',
  'ICSE Class 10 learning resources.',
  'School Education',
  'CISCE',
  true,
  14
)

on conflict (slug)
do update set
  name = excluded.name,
  description = excluded.description,
  category = excluded.category,
  conducting_body = excluded.conducting_body,
  is_active = excluded.is_active,
  display_order = excluded.display_order,
  updated_at = now();

-- ---------------------------------------------------------
-- 2. SUBJECT CATALOG
-- ---------------------------------------------------------

insert into public.subjects
(exam_id, name, slug, description, display_order, is_active)

select
  e.id,
  s.name,
  s.slug,
  s.description,
  s.display_order,
  true

from (
  values

  -- JEE MAIN
  ('jee-main', 'Physics', 'physics', 'JEE Main Physics', 1),
  ('jee-main', 'Chemistry', 'chemistry', 'JEE Main Chemistry', 2),
  ('jee-main', 'Mathematics', 'mathematics', 'JEE Main Mathematics', 3),

  -- JEE ADVANCED
  ('jee-advanced', 'Physics', 'physics', 'JEE Advanced Physics', 1),
  ('jee-advanced', 'Chemistry', 'chemistry', 'JEE Advanced Chemistry', 2),
  ('jee-advanced', 'Mathematics', 'mathematics', 'JEE Advanced Mathematics', 3),

  -- NEET UG
  ('neet-ug', 'Physics', 'physics', 'NEET Physics', 1),
  ('neet-ug', 'Chemistry', 'chemistry', 'NEET Chemistry', 2),
  ('neet-ug', 'Biology', 'biology', 'NEET Biology', 3),

  -- MHT CET PCM
  ('mht-cet-pcm', 'Physics', 'physics', 'MHT CET Physics', 1),
  ('mht-cet-pcm', 'Chemistry', 'chemistry', 'MHT CET Chemistry', 2),
  ('mht-cet-pcm', 'Mathematics', 'mathematics', 'MHT CET Mathematics', 3),

  -- MHT CET PCB
  ('mht-cet-pcb', 'Physics', 'physics', 'MHT CET Physics', 1),
  ('mht-cet-pcb', 'Chemistry', 'chemistry', 'MHT CET Chemistry', 2),
  ('mht-cet-pcb', 'Biology', 'biology', 'MHT CET Biology', 3),

  -- MAHARASHTRA BOARD CLASS 8
  ('maharashtra-board-8', 'Mathematics', 'mathematics', 'Class 8 Mathematics', 1),
  ('maharashtra-board-8', 'Science', 'science', 'Class 8 Science', 2),
  ('maharashtra-board-8', 'English', 'english', 'Class 8 English', 3),
  ('maharashtra-board-8', 'Marathi', 'marathi', 'Class 8 Marathi', 4),
  ('maharashtra-board-8', 'Social Science', 'social-science', 'Class 8 Social Science', 5),

  -- MAHARASHTRA BOARD CLASS 9
  ('maharashtra-board-9', 'Mathematics', 'mathematics', 'Class 9 Mathematics', 1),
  ('maharashtra-board-9', 'Science', 'science', 'Class 9 Science', 2),
  ('maharashtra-board-9', 'English', 'english', 'Class 9 English', 3),
  ('maharashtra-board-9', 'Marathi', 'marathi', 'Class 9 Marathi', 4),
  ('maharashtra-board-9', 'Social Science', 'social-science', 'Class 9 Social Science', 5),

  -- MAHARASHTRA BOARD CLASS 10
  ('maharashtra-board-10', 'Mathematics', 'mathematics', 'Class 10 Mathematics', 1),
  ('maharashtra-board-10', 'Science', 'science', 'Class 10 Science', 2),
  ('maharashtra-board-10', 'English', 'english', 'Class 10 English', 3),
  ('maharashtra-board-10', 'Marathi', 'marathi', 'Class 10 Marathi', 4),
  ('maharashtra-board-10', 'Social Science', 'social-science', 'Class 10 Social Science', 5),

  -- CBSE CLASS 8
  ('cbse-8', 'Mathematics', 'mathematics', 'CBSE Class 8 Mathematics', 1),
  ('cbse-8', 'Science', 'science', 'CBSE Class 8 Science', 2),
  ('cbse-8', 'English', 'english', 'CBSE Class 8 English', 3),
  ('cbse-8', 'Social Science', 'social-science', 'CBSE Class 8 Social Science', 4),
  ('cbse-8', 'Hindi', 'hindi', 'CBSE Class 8 Hindi', 5),

  -- CBSE CLASS 9
  ('cbse-9', 'Mathematics', 'mathematics', 'CBSE Class 9 Mathematics', 1),
  ('cbse-9', 'Science', 'science', 'CBSE Class 9 Science', 2),
  ('cbse-9', 'English', 'english', 'CBSE Class 9 English', 3),
  ('cbse-9', 'Social Science', 'social-science', 'CBSE Class 9 Social Science', 4),
  ('cbse-9', 'Hindi', 'hindi', 'CBSE Class 9 Hindi', 5),

  -- CBSE CLASS 10
  ('cbse-10', 'Mathematics', 'mathematics', 'CBSE Class 10 Mathematics', 1),
  ('cbse-10', 'Science', 'science', 'CBSE Class 10 Science', 2),
  ('cbse-10', 'English', 'english', 'CBSE Class 10 English', 3),
  ('cbse-10', 'Social Science', 'social-science', 'CBSE Class 10 Social Science', 4),
  ('cbse-10', 'Hindi', 'hindi', 'CBSE Class 10 Hindi', 5),

  -- ICSE CLASS 8
  ('icse-8', 'Mathematics', 'mathematics', 'ICSE Class 8 Mathematics', 1),
  ('icse-8', 'Physics', 'physics', 'ICSE Class 8 Physics', 2),
  ('icse-8', 'Chemistry', 'chemistry', 'ICSE Class 8 Chemistry', 3),
  ('icse-8', 'Biology', 'biology', 'ICSE Class 8 Biology', 4),
  ('icse-8', 'English', 'english', 'ICSE Class 8 English', 5),
  ('icse-8', 'History and Civics', 'history-civics', 'ICSE Class 8 History and Civics', 6),
  ('icse-8', 'Geography', 'geography', 'ICSE Class 8 Geography', 7),

  -- ICSE CLASS 9
  ('icse-9', 'Mathematics', 'mathematics', 'ICSE Class 9 Mathematics', 1),
  ('icse-9', 'Physics', 'physics', 'ICSE Class 9 Physics', 2),
  ('icse-9', 'Chemistry', 'chemistry', 'ICSE Class 9 Chemistry', 3),
  ('icse-9', 'Biology', 'biology', 'ICSE Class 9 Biology', 4),
  ('icse-9', 'English', 'english', 'ICSE Class 9 English', 5),
  ('icse-9', 'History and Civics', 'history-civics', 'ICSE Class 9 History and Civics', 6),
  ('icse-9', 'Geography', 'geography', 'ICSE Class 9 Geography', 7),

  -- ICSE CLASS 10
  ('icse-10', 'Mathematics', 'mathematics', 'ICSE Class 10 Mathematics', 1),
  ('icse-10', 'Physics', 'physics', 'ICSE Class 10 Physics', 2),
  ('icse-10', 'Chemistry', 'chemistry', 'ICSE Class 10 Chemistry', 3),
  ('icse-10', 'Biology', 'biology', 'ICSE Class 10 Biology', 4),
  ('icse-10', 'English', 'english', 'ICSE Class 10 English', 5),
  ('icse-10', 'History and Civics', 'history-civics', 'ICSE Class 10 History and Civics', 6),
  ('icse-10', 'Geography', 'geography', 'ICSE Class 10 Geography', 7)

) as s(exam_slug, name, slug, description, display_order)

join public.exams e
  on e.slug = s.exam_slug

on conflict (exam_id, slug)
do update set
  name = excluded.name,
  description = excluded.description,
  display_order = excluded.display_order,
  is_active = excluded.is_active,
  updated_at = now();

-- =========================================================
-- 3. CATALOG VERIFICATION
-- =========================================================

select
  e.name as examination,
  count(s.id) as subject_count
from public.exams e
left join public.subjects s
  on s.exam_id = e.id
group by e.id, e.name, e.display_order
order by e.display_order;

-- =========================================================
-- END OF EXAM CATALOG
-- =========================================================
