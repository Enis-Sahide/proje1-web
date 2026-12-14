import { db } from '@/db/client';
import { guestOrders, hdGates } from '@/db/schema';
import { json, errorJson } from '@/lib/http/cors';
import { eq } from 'drizzle-orm';
import moment from 'moment-timezone';
import { generateAstrologyChart, calculateDraconicChart, calculateHarmonicChart } from '@/features/astrology/engine/AstrologyEngine';
import { getKabbalahAnalysis } from '@/features/astrology/engine/KabbalahInterpretations';
import { getEsotericPlanetInterpretation } from '@/features/astrology/engine/KabbalahPlanetInterpretations';
import { CareerEngine } from '@/features/astrology/engine/CareerEngine';
import { generateChart } from '@/utils/HumanDesignEngine';
import { calculateIncarnationAnalysis } from '@/features/astrology/engine/IncarnationEngine';
import { synthesizeCosmicMatrix } from '@/features/astrology/engine/CosmicMatrixEngine';
import { getDruidTreeByDate } from '@/features/astrology/engine/DruidTreeEngine';
import { analyzePersonalSymbolCodes } from '@/features/numerology/engine/SymbolCodeEngine';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    
    if (!token) {
      return errorJson('İndirme belirteci eksik', 400);
    }
    
    // Check if downloadToken matches and paymentStatus is success
    const [order] = await db.select()
      .from(guestOrders)
      .where(eq(guestOrders.downloadToken, token));
      
    if (!order) {
      return errorJson('Geçersiz veya süresi dolmuş indirme belirteci', 404);
    }
    
    if (order.paymentStatus !== 'success') {
      return errorJson('Bu sipariş için ödeme tamamlanmamış', 402);
    }
    
    // Tekil analiz doğrudan indirme bağlantısı 24 saat geçerlidir
    const orderAgeMs = Date.now() - new Date(order.createdAt).getTime();
    if (orderAgeMs > 24 * 60 * 60 * 1000) {
      return errorJson('İndirme bağlantısının 24 saatlik geçerlilik süresi dolmuştur', 410);
    }

    if (
      order.analysisType.startsWith('membership-') ||
      order.analysisType.startsWith('daily-guide') ||
      order.analysisType === 'numerology'
    ) {
      return json({
        success: true,
        analysisType: order.analysisType,
        email: order.email,
        birthData: order.birthData,
        result: null,
      });
    }

    if (order.analysisType === 'symbol-codes' || order.analysisType === 'symbol_codes') {
      const bData = (order.birthData || {}) as any;
      const symbolCodesResult = analyzePersonalSymbolCodes(
        bData.fullName || bData.name || 'Misafir',
        bData.localDate || '1990-01-01',
        bData.localTime || undefined,
        bData.cityData && typeof bData.cityData.lat === 'number'
          ? {
              lat: bData.cityData.lat,
              lon: bData.cityData.lon,
              name: bData.cityData.name,
            }
          : undefined
      );
      return json({
        success: true,
        analysisType: 'symbol-codes',
        email: order.email,
        birthData: order.birthData,
        result: { symbolCodesResult },
      });
    }

    const { localDate, localTime, cityData } = order.birthData as any;
    
    const momentObj = moment.tz(`${localDate} ${localTime}:00`, 'YYYY-MM-DD HH:mm:ss', cityData.tz);
    const dateObj = momentObj.toDate();
    
    if (isNaN(dateObj.getTime())) {
      return errorJson('Doğum bilgileri geçersiz tarih formatı içeriyor.', 400);
    }
    
    let resultData: any = {};
    
    if (order.analysisType === 'kabbalah') {
      // Calculate all 4 charts
      const assiahChart = await generateAstrologyChart(dateObj, cityData, false);
      const yetzirahChart = calculateDraconicChart(assiahChart);
      const beriyahChart = calculateHarmonicChart(assiahChart, 9);
      const atzilutChart = await generateAstrologyChart(dateObj, cityData, true); // Heliocentric

      // Generate Kabbalah Tree of Life 3-Pillar & 4-World analysis from actual natal chart
      const kabbalahAnalysis = getKabbalahAnalysis(localDate, assiahChart);

      // Pre-calculate interpretations for planets in all 4 worlds
      const worlds = ['assiah', 'yetzirah', 'beriyah', 'atzilut'] as const;
      const charts = {
        assiah: assiahChart,
        yetzirah: yetzirahChart,
        beriyah: beriyahChart,
        atzilut: atzilutChart
      };

      const interpretations: Record<string, Record<string, { title: string; content: string }>> = {
        assiah: {},
        yetzirah: {},
        beriyah: {},
        atzilut: {}
      };

      for (const world of worlds) {
        const chart = charts[world];
        const isYetzirah = world === 'yetzirah';
        const isBeriyah = world === 'beriyah';
        const isAtzilut = world === 'atzilut';

        for (const p of chart.planets) {
          const interp = getEsotericPlanetInterpretation(
            p.name,
            p.sign,
            p.house,
            isYetzirah,
            isBeriyah,
            isAtzilut,
            p.isRetrograde
          );
          interpretations[world][p.name] = interp;
        }
      }
      
      resultData = {
        charts,
        kabbalahAnalysis,
        interpretations
      };
    } else if (order.analysisType === 'human-design' || order.analysisType === 'human_design') {
      const chartData = generateChart(dateObj);
      const gates = await db.select().from(hdGates);
      resultData = {
        chartData,
        gatesData: gates
      };
    } else if (order.analysisType === 'incarnation' || order.analysisType === 'karmic') {
      const natalChart = await generateAstrologyChart(dateObj, cityData, false);
      const incarnation = calculateIncarnationAnalysis(natalChart, dateObj);
      resultData = {
        natalChart,
        incarnation
      };
    } else if (order.analysisType === 'cosmic-matrix' || order.analysisType === 'cosmic_matrix') {
      const natalChart = await generateAstrologyChart(dateObj, cityData, false);
      const hdChart = generateChart(dateObj);
      const planetsInput = (natalChart.planets || []).map((p: any) => ({
        ...p,
        degree: p.absDegree ?? p.signDegree ?? 0
      }));
      const cosmicMatrix = synthesizeCosmicMatrix(planetsInput, natalChart.aspects, hdChart);

      const parts = localDate.split('-');
      const druidTree = getDruidTreeByDate(parseInt(parts[2], 10) || 1, parseInt(parts[1], 10) || 1);

      resultData = {
        natalChart,
        hdChart,
        cosmicMatrix,
        druidTree
      };
    } else if (order.analysisType === 'career' || order.analysisType === 'kariyer') {
      const fullName = (order.birthData as any)?.fullName || (order.birthData as any)?.name || 'Danışan';
      const careerResult = await CareerEngine.analyze(
        fullName,
        localDate,
        localTime,
        cityData
      );
      resultData = {
        careerResult
      };
    } else if (order.analysisType.startsWith('daily-guide')) {
      resultData = {
        dailyGuideActivated: true,
        planId: order.analysisType,
      };
    } else {
      // Standard Esoteric Astrology Chart
      const assiahChart = await generateAstrologyChart(dateObj, cityData, false);
      resultData = {
        chartData: assiahChart
      };
    }
    
    return json({
      success: true,
      email: order.email,
      name: (order.birthData as any)?.name || '',
      analysisType: order.analysisType,
      birthData: order.birthData,
      result: resultData
    });
  } catch (error: any) {
    console.error('Guest download error:', error);
    return errorJson('Veriler hesaplanamadı: ' + error.message, 500);
  }
}
