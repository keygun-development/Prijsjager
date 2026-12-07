// GitHub's release list (newest first) → download address of the newest published APK, or null.
// A release whose APK is still being built is skipped, so the one before it stays available.
export const latestApk = (releases) =>
  releases.filter((r) => !r.draft && !r.prerelease).flatMap((r) => r.assets).find((a) => a.name.endsWith('.apk') && a.state === 'uploaded')?.browser_download_url ?? null
