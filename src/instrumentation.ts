export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      const { ensureServerFontConfig } = await import('@/lib/social/serverFontConfig');
      ensureServerFontConfig();
    } catch (err) {
      console.warn('[instrumentation] Font config init warning:', err);
    }

    const g = globalThis as unknown as { __7layersSocialSchedulerStarted?: boolean };
    if (g.__7layersSocialSchedulerStarted) return;
    g.__7layersSocialSchedulerStarted = true;

    const runCheck = async () => {
      try {
        const { checkAndRunDailyInstagramAutoPost } = await import(
          '@/lib/social/instagramPublisher'
        );
        await checkAndRunDailyInstagramAutoPost();
      } catch (err) {
        console.error('[instrumentation] Instagram auto-post check error:', err);
      }

      try {
        const { checkAndRunDailyYoutubeAutoPost } = await import(
          '@/lib/social/youtubePublisher'
        );
        await checkAndRunDailyYoutubeAutoPost();
      } catch (err) {
        console.error('[instrumentation] YouTube auto-post check error:', err);
      }
    };

    const initTimer = setTimeout(runCheck, 25_000);
    if (typeof initTimer.unref === 'function') initTimer.unref();

    const interval = setInterval(runCheck, 60_000);
    if (typeof interval.unref === 'function') interval.unref();
  }
}
