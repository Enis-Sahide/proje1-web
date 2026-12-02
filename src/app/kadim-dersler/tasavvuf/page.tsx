"use client";

import React from 'react';
import { MoonStar } from 'lucide-react';
import DisciplineLessonView from '@/components/DisciplineLessonView';

export default function TasavvufPage() {
  return (
    <DisciplineLessonView
      discipline="tasavvuf"
      accessPrefix="tasavvuf"
      pageTitle="Tasavvuf İrfanı & Nefsin 7 Mertebesi"
      pageSubtitle="Anadolu İrfanı, Etvar-ı Seb’a, Vahdet-i Vücud ve İlm-i Huruf"
      bgFromHex="#041b1a"
      bgViaHex="#020b0b"
      loadingLabel="Gönül aynası ve irfan dersleri açılıyor..."
      icon={<MoonStar className="text-emerald-400" size={40} />}
      intros={{
        cirak: {
          title: '1. Derece: Dört Kapı ve Nefsin 7 Mertebesi',
          description:
            'Kendini bilmekten Hakikati tanımaya: Etvar-ı Seb’a (Emmâre’den Kâmile’ye 7 bilinç basamağı), Murakabe ve Halvet der Encümen disiplini.',
        },
        kalfa: {
          title: '2. Derece: İbn Arabî, İlm-i Huruf ve Mesnevî',
          description:
            'Vahdet-i Vücud felsefesi, Âlem-i Misâl, 28 harf ve Esma’nın kozmik nitelikleri ile Mevlânâ’nın dönüşüm sembolizmi.',
        },
        ustat: {
          title: '3. Derece: Letâif-i Seb’a, Fenâ ve Bekâ',
          description:
            'İnsandaki 7 ince ışık merkezi (Letâif), çakra ve Sefirot paralelliği ile benliğin eriyip hakikatte kalıcı olma (Bekâ) ahlakı.',
        },
      }}
    />
  );
}
