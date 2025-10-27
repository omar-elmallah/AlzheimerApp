import React, { useState, useEffect } from 'react';
import { healthService } from '../services/healthService';
import { medicationLogService, WeeklyAdherenceReport } from '../services/medicationLogService';
import { moodService } from '../services/moodService';
import { reminderService } from '../services/reminderService';
import { cognitiveService } from '../services/cognitiveService';
import { DailyHealthSummary, User, MoodLog, Mood, CognitiveExerciseLog, Language } from '../types';
import { t } from '../services/i18n';
import Spinner from './common/Spinner';
import Button from './common/Button';
import MedsIcon from './icons/MedsIcon';
import NoteIcon from './icons/NoteIcon';
import BrainIcon from './icons/BrainIcon';
import { HappyIcon, CalmIcon, AnxiousIcon, SadIcon } from './icons/MoodIcons';

interface HealthDashboardScreenProps {
  user: User;
  language: Language;
}

const Chart: React.FC<{ data: number[]; labels: string[]; title: string; unit: string, color: string }> = ({ data, labels, title, unit, color }) => {
    const maxValue = Math.max(...data, 1); // Avoid division by zero
    return (
        <div className="bg-white p-4 rounded-xl shadow-sm print-bg-white print-shadow-none">
            <h3 className="font-bold text-gray-700 mb-4">{title}</h3>
            <div className="flex justify-between items-end h-32 space-x-2 rtl:space-x-reverse">
                {data.map((value, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                        <div className="relative w-full h-full flex items-end">
                            <div
                                className={`w-full rounded-t-md ${color}`}
                                style={{ height: `${(value / maxValue) * 100}%` }}
                                title={`${value.toLocaleString()} ${unit}`}
                            />
                        </div>
                        <p className="text-xs text-gray-500 mt-1">{labels[index]}</p>
                    </div>
                ))}
            </div>
        </div>
    );
};

const moodConfig: { [key in Mood]: { icon: React.ReactNode, color: string, key: 'happy' | 'calm' | 'anxious' | 'sad' } } = {
    happy: { icon: <HappyIcon className="w-6 h-6 text-green-500"/>, color: 'bg-green-500', key: 'happy' },
    calm: { icon: <CalmIcon className="w-6 h-6 text-yellow-500"/>, color: 'bg-yellow-500', key: 'calm' },
    anxious: { icon: <AnxiousIcon className="w-6 h-6 text-orange-500"/>, color: 'bg-orange-500', key: 'anxious' },
    sad: { icon: <SadIcon className="w-6 h-6 text-blue-500"/>, color: 'bg-blue-500', key: 'sad' },
};

const WeeklyMoodSummary: React.FC<{moodLogs: MoodLog[], language: Language}> = ({ moodLogs, language }) => {
    if (moodLogs.length === 0) return <p className="text-sm text-center text-gray-500 py-4">{t('noMoodLogged', language)}</p>;

    const moodCounts = moodLogs.reduce((acc, log) => {
        acc[log.mood] = (acc[log.mood] || 0) + 1;
        return acc;
    }, {} as Record<Mood, number>);

    const totalDays = moodLogs.length;

    return (
        <div className="space-y-3">
            {(Object.keys(moodConfig) as Mood[]).map(mood => {
                const count = moodCounts[mood] || 0;
                if (count === 0) return null;
                const percentage = (count / totalDays) * 100;
                return (
                    <div key={mood} className="flex items-center gap-3">
                        <div className="flex-shrink-0">{moodConfig[mood].icon}</div>
                        <div className="w-full">
                             <div className="flex justify-between mb-1">
                                <p className="font-medium text-sm text-gray-700">{t(moodConfig[mood].key, language)}</p>
                                <p className="text-sm text-gray-500">{t('daysCount', language, { count: count.toString() })}</p>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                                <div className={`${moodConfig[mood].color} h-2 rounded-full`} style={{ width: `${percentage}%` }}></div>
                            </div>
                        </div>
                    </div>
                )
            })}
        </div>
    );
}


