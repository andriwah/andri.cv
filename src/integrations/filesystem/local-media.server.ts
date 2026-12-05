import { lstat, mkdir, readFile, readdir, realpath, rename, rm, writeFile } from 'node:fs/promises'
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'
import { randomUUID } from 'node:crypto'

import type { MediaKind } from '../../modules/media/types'

const extensionByKind: Record<MediaKind, readonly string[]> = {
  project_image: ['jpg', 'png', 'webp'],
  logo_image: ['jpg', 'png', 'webp'],
  home_image: ['jpg', 'png', 'webp'],
  cv_pdf: ['pdf'],
}

const configuredRoot = () =>
  resolve(
    process.env.UPLOAD_DIR ??
      process.env.UPLOAD_DIR_DEV ??
      join(process.cwd(), '.tools', 'state', 'uploads', 'dev'),
  )

const assertSafeRoot = (root: string) => {
  if (!isAbsolute(root)) throw new Error('Media storage root must be absolute.')
  const blockedRoots = ['public', 'src', 'dist', 'static'].map((directory) =>
    resolve(process.cwd(), directory),
  )
  if (
    blockedRoots.some((blocked) => {
      const pathFromBlocked = relative(blocked, root)
      return (
        pathFromBlocked === '' ||
        (!pathFromBlocked.startsWith(`..${sep}`) && pathFromBlocked !== '..')
      )
    })
  )
    throw new Error('Media storage root cannot be served as application content.')
}

const rootDirectory = async () => {
  const root = configuredRoot()
  assertSafeRoot(root)
  await mkdir(root, { recursive: true, mode: 0o700 })
  const canonicalRoot = await realpath(root)
  assertSafeRoot(canonicalRoot)
  return canonicalRoot
}

const parseStorageKey = (storageKey: string) => {
  const match =
    /^(project_image|logo_image|home_image|cv_pdf)\/([0-9a-f-]{36})\.(jpg|png|webp|pdf)$/i.exec(
      storageKey,
    )
  if (!match) throw new Error('Invalid media storage key.')
  const kind = match[1] as MediaKind
  const extension = match[3].toLowerCase()
  if (!extension || !extensionByKind[kind].includes(extension))
    throw new Error('Invalid media storage extension.')
  return { kind, fileName: `${match[2]}.${extension}` }
}

const checkedFilePath = async (storageKey: string) => {
  const { kind, fileName } = parseStorageKey(storageKey)
  const root = await rootDirectory()
  const directory = resolve(root, kind)
  const path = resolve(directory, fileName)
  const pathFromRoot = relative(root, path)
  if (pathFromRoot.startsWith(`..${sep}`) || pathFromRoot === '..' || isAbsolute(pathFromRoot))
    throw new Error('Media storage key escaped its root.')
  await mkdir(directory, { recursive: true, mode: 0o700 })
  const directoryStat = await lstat(directory)
  if (!directoryStat.isDirectory() || directoryStat.isSymbolicLink())
    throw new Error('Media directory is not a regular directory.')
  return path
}

export const writeLocalMedia = async (
  kind: MediaKind,
  id: string,
  extension: string,
  bytes: Uint8Array,
) => {
  if (!extensionByKind[kind].includes(extension)) throw new Error('Invalid media extension.')
  const storageKey = `${kind}/${id}.${extension}`
  const path = await checkedFilePath(storageKey)
  const temporaryPath = join(dirname(path), `.tmp-${randomUUID()}`)
  try {
    await writeFile(temporaryPath, bytes, { flag: 'wx', mode: 0o600 })
    await rename(temporaryPath, path)
    return storageKey
  } catch (error) {
    await rm(temporaryPath, { force: true }).catch(() => undefined)
    throw error
  }
}

export const readLocalMedia = async (storageKey: string) => {
  const path = await checkedFilePath(storageKey)
  const fileStat = await lstat(path)
  if (!fileStat.isFile() || fileStat.isSymbolicLink()) throw new Error('Media file is unavailable.')
  return readFile(path)
}

export const removeLocalMedia = async (storageKey: string) => {
  const path = await checkedFilePath(storageKey)
  const fileStat = await lstat(path).catch((error: unknown) => {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT')
      return null
    throw error
  })
  if (!fileStat) return
  if (!fileStat.isFile() || fileStat.isSymbolicLink()) throw new Error('Media file is unavailable.')
  await rm(path)
}

export const listLocalMediaFiles = async () => {
  const root = await rootDirectory()
  const result: Array<{ storageKey: string; modifiedAt: Date }> = []
  for (const kind of ['project_image', 'logo_image', 'home_image', 'cv_pdf'] as const) {
    const directory = resolve(root, kind)
    const directoryStat = await lstat(directory).catch((error: unknown) => {
      if (typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT')
        return null
      throw error
    })
    if (!directoryStat) continue
    if (!directoryStat.isDirectory() || directoryStat.isSymbolicLink())
      throw new Error('Media directory is not a regular directory.')
    for (const fileName of await readdir(directory)) {
      const extension = fileName.split('.').at(-1)?.toLowerCase()
      if (
        !/^[0-9a-f-]{36}\.(jpg|png|webp|pdf)$/i.test(fileName) ||
        !extension ||
        !extensionByKind[kind].includes(extension)
      )
        continue
      const path = resolve(directory, fileName)
      const fileStat = await lstat(path)
      if (!fileStat.isFile() || fileStat.isSymbolicLink()) continue
      result.push({ storageKey: `${kind}/${fileName}`, modifiedAt: fileStat.mtime })
    }
  }
  return result
}
