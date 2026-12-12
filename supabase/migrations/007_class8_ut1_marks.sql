CREATE TEMP TABLE class8_ut1_sheet (
  roll_no text PRIMARY KEY,
  marks jsonb NOT NULL
) ON COMMIT DROP;

INSERT INTO class8_ut1_sheet (roll_no, marks) VALUES
  ('1', '{"english":14,"hindi":19,"mathematics":12,"science":18,"social_studies":16,"computer":19,"gk":null,"sanskrit":null}'),
  ('2', '{"english":14,"hindi":19,"mathematics":12,"science":18,"social_studies":16,"computer":20,"gk":null,"sanskrit":null}'),
  ('3', '{"english":9,"hindi":null,"mathematics":8,"science":15,"social_studies":null,"computer":15,"gk":null,"sanskrit":null}'),
  ('4', '{"english":17,"hindi":20,"mathematics":15,"science":19,"social_studies":15,"computer":20,"gk":null,"sanskrit":null}'),
  ('5', '{"english":11,"hindi":17,"mathematics":10,"science":14,"social_studies":15,"computer":18,"gk":null,"sanskrit":null}'),
  ('6', '{"english":12,"hindi":19,"mathematics":12,"science":17,"social_studies":14,"computer":20,"gk":null,"sanskrit":null}'),
  ('7', '{"english":16,"hindi":20,"mathematics":9,"science":18,"social_studies":17,"computer":18,"gk":null,"sanskrit":null}'),
  ('8', '{"english":13,"hindi":19,"mathematics":11,"science":19,"social_studies":15,"computer":20,"gk":null,"sanskrit":null}'),
  ('9', '{"english":13,"hindi":19,"mathematics":11,"science":18,"social_studies":17,"computer":19,"gk":null,"sanskrit":null}'),
  ('10', '{"english":17,"hindi":20,"mathematics":15,"science":20,"social_studies":18,"computer":20,"gk":null,"sanskrit":null}'),
  ('11', '{"english":8,"hindi":17,"mathematics":5,"science":14,"social_studies":12,"computer":18,"gk":null,"sanskrit":null}'),
  ('12', '{"english":null,"hindi":19,"mathematics":null,"science":null,"social_studies":15,"computer":null,"gk":null,"sanskrit":null}'),
  ('13', '{"english":11,"hindi":18,"mathematics":6,"science":12,"social_studies":11,"computer":17,"gk":null,"sanskrit":null}'),
  ('14', '{"english":17,"hindi":20,"mathematics":18,"science":20,"social_studies":19,"computer":18,"gk":null,"sanskrit":null}'),
  ('15', '{"english":13,"hindi":17,"mathematics":7,"science":19,"social_studies":10,"computer":18,"gk":null,"sanskrit":null}'),
  ('16', '{"english":16,"hindi":19,"mathematics":13,"science":18,"social_studies":16,"computer":19,"gk":null,"sanskrit":null}'),
  ('17', '{"english":13,"hindi":20,"mathematics":9,"science":19,"social_studies":17,"computer":20,"gk":null,"sanskrit":null}'),
  ('18', '{"english":8,"hindi":18,"mathematics":null,"science":null,"social_studies":13,"computer":null,"gk":null,"sanskrit":null}'),
  ('19', '{"english":12,"hindi":19,"mathematics":5,"science":19,"social_studies":12,"computer":17,"gk":null,"sanskrit":null}'),
  ('20', '{"english":17,"hindi":19,"mathematics":9,"science":17,"social_studies":15,"computer":null,"gk":null,"sanskrit":null}'),
  ('21', '{"english":4,"hindi":17,"mathematics":7,"science":17,"social_studies":14,"computer":20,"gk":null,"sanskrit":null}'),
  ('22', '{"english":4,"hindi":16,"mathematics":4,"science":null,"social_studies":11,"computer":5,"gk":null,"sanskrit":null}'),
  ('23', '{"english":9,"hindi":16,"mathematics":3,"science":13,"social_studies":12,"computer":16,"gk":null,"sanskrit":null}');

DO $$
DECLARE
  matched_students integer;
  distinct_rolls integer;
BEGIN
  SELECT count(*), count(DISTINCT record.roll_no) INTO matched_students, distinct_rolls
  FROM public.classpulse_portfolio_records AS record
  JOIN public.institutions AS institution ON institution.id = record.institution_id
  JOIN class8_ut1_sheet AS sheet
    ON sheet.roll_no = record.roll_no

  WHERE institution.code = 'DWPS-BANDA'
    AND record.payload->>'className' = '8';

  IF matched_students <> 23 OR distinct_rolls <> 23 THEN
    RAISE EXCEPTION 'Expected 23 unique Class 8 portfolios; found % rows and % rolls', matched_students, distinct_rolls;
  END IF;
END $$;

WITH subject_order(subject_code, position) AS (
  VALUES
    ('english', 1),
    ('hindi', 2),
    ('mathematics', 3),
    ('science', 4),
    ('social_studies', 5),
    ('computer', 6),
    ('gk', 7),
    ('sanskrit', 8)
)
UPDATE public.classpulse_portfolio_records AS record
SET payload = jsonb_set(
  record.payload,
  '{academicMarks}',
  (
    SELECT jsonb_agg(merged.mark ORDER BY merged.position)
    FROM (
      SELECT
        CASE
          WHEN mark.value->>'examCode' = 'ut1'
            AND mark.value->>'marksObtained' IS NULL
            AND sheet.marks->(mark.value->>'subjectCode') IS NOT NULL
            AND sheet.marks->(mark.value->>'subjectCode') <> 'null'::jsonb
          THEN jsonb_set(
            mark.value,
            '{marksObtained}',
            sheet.marks->(mark.value->>'subjectCode'),
            true
          )
          ELSE mark.value
        END AS mark,
        mark.ordinality AS position
      FROM jsonb_array_elements(COALESCE(record.payload->'academicMarks', '[]'::jsonb))
        WITH ORDINALITY AS mark(value, ordinality)

      UNION ALL

      SELECT
        jsonb_build_object(
          'subjectCode', subject.subject_code,
          'examCode', 'ut1',
          'marksObtained', sheet.marks->subject.subject_code,
          'status', 'present'
        ),
        1000 + subject.position
      FROM subject_order AS subject
      WHERE NOT EXISTS (
        SELECT 1
        FROM jsonb_array_elements(COALESCE(record.payload->'academicMarks', '[]'::jsonb)) AS existing(value)
        WHERE existing.value->>'examCode' = 'ut1'
          AND existing.value->>'subjectCode' = subject.subject_code
      )
    ) AS merged
  ),
  true
)
FROM public.institutions AS institution, class8_ut1_sheet AS sheet
WHERE record.institution_id = institution.id
  AND institution.code = 'DWPS-BANDA'
  AND record.payload->>'className' = '8'
  AND record.roll_no = sheet.roll_no
;
