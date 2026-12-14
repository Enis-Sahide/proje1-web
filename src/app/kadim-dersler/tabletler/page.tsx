"use client";

import React from 'react';
import { ScrollText } from 'lucide-react';
import DisciplineLessonView from '@/components/DisciplineLessonView';

export default function KadimTabletlerPage() {
  return (
    <DisciplineLessonView
      discipline="tabletler"
      accessPrefix="tabletler"
      pageTitle="Kadim Tabletler & Yazıtlar"
      pageSubtitle="Sümer, Babil, Akad ve Hermetik Tablet Okumaları"
      bgFromHex="#1c1507"
      bgViaHex="#090702"
      loadingLabel="Kadim tablet arşivleri açılıyor..."
      icon={<ScrollText className="text-amber-300" size={40} />}
      intros={{
        cirak: {
          title: '1. Derece: Sümer Kil Tabletleri & İlk Yazılı Hafıza',
          description:
            'Nippur ve Ninova kütüphanelerinden günümüze ulaşan çivi yazılı Sümer tabletleri: Yaratılış, Tufan (Ziusudra / Atrahasis), Gılgamış Destanı ve ME yasalarının sembolik okumaları.',
        },
        kalfa: {
          title: '2. Derece: Babil-Akad Kozmolojisi & Gök Tabletleri',
          description:
            'Enuma Eliş yaratılış tabletleri, İştar’ın Yeraltına İnişi (7 Kapı inisiyasyonu) ve MUL.APIN / Enuma Anu Enlil gök gözlem tabletlerinin ezoterik astrolojiyle bağları.',
        },
        ustat: {
          title: '3. Derece: Mısır Papirüsleri, Şabaka Taşı & Gnosis Kodeksleri',
          description:
            'Pert Em Hru (Işığa Çıkış) papirüslerinde Ma’at’ın tüy tartısı, Şabaka Taşı’nda Kalp (Sia) ve Söz (Hu / Logos) yaratılışı, Kiros Silindiri, Nag Hammadi kodeksleri ve 4 katmanlı içsel tablet okuma sanatı.',
        },
      }}
    />
  );
}
