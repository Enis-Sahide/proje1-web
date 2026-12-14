"use client";

import React from 'react';
import { Hand } from 'lucide-react';
import DisciplineLessonView from '@/components/DisciplineLessonView';
import InteractivePalmSvgAtlas from '@/components/InteractivePalmSvgAtlas';

export default function IlmiKiyafetLessonPage() {
  return (
    <DisciplineLessonView
      discipline="ilm_i_kiyafet"
      accessPrefix="ilm_i_kiyafet"
      pageTitle="İlm-i Kıyâfet, El & Beden Mizacı"
      pageSubtitle="İbn Sînâ Ahlat-ı Erbaa (4 Mizaç), Marifetnâme Fizyonomisi ve İlm-i Kef Okumaları"
      bgFromHex="#1f1606"
      bgViaHex="#090703"
      loadingLabel="Kadim mizaç ve İlm-i Kef külliyatı açılıyor..."
      icon={<Hand className="text-amber-300" size={40} />}
      visualAtlas={<InteractivePalmSvgAtlas />}
      intros={{
        cirak: {
          title: '1. Derece: Anasır-ı Erbaa, İbn Sînâ 4 Mizaç & El Elementleri',
          description:
            'El-Kânûn fi’t-Tıb’da dört temel nitelik (Sıcak, Soğuk, Kuru, Nemli), Demevî-Safravî-Balgamî-Sevdavî mizaçların bedensel tezahürleri, Ayurveda Dosha karşılıkları ve Ateş-Toprak-Hava-Su el formlarının anatomik tanımı.',
        },
        kalfa: {
          title: '2. Derece: İlm-i Kef — 7 Gezegen Tepesi (Cibâl-i Seb’a) & 5 Ana Hat',
          description:
            'Avuç içindeki Jüpiter, Satürn, Güneş, Merkür, Venüs, Ay ve Mars tepelerinin astrolojik yöneticilikleri; Hayat, Akıl, Kalp, Kader ve Güneş çizgilerinin sağ (kesbî/iradî) ve sol (fıtrî/doğuştan) eldeki karşılaştırmalı okunuşu.',
        },
        ustat: {
          title: '3. Derece: Marifetnâme Kıyâfetnâmesi, Harita Çapraz Uyumu & Hıfzıssıhha',
          description:
            'Erzurumlu İbrahim Hakkı ve Râzî geleneğinde suretten sirete feraset ilkeleri, doğum haritası element dengesi ile fiziksel beden mizacının çapraz sentezi ve mizaca özgü beslenme-nefes (Pranayama) dengeleme sanatı.',
        },
      }}
    />
  );
}
