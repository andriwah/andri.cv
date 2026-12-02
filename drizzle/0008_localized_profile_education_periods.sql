UPDATE profile_drafts AS profile
SET content = jsonb_set(
  profile.content,
  '{education}',
  COALESCE(
    (
      SELECT jsonb_agg(
        CASE
          WHEN jsonb_typeof(item->'period') = 'string' THEN jsonb_set(
            item,
            '{period}',
            jsonb_build_object(
              'id', item->>'period',
              'en', CASE item->>'period'
                WHEN 'Agustus 2022–Februari 2023' THEN 'August 2022–February 2023'
                ELSE replace(item->>'period', '–sekarang', '–present')
              END
            )
          )
          ELSE item
        END ORDER BY entry.ordinality
      )
      FROM jsonb_array_elements(profile.content->'education') WITH ORDINALITY AS entry(item, ordinality)
    ),
    '[]'::jsonb
  )
)
WHERE jsonb_typeof(profile.content->'education') = 'array';
--> statement-breakpoint
UPDATE profile_publications AS profile
SET content = jsonb_set(
  profile.content,
  '{education}',
  COALESCE(
    (
      SELECT jsonb_agg(
        CASE
          WHEN jsonb_typeof(item->'period') = 'string' THEN jsonb_set(
            item,
            '{period}',
            jsonb_build_object(
              'id', item->>'period',
              'en', CASE item->>'period'
                WHEN 'Agustus 2022–Februari 2023' THEN 'August 2022–February 2023'
                ELSE replace(item->>'period', '–sekarang', '–present')
              END
            )
          )
          ELSE item
        END ORDER BY entry.ordinality
      )
      FROM jsonb_array_elements(profile.content->'education') WITH ORDINALITY AS entry(item, ordinality)
    ),
    '[]'::jsonb
  )
)
WHERE jsonb_typeof(profile.content->'education') = 'array';
