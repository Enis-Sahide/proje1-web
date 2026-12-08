import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/apiClient';

interface UnlockedResponse {
  success: boolean;
  isAllUnlocked: boolean;
  unlockedTypes: string[];
  unlockedExpiries?: Record<string, string>;
  dailyGuideExpiresAt?: string | null;
  dailyGuidePlanLabel?: string | null;
}

export function useAnalysisAccess(analysisType: string) {
  const { user, role, isLoading: authLoading } = useAuth();
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [expiresAt, setExpiresAt] = useState<string | null>(null);
  const [dailyGuideExpiresAt, setDailyGuideExpiresAt] = useState<string | null>(null);
  const [dailyGuidePlanLabel, setDailyGuidePlanLabel] = useState<string | null>(null);

  const isMasterOrAdmin = role === 'admin' || role === 'master';

  useEffect(() => {
    // Admin veya Master için tüm analizler doğrudan açık
    if (isMasterOrAdmin) {
      setIsUnlocked(true);
      setDailyGuidePlanLabel(role === 'admin' ? 'Yönetici (Sınırsız)' : 'Usta Üyelik (Ücretsiz Dahil)');
      setLoading(false);
      return;
    }

    // Giriş yapmamış kullanıcı için kilitli
    if (!user && !authLoading) {
      setIsUnlocked(false);
      setLoading(false);
      return;
    }

    if (user) {
      let isMounted = true;
      apiFetch<UnlockedResponse>('/api/user/unlocked-analyses')
        .then((res) => {
          if (!isMounted) return;
          if (res?.dailyGuideExpiresAt) setDailyGuideExpiresAt(res.dailyGuideExpiresAt);
          if (res?.dailyGuidePlanLabel) setDailyGuidePlanLabel(res.dailyGuidePlanLabel);
          if (res?.isAllUnlocked) {
            setIsUnlocked(true);
            setExpiresAt(null);
          } else {
            const types = res?.unlockedTypes || [];
            const target = analysisType.toLowerCase();
            const hasAccess = types.includes(target);
            setIsUnlocked(hasAccess);
            setExpiresAt(res?.unlockedExpiries?.[target] || null);
          }
        })
        .catch((err) => {
          console.error('Error checking analysis access:', err);
          if (isMounted) setIsUnlocked(false);
        })
        .finally(() => {
          if (isMounted) setLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [user, role, isMasterOrAdmin, authLoading, analysisType]);

  return { isUnlocked, loading, expiresAt, dailyGuideExpiresAt, dailyGuidePlanLabel };
}
