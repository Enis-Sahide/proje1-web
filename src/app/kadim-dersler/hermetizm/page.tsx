"use client";

import React from 'react';
import { Flame } from 'lucide-react';
import DisciplineLessonView from '@/components/DisciplineLessonView';

export default function HermetizmPage() {
  return (
    <DisciplineLessonView
      discipline="hermetizm"
      accessPrefix="hermetizm"
      pageTitle="Hermetizm & İçsel Simya"
      pageSubtitle="Corpus Hermeticum, 7 Evrensel Yasa ve Magnum Opus"
      bgFromHex="#1f1404"
      bgViaHex="#0a0702"
      loadingLabel="Hermetik yazıtlar açılıyor..."
      icon={<Flame className="text-amber-400" size={40} />}
      intros={{
        cirak: {
          title: '1. Derece: Hermetik Felsefe ve 7 Evrensel Yasa',
          description:
            'Astroloji, Kabala, Tarot ve Sembolizmin ortak felsefi anayasası: Hermes Trismegistus geleneği, Zümrüt Tablet ve Kybalion’un 7 Evrensel Yasası.',
        },
        kalfa: {
          title: '2. Derece: Magnum Opus ve İçsel Simya',
          description:
            'Nigredo, Albedo, Citrinitas ve Rubedo aşamaları, Paracelsus’un Tria Prima ilkeleri ve zihinsel dönüşüm (Mental Transmutation) sanatı.',
        },
        ustat: {
          title: '3. Derece: Simya Psikolojisi ve Felsefe Taşı',
          description:
            'Carl Jung’un simya okumaları, Gölge ve Kutsal Birleşme (Coniunctio) üzerinden gündelik hayatta kalıcı Hermetik inisiyasyon.',
        },
      }}
    />
  );
}
