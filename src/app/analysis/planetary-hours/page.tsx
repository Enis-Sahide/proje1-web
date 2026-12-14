'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Clock, MapPin, Search, Loader2, Calendar, Sun, Moon, ChevronLeft, ChevronRight, ChevronDown, ChevronUp, RotateCcw, Sparkles, X, Info } from 'lucide-react';
import { getPlanetaryHours, getPlanetInfo, PLANET_DAY_GUIDELINES, PLANET_HOUR_GUIDELINES, getHourDayHarmony } from '@/utils/PlanetaryHours';
import { useAuth } from '@/context/AuthContext';

export default function PlanetaryHoursPage() {
  const router = useRouter();
  const { birthProfile } = useAuth();
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [showFutureQuery, setShowFutureQuery] = useState<boolean>(false);
  const [appointmentTime, setAppointmentTime] = useState<string>('');
  const [expandedHourKey, setExpandedHourKey] = useState<string | null>(null);
  const autoExpandedInitialRef = useRef(false);
  const [location, setLocation] = useState({ lat: 41.0082, lon: 28.9784, name: 'İSTANBUL' });
  const profileLocAppliedRef = useRef(false);

  useEffect(() => {
    if (!birthProfile || profileLocAppliedRef.current) return;
    const saved = typeof window !== 'undefined' ? localStorage.getItem('last_planet_hours_location') : null;
    const profCity = birthProfile.currentCity || birthProfile.birthCity;
    if (!saved && profCity && typeof profCity.lat === 'number' && typeof profCity.lon === 'number') {
      setLocation({ lat: profCity.lat, lon: profCity.lon, name: profCity.name.toUpperCase() });
    }
    profileLocAppliedRef.current = true;
  }, [birthProfile]);
  const [hoursData, setHoursData] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState<Date>(new Date());
  
  const [isSearching, setIsSearching] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearchingApi, setIsSearchingApi] = useState(false);
  const searchTimeout = useRef<NodeJS.Timeout | null>(null);

  // Load location from localStorage
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('last_planet_hours_location');
      if (saved) {
        try {
          setLocation(JSON.parse(saved));
        } catch (e) {}
      }
    }
  }, []);

  // Update current time tick
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const isSameCalendarDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();

  const formatDateInputValue = (d: Date) => {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const getQueryMoment = (baseDate: Date, timeStr: string): Date => {
    if (timeStr && /^\d{2}:\d{2}$/.test(timeStr)) {
      const [hh, mm] = timeStr.split(':').map(Number);
      return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), hh, mm, 0, 0);
    }
    const now = new Date();
    if (isSameCalendarDay(baseDate, now)) {
      return now;
    }
    return new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate(), 12, 0, 0, 0);
  };

  // Recalculate hours when location, selected date, or appointment time changes
  useEffect(() => {
    try {
      const calcMoment = getQueryMoment(selectedDate, appointmentTime);
      const data = getPlanetaryHours(calcMoment, location.lat, location.lon);
      const hoursWithInfo = data.hours.map((h: any) => ({ ...h, info: getPlanetInfo(h.planet) }));
      const dayHours = hoursWithInfo.filter((h: any) => h.isDay);
      const nightHours = hoursWithInfo.filter((h: any) => !h.isDay);
      setHoursData({
        dayHours,
        nightHours,
        allHours: hoursWithInfo,
        sunrise: data.sunrise,
        sunset: data.sunset,
        nextSunrise: data.nextSunrise,
      });
      if (!autoExpandedInitialRef.current) {
        const now = new Date();
        const activeDayIdx = dayHours.findIndex((h: any) => now >= h.startTime && now < h.endTime);
        if (activeDayIdx >= 0) {
          setExpandedHourKey(`day-${activeDayIdx}`);
          autoExpandedInitialRef.current = true;
        } else {
          const activeNightIdx = nightHours.findIndex((h: any) => now >= h.startTime && now < h.endTime);
          if (activeNightIdx >= 0) {
            setExpandedHourKey(`night-${activeNightIdx}`);
            autoExpandedInitialRef.current = true;
          }
        }
      }
    } catch (e) {
      console.error("Gezegen saatleri hesaplanamadı", e);
    }
  }, [location, selectedDate, appointmentTime]);

  // Geocoding search logic
  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    if (query.length < 2) {
      setSearchResults([]);
      setIsSearchingApi(false);
      return;
    }
    setIsSearchingApi(true);
    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=tr&format=json`);
        const data = await res.json();
        if (data.results) {
          setSearchResults(data.results);
        } else {
          setSearchResults([]);
        }
      } catch (e) {
        console.error(e);
        setSearchResults([]);
      } finally {
        setIsSearchingApi(false);
      }
    }, 500);
  };

  const selectLocation = (result: any) => {
    const locName = result.admin1 ? `${result.name}, ${result.admin1}`.toUpperCase() : result.name.toUpperCase();
    const newLoc = { lat: result.latitude, lon: result.longitude, name: locName };
    setLocation(newLoc);
    localStorage.setItem('last_planet_hours_location', JSON.stringify(newLoc));
    setIsSearching(false);
    setSearchQuery('');
    setSearchResults([]);
  };

  // Next 7 days list
  const getNext7Days = () => {
    const days = [];
    const today = new Date();
    for (let i = 0; i < 7; i++) {
      const d = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i, 12, 0, 0, 0);
      days.push(d);
    }
    return days;
  };
  const datesList = getNext7Days();
  const isIn7DayStrip = datesList.some((d) => isSameCalendarDay(d, selectedDate));
  const isTodaySelected = isSameCalendarDay(selectedDate, new Date());

  const shiftSelectedDay = (deltaDays: number) => {
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + deltaDays, 12, 0, 0, 0));
  };

  const handleResetToToday = () => {
    setSelectedDate(new Date());
    setAppointmentTime('');
  };

  // Selected Day info for ruling planet (uses sunrise day when available for pre-sunrise accuracy)
  const astrologicalDayRef = hoursData?.sunrise ? new Date(hoursData.sunrise) : selectedDate;
  const selectedDayOfWeek = astrologicalDayRef.getDay(); // 0: Sunday, 1: Monday...
  const planetKeys = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn'];
  const currentPlanetKey = planetKeys[selectedDayOfWeek];
  const dayGuideline = PLANET_DAY_GUIDELINES[currentPlanetKey];

  const appointmentMoment =
    appointmentTime && /^\d{2}:\d{2}$/.test(appointmentTime)
      ? getQueryMoment(selectedDate, appointmentTime)
      : null;

  const matchedAppointmentHour =
    appointmentMoment && hoursData?.allHours
      ? hoursData.allHours.find(
          (h: any) => appointmentMoment >= h.startTime && appointmentMoment < h.endTime
        ) || null
      : null;

  const matchedAppointmentHourGuide = matchedAppointmentHour
    ? PLANET_HOUR_GUIDELINES[matchedAppointmentHour.planet]
    : null;

  const matchedAppointmentHarmony = matchedAppointmentHour
    ? getHourDayHarmony(currentPlanetKey, matchedAppointmentHour.planet, matchedAppointmentHour.isDay)
    : null;

  const isCurrentHour = (start: Date, end: Date) => {
    const now = new Date();
    return currentTime >= start && currentTime < end && now >= start && now < end;
  };

  const isAppointmentHour = (start: Date, end: Date) => {
    if (!appointmentMoment) return false;
    return appointmentMoment >= start && appointmentMoment < end;
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="min-h-screen bg-mystic-dark text-mystic-text flex flex-col relative overflow-hidden pt-28">
      {/* Background elements */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-mystic-primary/10 via-mystic-dark to-mystic-dark pointer-events-none z-0" />

      <div className="max-w-6xl w-full mx-auto px-4 py-8 relative z-10 flex-grow">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <button 
            onClick={() => {
              if (typeof window !== 'undefined' && window.history.length > 1) {
                router.back();
              } else {
                router.push('/analysis');
              }
            }}
            className="flex items-center gap-2 text-mystic-text-muted hover:text-mystic-accent transition-colors self-start py-2 px-3 rounded-lg hover:bg-white/5"
          >
            <ArrowLeft size={16} />
            <span>Geri Dön</span>
          </button>
          
          <h1 className="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-mystic-accent to-white tracking-tight text-center md:text-left">
            Gezegen Saatleri ve Günlük Ritüeller
          </h1>
          
          <div className="w-[100px]" />
        </div>

        {/* Top Info & City Selector Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          
          {/* Location and Search Card */}
          <div className="bg-mystic-surface/40 backdrop-blur-md rounded-2xl p-6 border border-mystic-surface-light shadow-xl relative">
            <h2 className="text-mystic-primary text-xs font-bold uppercase tracking-wider mb-4 flex items-center gap-1.5">
              <MapPin size={12} /> Hesaplama Konumu
            </h2>
            
            {!isSearching ? (
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xl font-bold text-white">{location.name}</div>
                  <div className="text-[11px] text-mystic-text-muted mt-1">
                    Koordinat: {location.lat.toFixed(4)}°N, {location.lon.toFixed(4)}°E
                  </div>
                </div>
                <button 
                  onClick={() => setIsSearching(true)}
                  className="p-2.5 rounded-lg bg-mystic-primary/10 text-mystic-primary hover:bg-mystic-primary/20 hover:text-white transition-colors"
                >
                  <Search size={16} />
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                <div className="relative">
                  <input 
                    type="text"
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Şehir adı yazın..."
                    className="w-full bg-mystic-dark/60 border border-mystic-surface-light rounded-lg py-2 pl-3 pr-8 text-sm text-white placeholder-mystic-text-muted focus:outline-none focus:border-mystic-accent"
                  />
                  {isSearchingApi ? (
                    <Loader2 size={14} className="absolute right-3 top-3 animate-spin text-mystic-accent" />
                  ) : (
                    <button 
                      onClick={() => { setIsSearching(false); setSearchQuery(''); setSearchResults([]); }}
                      className="absolute right-3 top-2.5 text-mystic-text-muted hover:text-white"
                    >
                      ×
                    </button>
                  )}
                </div>
                
                {searchResults.length > 0 && (
                  <div className="bg-mystic-dark border border-mystic-surface-light rounded-lg overflow-hidden max-h-[150px] overflow-y-auto">
                    {searchResults.map((res: any) => (
                      <button
                        key={res.id}
                        onClick={() => selectLocation(res)}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-mystic-primary/15 transition-colors border-b border-white/5 last:border-0 flex flex-col"
                      >
                        <span className="font-semibold text-white">{res.name}</span>
                        <span className="text-[10px] text-mystic-text-muted">{res.admin1 ? `${res.admin1}, ` : ''}{res.country}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Date Selector Tabs (7 Days + Future Date & Appointment Query) */}
          <div className="lg:col-span-2 bg-mystic-surface/40 backdrop-blur-md rounded-2xl p-6 border border-mystic-surface-light shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h2 className="text-mystic-primary text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Calendar size={12} /> Tarih Seçimi
              </h2>
              <div className="flex items-center gap-2">
                {(!isTodaySelected || appointmentTime) && (
                  <button
                    type="button"
                    onClick={handleResetToToday}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium bg-white/5 hover:bg-white/10 text-mystic-text-muted hover:text-white border border-white/10 transition-colors"
                  >
                    <RotateCcw size={11} />
                    Bugüne Dön
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setShowFutureQuery((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    showFutureQuery || !isIn7DayStrip || Boolean(appointmentTime)
                      ? 'bg-mystic-primary/20 border-mystic-primary text-mystic-accent'
                      : 'bg-mystic-primary/10 border-mystic-primary/30 text-mystic-primary hover:bg-mystic-primary/20 hover:text-white'
                  }`}
                >
                  <Clock size={12} />
                  İleri Tarih & Randevu Sorgula
                </button>
              </div>
            </div>

            {/* 7-Day Foundational Strip */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-thin scrollbar-thumb-mystic-surface-light">
              {datesList.map((d, index) => {
                const isSelected = isSameCalendarDay(d, selectedDate);
                const isToday = index === 0;
                const dateStr = d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' });
                const dayStr = d.toLocaleDateString('tr-TR', { weekday: 'short' });
                return (
                  <button
                    key={index}
                    type="button"
                    onClick={() => setSelectedDate(isToday && !appointmentTime ? new Date() : d)}
                    className={`flex-1 min-w-[75px] py-2 px-3 rounded-xl border text-center transition-all ${
                      isSelected 
                        ? 'bg-mystic-primary/10 border-mystic-primary text-mystic-accent font-semibold scale-[1.02]' 
                        : 'border-white/5 hover:border-white/10 text-mystic-text-muted hover:text-white'
                    }`}
                  >
                    <div className="text-[10px] uppercase opacity-75">{isToday ? 'Bugün' : dayStr}</div>
                    <div className="text-sm mt-0.5">{dateStr}</div>
                  </button>
                );
              })}
            </div>

            {/* Active Date Banner when outside 7-day strip */}
            {!isIn7DayStrip && (
              <div className="mt-3 flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-mystic-primary/10 border border-mystic-primary/30">
                <button
                  type="button"
                  onClick={() => shiftSelectedDay(-1)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-mystic-text-muted hover:text-white transition-colors"
                  title="Önceki Gün"
                >
                  <ChevronLeft size={16} />
                </button>
                <div className="text-center">
                  <span className="text-[10px] uppercase tracking-wider text-mystic-primary font-bold block">
                    İleri / Özel Tarih Görünümü
                  </span>
                  <span className="text-sm font-bold text-white">
                    {selectedDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric', weekday: 'long' })}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => shiftSelectedDay(1)}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-mystic-text-muted hover:text-white transition-colors"
                  title="Sonraki Gün"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}

            {/* Extra Future Date & Appointment Time Lookup Panel */}
            {(showFutureQuery || !isIn7DayStrip || Boolean(appointmentTime)) && (
              <div className="mt-4 pt-4 border-t border-white/10">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-mystic-text-muted mb-1.5">
                      Sorgulanacak Tarih (İleri veya Geçmiş)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => shiftSelectedDay(-1)}
                        className="p-2 rounded-lg bg-mystic-dark/60 border border-mystic-surface-light text-mystic-text-muted hover:text-white hover:border-mystic-primary/50 transition-colors"
                        title="Önceki Gün"
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <input
                        type="date"
                        value={formatDateInputValue(selectedDate)}
                        onChange={(e) => {
                          if (!e.target.value) return;
                          const [y, m, d] = e.target.value.split('-').map(Number);
                          if (y && m && d) {
                            setSelectedDate(new Date(y, m - 1, d, 12, 0, 0, 0));
                          }
                        }}
                        className="flex-1 bg-mystic-dark/70 border border-mystic-surface-light rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-mystic-primary [color-scheme:dark]"
                      />
                      <button
                        type="button"
                        onClick={() => shiftSelectedDay(1)}
                        className="p-2 rounded-lg bg-mystic-dark/60 border border-mystic-surface-light text-mystic-text-muted hover:text-white hover:border-mystic-primary/50 transition-colors"
                        title="Sonraki Gün"
                      >
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-mystic-text-muted mb-1.5">
                      Randevu / Planlanan Saat (Opsiyonel)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="time"
                        value={appointmentTime}
                        onChange={(e) => setAppointmentTime(e.target.value)}
                        className="flex-1 bg-mystic-dark/70 border border-mystic-surface-light rounded-lg py-2 px-3 text-xs text-white focus:outline-none focus:border-mystic-primary [color-scheme:dark]"
                      />
                      {appointmentTime && (
                        <button
                          type="button"
                          onClick={() => setAppointmentTime('')}
                          className="p-2 rounded-lg bg-mystic-dark/60 border border-mystic-surface-light text-mystic-text-muted hover:text-rose-400 transition-colors"
                          title="Saati Temizle"
                        >
                          <X size={15} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-mystic-text-muted mt-2">
                  Önemli bir görüşme, randevu veya imza için ileri bir tarih ve saat seçerek tam o dakikaya hangi gezegen saatinin hâkim olduğunu görebilirsiniz.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Main Content Layout (Guidelines + Planetary Hours List) */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column: Planetary Day Guidelines Card */}
          <div className="lg:col-span-1">
            {dayGuideline && (
              <div className="bg-mystic-surface/40 backdrop-blur-md rounded-2xl p-6 border border-mystic-surface-light shadow-xl relative overflow-hidden sticky top-6">
                <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[30%] bg-mystic-primary/5 blur-[40px] rounded-full pointer-events-none" />
                
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-11 h-11 rounded-full flex items-center justify-center text-xl font-bold shrink-0" style={{ backgroundColor: dayGuideline.color + '20', color: dayGuideline.color, borderColor: dayGuideline.color, borderWidth: 1 }}>
                    {dayGuideline.symbol}
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-lg leading-snug">
                      {dayGuideline.name} ({dayGuideline.classicalName}) Günü
                    </h3>
                    <p className="text-[11px] font-semibold mt-0.5" style={{ color: dayGuideline.color }}>
                      {dayGuideline.title}
                    </p>
                    <p className="text-[10px] text-mystic-text-muted uppercase tracking-widest mt-1">
                      {astrologicalDayRef.toLocaleDateString('tr-TR', { weekday: 'long' })} • {dayGuideline.temperament}
                    </p>
                    {hoursData?.sunrise && hoursData?.sunset && (
                      <p className="text-[11px] text-mystic-text-muted mt-1">
                        Gün Doğumu: <span className="text-white font-mono">{formatTime(hoursData.sunrise)}</span> • Gün Batımı: <span className="text-white font-mono">{formatTime(hoursData.sunset)}</span>
                      </p>
                    )}
                  </div>
                </div>

                <p className="text-[12px] text-mystic-text/90 leading-relaxed mb-4 p-3 rounded-xl bg-white/[0.03] border border-white/5">
                  {dayGuideline.overview}
                </p>

                <div className="space-y-3 leading-relaxed text-sm">
                  <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/10">
                    <strong className="text-emerald-400 block mb-1 text-xs uppercase tracking-wider">✓ Günün Genelinde Desteklenenler:</strong>
                    <p className="text-mystic-text text-[12px]">{dayGuideline.do}</p>
                  </div>
                  
                  <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/10">
                    <strong className="text-rose-400 block mb-1 text-xs uppercase tracking-wider">✗ Günün Genelinde Kaçınılacaklar:</strong>
                    <p className="text-mystic-text text-[12px]">{dayGuideline.avoid}</p>
                  </div>

                  <div className="p-3.5 rounded-xl bg-mystic-primary/5 border border-mystic-primary/20">
                    <div className="flex items-center gap-1.5 text-mystic-accent font-bold text-[11px] uppercase tracking-wider mb-1">
                      <Info size={12} /> Gündüz & Gece Saatleri Farkı (Hayz)
                    </div>
                    <p className="text-[11px] text-mystic-text-muted leading-relaxed">
                      Kadim saatnâmelerde <strong className="text-white">Güneş, Jüpiter ve Satürn</strong> gündüz saatlerinde; <strong className="text-white">Ay, Venüs ve Mars</strong> gece saatlerinde kendi doğal iklimindedir (Hayz). Sağdaki her bir saate tıklayarak o vaktin gündüz/gece özel hükmünü ve gün yöneticisiyle imtizacını okuyabilirsiniz.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Matched Appointment Banner + Gündüz and Gece Saatleri Side-by-side lists */}
          <div className="lg:col-span-2">
            {matchedAppointmentHour && matchedAppointmentHourGuide && matchedAppointmentHarmony && (
              <div
                className="mb-6 rounded-2xl p-5 border shadow-xl bg-mystic-surface/60 backdrop-blur-md relative overflow-hidden"
                style={{ borderColor: matchedAppointmentHour.info.color + '80' }}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="w-11 h-11 rounded-full flex items-center justify-center text-2xl font-bold shrink-0"
                      style={{
                        backgroundColor: matchedAppointmentHour.info.color + '20',
                        color: matchedAppointmentHour.info.color,
                        border: `1px solid ${matchedAppointmentHour.info.color}`,
                      }}
                    >
                      {matchedAppointmentHour.info.symbol}
                    </div>
                    <div>
                      <div className="text-[10px] font-extrabold uppercase tracking-widest text-mystic-accent flex items-center gap-1">
                        <Sparkles size={11} /> Seçilen Randevu Gezegen Saati
                      </div>
                      <div className="text-base font-bold text-white mt-0.5">
                        {selectedDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' })} • Saat {appointmentTime} →{' '}
                        <span style={{ color: matchedAppointmentHour.info.color }}>
                          {matchedAppointmentHourGuide.name} ({matchedAppointmentHourGuide.classicalName}) Saati
                        </span>
                      </div>
                      <div className="text-[11px] text-mystic-text-muted mt-0.5">
                        {matchedAppointmentHourGuide.title}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-mono px-3 py-1.5 rounded-lg bg-mystic-dark/70 border border-white/10 text-white self-start sm:self-center">
                    {matchedAppointmentHour.isDay ? 'Gündüz' : 'Gece'} {matchedAppointmentHour.index}. Saat ({formatTime(matchedAppointmentHour.startTime)} - {formatTime(matchedAppointmentHour.endTime)})
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-3">
                  <span
                    className="text-[11px] font-bold px-2.5 py-1 rounded-lg border"
                    style={{
                      color: matchedAppointmentHarmony.color,
                      borderColor: matchedAppointmentHarmony.color + '50',
                      backgroundColor: matchedAppointmentHarmony.color + '15',
                    }}
                  >
                    {matchedAppointmentHarmony.badge}
                  </span>
                  <span className="text-[11px] font-medium px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-mystic-text">
                    {matchedAppointmentHarmony.sectBadge}
                  </span>
                </div>

                <div className="space-y-2.5 text-xs mb-3">
                  <div className="p-3 rounded-xl bg-white/[0.04] border border-white/10">
                    <strong className="text-mystic-accent block mb-1 text-[11px] uppercase tracking-wider">
                      {matchedAppointmentHour.isDay ? '☀ Bu Saatin Gündüz Hükmü' : '☾ Bu Saatin Gece Hükmü'}
                    </strong>
                    <p className="text-mystic-text leading-relaxed">
                      {matchedAppointmentHour.isDay ? matchedAppointmentHourGuide.dayMeaning : matchedAppointmentHourGuide.nightMeaning}
                    </p>
                  </div>
                  <div className="p-3 rounded-xl bg-mystic-primary/5 border border-mystic-primary/20">
                    <strong className="text-mystic-primary block mb-1 text-[11px] uppercase tracking-wider">
                      Gün × Saat İmtizacı
                    </strong>
                    <p className="text-mystic-text leading-relaxed">{matchedAppointmentHarmony.summary}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15">
                    <strong className="text-emerald-400 block mb-1 text-[11px] uppercase tracking-wider">✓ Bu Saatte Desteklenenler:</strong>
                    <p className="text-mystic-text leading-relaxed">{matchedAppointmentHourGuide.bestFor}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-rose-500/5 border border-rose-500/15">
                    <strong className="text-rose-400 block mb-1 text-[11px] uppercase tracking-wider">✗ Bu Saatte Kaçınılması Gerekenler:</strong>
                    <p className="text-mystic-text leading-relaxed">{matchedAppointmentHourGuide.avoid}</p>
                  </div>
                </div>
              </div>
            )}

            {hoursData ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                {/* Gündüz Saatleri */}
                <div className="bg-mystic-surface/20 backdrop-blur-md rounded-2xl p-6 border border-mystic-surface-light shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-mystic-accent font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                      <Sun size={14} className="text-mystic-accent" /> Gündüz Gezegen Saatleri
                    </h3>
                    <span className="text-[10px] text-mystic-text-muted">Detay için saate tıklayın</span>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {hoursData.dayHours.map((hour: any, idx: number) => {
                      const isActive = isCurrentHour(hour.startTime, hour.endTime);
                      const isMatched = isAppointmentHour(hour.startTime, hour.endTime);
                      const rowKey = `day-${idx}`;
                      const isExpanded = expandedHourKey === rowKey;
                      const hourGuide = PLANET_HOUR_GUIDELINES[hour.planet];
                      const harmony = getHourDayHarmony(currentPlanetKey, hour.planet, true);
                      return (
                        <div 
                          key={idx}
                          className={`rounded-xl border transition-all overflow-hidden ${
                            isMatched
                              ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.2)]'
                              : isActive 
                                ? 'bg-mystic-primary/10 border-mystic-primary shadow-[0_0_15px_rgba(212,175,55,0.1)]' 
                                : 'bg-mystic-surface/40 border-white/5 hover:border-white/15'
                          }`}
                          style={{ borderLeftColor: hour.info.color, borderLeftWidth: 4 }}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedHourKey(isExpanded ? null : rowKey)}
                            className="w-full flex items-center justify-between p-3.5 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-xl shrink-0" style={{ color: hour.info.color }}>{hour.info.symbol}</span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-white">
                                  {hour.index}. Saat: {hour.info.name} {hourGuide ? `(${hourGuide.classicalName})` : ''}
                                </div>
                                <div className="text-[10px] font-medium mt-0.5 truncate" style={{ color: harmony.color }}>
                                  {harmony.badge}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 shrink-0 ml-2">
                              <div className="text-right">
                                <span className="text-xs font-mono text-white">
                                  {formatTime(hour.startTime)} - {formatTime(hour.endTime)}
                                </span>
                                {isMatched && (
                                  <div className="text-[9px] text-amber-300 font-extrabold uppercase tracking-widest mt-0.5">
                                    RANDEVU ({appointmentTime})
                                  </div>
                                )}
                                {isActive && !isMatched && (
                                  <div className="text-[9px] text-mystic-accent font-extrabold uppercase tracking-widest mt-0.5 animate-pulse">
                                    ŞU AN
                                  </div>
                                )}
                              </div>
                              {isExpanded ? (
                                <ChevronUp size={15} className="text-mystic-accent" />
                              ) : (
                                <ChevronDown size={15} className="text-mystic-text-muted" />
                              )}
                            </div>
                          </button>

                          {isExpanded && hourGuide && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-white/10 bg-mystic-dark/40 space-y-2.5 text-[11px]">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="font-bold text-white">{hourGuide.title}</span>
                                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-mystic-accent">
                                  {harmony.sectBadge}
                                </span>
                              </div>

                              <div className="p-2.5 rounded-lg bg-amber-500/5 border border-amber-500/15">
                                <strong className="text-mystic-accent block mb-0.5 uppercase tracking-wider text-[10px]">
                                  ☀ Gündüz Hükmü ({hourGuide.name})
                                </strong>
                                <p className="text-mystic-text leading-relaxed">{hourGuide.dayMeaning}</p>
                              </div>

                              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
                                <strong className="block mb-0.5 uppercase tracking-wider text-[10px]" style={{ color: harmony.color }}>
                                  Gün × Saat İmtizacı
                                </strong>
                                <p className="text-mystic-text leading-relaxed">{harmony.summary}</p>
                              </div>

                              <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/15">
                                <strong className="text-emerald-400 block mb-0.5 uppercase tracking-wider text-[10px]">✓ Desteklenen İşler:</strong>
                                <p className="text-mystic-text leading-relaxed">{hourGuide.bestFor}</p>
                              </div>

                              <div className="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/15">
                                <strong className="text-rose-400 block mb-0.5 uppercase tracking-wider text-[10px]">✗ Kaçınılması Gerekenler:</strong>
                                <p className="text-mystic-text leading-relaxed">{hourGuide.avoid}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Gece Saatleri */}
                <div className="bg-mystic-surface/20 backdrop-blur-md rounded-2xl p-6 border border-mystic-surface-light shadow-xl">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-mystic-primary font-bold text-sm uppercase tracking-wider flex items-center gap-2">
                      <Moon size={14} className="text-mystic-primary" /> Gece Gezegen Saatleri
                    </h3>
                    <span className="text-[10px] text-mystic-text-muted">Detay için saate tıklayın</span>
                  </div>
                  
                  <div className="grid grid-cols-1 gap-3">
                    {hoursData.nightHours.map((hour: any, idx: number) => {
                      const isActive = isCurrentHour(hour.startTime, hour.endTime);
                      const isMatched = isAppointmentHour(hour.startTime, hour.endTime);
                      const rowKey = `night-${idx}`;
                      const isExpanded = expandedHourKey === rowKey;
                      const hourGuide = PLANET_HOUR_GUIDELINES[hour.planet];
                      const harmony = getHourDayHarmony(currentPlanetKey, hour.planet, false);
                      return (
                        <div 
                          key={idx}
                          className={`rounded-xl border transition-all overflow-hidden ${
                            isMatched
                              ? 'bg-amber-500/15 border-amber-400 shadow-[0_0_18px_rgba(245,158,11,0.2)]'
                              : isActive 
                                ? 'bg-mystic-primary/10 border-mystic-primary shadow-[0_0_15px_rgba(212,175,55,0.1)]' 
                                : 'bg-mystic-surface/40 border-white/5 hover:border-white/15'
                          }`}
                          style={{ borderLeftColor: hour.info.color, borderLeftWidth: 4 }}
                        >
                          <button
                            type="button"
                            onClick={() => setExpandedHourKey(isExpanded ? null : rowKey)}
                            className="w-full flex items-center justify-between p-3.5 text-left cursor-pointer"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <span className="text-xl shrink-0" style={{ color: hour.info.color }}>{hour.info.symbol}</span>
                              <div className="min-w-0">
                                <div className="text-xs font-semibold text-white">
                                  {hour.index}. Saat: {hour.info.name} {hourGuide ? `(${hourGuide.classicalName})` : ''}
                                </div>
                                <div className="text-[10px] font-medium mt-0.5 truncate" style={{ color: harmony.color }}>
                                  {harmony.badge}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-2 shrink-0 ml-2">
                              <div className="text-right">
                                <span className="text-xs font-mono text-white">
                                  {formatTime(hour.startTime)} - {formatTime(hour.endTime)}
                                </span>
                                {isMatched && (
                                  <div className="text-[9px] text-amber-300 font-extrabold uppercase tracking-widest mt-0.5">
                                    RANDEVU ({appointmentTime})
                                  </div>
                                )}
                                {isActive && !isMatched && (
                                  <div className="text-[9px] text-mystic-accent font-extrabold uppercase tracking-widest mt-0.5 animate-pulse">
                                    ŞU AN
                                  </div>
                                )}
                              </div>
                              {isExpanded ? (
                                <ChevronUp size={15} className="text-mystic-accent" />
                              ) : (
                                <ChevronDown size={15} className="text-mystic-text-muted" />
                              )}
                            </div>
                          </button>

                          {isExpanded && hourGuide && (
                            <div className="px-3.5 pb-3.5 pt-2 border-t border-white/10 bg-mystic-dark/40 space-y-2.5 text-[11px]">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <span className="font-bold text-white">{hourGuide.title}</span>
                                <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-mystic-primary">
                                  {harmony.sectBadge}
                                </span>
                              </div>

                              <div className="p-2.5 rounded-lg bg-indigo-500/5 border border-indigo-400/20">
                                <strong className="text-indigo-300 block mb-0.5 uppercase tracking-wider text-[10px]">
                                  ☾ Gece Hükmü ({hourGuide.name})
                                </strong>
                                <p className="text-mystic-text leading-relaxed">{hourGuide.nightMeaning}</p>
                              </div>

                              <div className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
                                <strong className="block mb-0.5 uppercase tracking-wider text-[10px]" style={{ color: harmony.color }}>
                                  Gün × Saat İmtizacı
                                </strong>
                                <p className="text-mystic-text leading-relaxed">{harmony.summary}</p>
                              </div>

                              <div className="p-2.5 rounded-lg bg-emerald-500/5 border border-emerald-500/15">
                                <strong className="text-emerald-400 block mb-0.5 uppercase tracking-wider text-[10px]">✓ Desteklenen İşler:</strong>
                                <p className="text-mystic-text leading-relaxed">{hourGuide.bestFor}</p>
                              </div>

                              <div className="p-2.5 rounded-lg bg-rose-500/5 border border-rose-500/15">
                                <strong className="text-rose-400 block mb-0.5 uppercase tracking-wider text-[10px]">✗ Kaçınılması Gerekenler:</strong>
                                <p className="text-mystic-text leading-relaxed">{hourGuide.avoid}</p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex justify-center items-center py-12">
                <Loader2 className="animate-spin text-mystic-primary" size={24} />
              </div>
            )}

          </div>

        </div>

      </div>
    </div>
  );
}
