export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const g = globalThis as unknown as { __7layersInstagramSchedulerStarted?: boolean };
    if (g.__7layersInstagramSchedulerStarted) return;
    g.__7layersInstagramSchedulerStarted = true;

    const runCheck = async () => {
      try {
        const { checkAndRunDailyInstagramAutoPost } = await import(
          '@/lib/social/instagramPublisher'
        );
        await checkAndRunDailyInstagramAutoPost();
      } catch (err) {
        console.error('[instrumentation] Instagram auto-post check error:', err);
      }
    };

    // Sunucu ayağa kalktıktan 25 sn sonra ilk kontrol, ardından her 60 saniyede bir kontrol
    const initTimer = setTimeout(runCheck, 25_000);
    if (typeof initTimer.unref === 'function') initTimer.unref();

    const interval = setInterval(runCheck, 60_000);
    if (typeof interval.unref === 'function') interval.unref();
  }
}
