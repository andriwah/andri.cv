import { Pool } from 'pg'

type ProfileRow = {
  content: unknown
  cv_media_id: string | null
  logo_light_media_id: string | null
  logo_dark_media_id: string | null
  home_image_one_media_id: string | null
  home_image_two_media_id: string | null
  home_map_media_id: string | null
  updated_at: Date
}
type ProfileState = { draft: ProfileRow | null; publication: ProfileRow | null }

const createTestDatabasePool = () => {
  const databaseUrl = process.env.DATABASE_URL_TEST
  if (!databaseUrl) throw new Error('DATABASE_URL_TEST is required for profile tests.')
  const parsedUrl = new URL(databaseUrl)
  const isLoopback = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(parsedUrl.hostname)
  if (!isLoopback || parsedUrl.port !== '5432' || parsedUrl.pathname !== '/andri_test')
    throw new Error('Profile tests can only access the local andri_test database.')
  return new Pool({ connectionString: databaseUrl })
}

const readProfileState = async (pool: Pool): Promise<ProfileState> => {
  const [drafts, publications] = await Promise.all([
    pool.query<ProfileRow>(
      'SELECT content, cv_media_id, logo_light_media_id, logo_dark_media_id, home_image_one_media_id, home_image_two_media_id, home_map_media_id, updated_at FROM profile_drafts WHERE id = $1',
      ['main'],
    ),
    pool.query<ProfileRow>(
      'SELECT content, cv_media_id, logo_light_media_id, logo_dark_media_id, home_image_one_media_id, home_image_two_media_id, home_map_media_id, updated_at FROM profile_publications WHERE id = $1',
      ['main'],
    ),
  ])
  return {
    draft: drafts.rows.at(0) ?? null,
    publication: publications.rows.at(0) ?? null,
  }
}

const restoreProfileRow = async (
  pool: Pool,
  table: 'profile_drafts' | 'profile_publications',
  row: ProfileRow | null,
) => {
  if (!row) {
    await pool.query(`DELETE FROM ${table} WHERE id = $1`, ['main'])
    return
  }
  await pool.query(
    `INSERT INTO ${table} (id, content, cv_media_id, logo_light_media_id, logo_dark_media_id, home_image_one_media_id, home_image_two_media_id, home_map_media_id, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     ON CONFLICT (id) DO UPDATE SET content = EXCLUDED.content, cv_media_id = EXCLUDED.cv_media_id,
     logo_light_media_id = EXCLUDED.logo_light_media_id, logo_dark_media_id = EXCLUDED.logo_dark_media_id,
     home_image_one_media_id = EXCLUDED.home_image_one_media_id, home_image_two_media_id = EXCLUDED.home_image_two_media_id,
     home_map_media_id = EXCLUDED.home_map_media_id, updated_at = EXCLUDED.updated_at`,
    [
      'main',
      row.content,
      row.cv_media_id,
      row.logo_light_media_id,
      row.logo_dark_media_id,
      row.home_image_one_media_id,
      row.home_image_two_media_id,
      row.home_map_media_id,
      row.updated_at,
    ],
  )
}

export const withPreservedProfileState = async <T>(
  operation: (options: { clearPublication: () => Promise<void> }) => Promise<T>,
): Promise<T> => {
  const pool = createTestDatabasePool()
  try {
    const initialState = await readProfileState(pool)
    let outcome: { status: 'success'; value: T } | { status: 'failure'; error: unknown }
    try {
      outcome = {
        status: 'success',
        value: await operation({
          clearPublication: async () => {
            await pool.query('DELETE FROM profile_publications WHERE id = $1', ['main'])
          },
        }),
      }
    } catch (error) {
      outcome = { status: 'failure', error }
    }
    let restoreError: unknown
    try {
      await Promise.all([
        restoreProfileRow(pool, 'profile_drafts', initialState.draft),
        restoreProfileRow(pool, 'profile_publications', initialState.publication),
      ])
      const restoredState = await readProfileState(pool)
      if (JSON.stringify(restoredState) !== JSON.stringify(initialState))
        throw new Error('Profile draft and publication test state could not be restored.')
    } catch (error) {
      restoreError = error
    }
    if (restoreError !== undefined) throw restoreError
    if (outcome.status === 'failure') throw outcome.error
    return outcome.value
  } finally {
    await pool.end()
  }
}