const getActivitySummary = (healthData: DailyHealthSummary[], language: Language): string => {
    if (healthData.length === 0) return t('noActivityData', language);
    const totalSteps = healthData.reduce((sum, day) => sum + day.steps, 0);
    const avgSteps = totalSteps / healthData.length;
    return t('avgSteps', language, { count: Math.round(avgSteps).toLocaleString(language === 'ar' ? 'ar-EG' : 'en-US') });
}

const getCognitiveSummary = (cognitiveLogs: CognitiveExerciseLog[], language: Language): string => {
    if (cognitiveLogs.length === 0) return t('noCognitiveExercises', language);
    const memoryCount = cognitiveLogs.filter(log => log.gameType === 'Memory').length;
    const mathCount = cognitiveLogs.filter(log => log.gameType === 'MathQuiz').length;
    
    let summary = t('thisWeek', language) + ': ';
    const parts = [];
    if (memoryCount > 0) parts.push(t('memoryGamesCount', language, { count: memoryCount.toString() }));
    if (mathCount > 0) parts.push(t('mathQuizzesCount', language, { count: mathCount.toString() }));
    
    return summary + parts.join(t('and', language)) + t('completed', language);
};

const HealthDashboardScreen: React.FC<HealthDashboardScreenProps> = ({ user, language }) => {
  const [weeklyData, setWeeklyData] = useState<DailyHealthSummary[]>([]);
  const [adherenceReport, setAdherenceReport] = useState<WeeklyAdherenceReport | null>(null);
  const [moodLogs, setMoodLogs] = useState<MoodLog[]>([]);
  const [cognitiveLogs, setCognitiveLogs] = useState<CognitiveExerciseLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadHealthData = async () => {
    const today = new Date();
    const oneWeekAgo = new Date(today);
    oneWeekAgo.setDate(today.getDate() - 6);
    const startDate = oneWeekAgo.toISOString().split('T')[0];
    const endDate = today.toISOString().split('T')[0];

    const [summary, medications, moods, cogLogs] = await Promise.all([
        healthService.fetchWeeklySummary(user.uid),
        reminderService.fetchMedications(user.uid),
        moodService.getMoodsForPeriod(user.uid, startDate, endDate),
        cognitiveService.getLogsForPeriod(user.uid, startDate, endDate),
    ]);
    const report = await medicationLogService.getWeeklyAdherenceReport(user.uid, medications);
    setWeeklyData(summary);
    setAdherenceReport(report);
    setMoodLogs(moods);
    setCognitiveLogs(cogLogs);
    setIsLoading(false);
  };

  useEffect(() => {
    setIsLoading(true);
    loadHealthData();
  }, [user.uid]);

  const handleExport = () => {
      window.print();
  };
  
  const locale = language === 'ar' ? 'ar-EG' : 'en-US';

  if (isLoading) {
    return <div className="flex justify-center items-center h-full"><Spinner className="w-12 h-12 text-blue-600" /></div>;
  }
  
  const adherenceChartData = adherenceReport?.dailyPercentages.map(d => d.percentage) || [];
  const adherenceChartLabels = adherenceReport?.dailyPercentages.map(d => new Date(d.date + 'T00:00:00').toLocaleDateString(locale, { weekday: 'short' })) || [];

  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in print-container">
      <div className="flex justify-between items-center no-print">
        <h1 className="text-3xl font-bold text-gray-800">{t('healthReports', language)}</h1>
        <Button onClick={handleExport} variant="secondary" className="!py-2 !px-3 text-sm">{t('exportReport', language)}</Button>
      </div>

      <div className="text-center print-only hidden">
          <h1 className="text-2xl font-bold text-gray-800">{t('weeklyHealthReport', language)}</h1>
          <p className="text-gray-600">{t('forUser', language)}: {user.displayName}</p>
          <p className="text-sm text-gray-500">
              {adherenceReport?.startDate} {t('to', language)} {adherenceReport?.endDate}
          </p>
      </div>
      
       <div className="space-y-4">
            <h2 className="text-xl font-bold text-gray-700 mb-2 flex items-center gap-2">
                <MedsIcon className="w-6 h-6 text-blue-500" /> {t('medicationAdherence', language)}
            </h2>

            <div className="bg-white p-4 rounded-xl shadow-sm space-y-2 print-bg-white print-shadow-none">
              {adherenceReport && Object.keys(adherenceReport.medicationStats).length > 0 ? (
                // FIX: Use Object.keys to ensure proper type inference for 'stats' object properties.
                // FIX: Convert 'taken' and 'total' numbers to strings for the 't' function.
                Object.keys(adherenceReport.medicationStats).map((name) => {
                  const stats = adherenceReport.medicationStats[name];
                  return (
                    <div key={name} className="flex justify-between items-center text-sm">
                      <p className="font-semibold text-gray-700">{name}</p>
                      <p className={`${stats.taken === stats.total ? 'text-green-600' : 'text-gray-600'} font-medium`}>
                        {t('dosesCompleted', language, { taken: stats.taken.toString(), total: stats.total.toString() })}
                      </p>
                    </div>
                  );
                })
              ) : (
                <p className="text-center text-gray-500 py-2">{t('noMedicationData', language)}</p>
              )}
            </div>

            {adherenceReport && adherenceReport.missedDoses.length > 0 && (
                <div className="bg-red-50 p-4 rounded-xl shadow-sm">
                    <h3 className="font-bold text-red-800">⚠️ {t('missedDoses', language)}</h3>
                    <ul className="list-inside text-sm text-red-700 mt-2 space-y-1 ltr:list-disc rtl:list-[arabic-indic]">
                        {adherenceReport.missedDoses.map(miss => (
                            <li key={miss.id}>{miss.medicationName} {t('onDate', language)} {new Date(miss.date + 'T00:00:00').toLocaleDateString(locale, { weekday: 'short', month: 'short', day: 'numeric' })} {t('atTime', language)} {miss.scheduledTime}</li>
                        ))}
                    </ul>
                </div>
            )}
            
            <Chart 
                data={adherenceChartData} 
                labels={adherenceChartLabels}
                title={t('dailyAdherenceTrend', language)}
                unit="%"
                color="bg-green-500"
            />
       </div>

       <div className="space-y-4 pt-4 border-t">
            <h2 className="text-xl font-bold text-gray-700 mb-2 flex items-center gap-2">
                <NoteIcon className="w-6 h-6 text-yellow-600" /> {t('healthNotes', language)}
            </h2>
            <div className="bg-white p-4 rounded-xl shadow-sm space-y-3 print-bg-white print-shadow-none">
                <div>
                    <h3 className="font-semibold text-gray-700 mb-2">{t('weeklyMoodSummary', language)}</h3>
                    <WeeklyMoodSummary moodLogs={moodLogs} language={language} />
                </div>
                 <div className="pt-3 mt-3 border-t">
                    <h3 className="font-semibold text-gray-700">{t('activitySummary', language)}</h3>
                    <p className="text-sm text-gray-600">{getActivitySummary(weeklyData, language)}</p>
                </div>
                <div className="pt-3 mt-3 border-t">
                    <h3 className="font-semibold text-gray-700 flex items-center gap-2"><BrainIcon className="w-5 h-5" /> {t('weeklyCognitiveSummary', language)}</h3>
                    <p className="text-sm text-gray-600">{getCognitiveSummary(cognitiveLogs, language)}</p>
                </div>
            </div>
            <Chart 
                data={weeklyData.map(d => d.steps)} 
                labels={weeklyData.map(d => new Date(d.date + 'T00:00:00').toLocaleDateString(locale, { weekday: 'short' }))} 
                title={t('weeklyActivity', language)} 
                unit={t('stepsUnit', language)}
                color="bg-blue-500"
            />
       </div>

      <p className="text-xs text-center text-gray-400 no-print">{t('reportDisclaimer', language)}</p>
    </div>
  );
};

export default HealthDashboardScreen;