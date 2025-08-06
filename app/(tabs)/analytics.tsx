import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';

const { width } = Dimensions.get('window');

interface WorkoutStats {
  totalWorkouts: number;
  currentStreak: number;
  longestStreak: number;
  totalVolume: number;
  totalSets: number;
  averageWorkoutDuration: number;
  favoriteExercise: string;
  personalRecords: {
    [key: string]: number;
  };
}

interface WeeklyData {
  week: string;
  workouts: number;
  volume: number;
  sets: number;
}

export default function AnalyticsScreen() {
  const { colors, isDarkMode } = useTheme();
  const workout = useSelector((state: any) => state.workout);
  const settings = useSelector((state: any) => state.settings);
  
  const [selectedPeriod, setSelectedPeriod] = useState<'week' | 'month' | 'year'>('week');
  const [selectedMetric, setSelectedMetric] = useState<'workouts' | 'volume' | 'strength'>('workouts');

  // Helper function to get most frequent exercise
  const getMostFrequentExercise = (workouts: any[]): string => {
    const exerciseCount: { [key: string]: number } = {};
    
    workouts.forEach(workout => {
      if (workout.exercises) {
        workout.exercises.forEach((exercise: any) => {
          exerciseCount[exercise.name] = (exerciseCount[exercise.name] || 0) + 1;
        });
      }
    });
    
    const mostFrequent = Object.entries(exerciseCount)
      .sort(([,a], [,b]) => b - a)[0];
    
    return mostFrequent ? mostFrequent[0] : 'No workouts yet';
  };

  // Real analytics data based on user's actual workouts
  const [stats] = useState<WorkoutStats>({
    totalWorkouts: workout.stats.totalWorkouts || 0,
    currentStreak: workout.stats.currentStreak || 0,
    longestStreak: workout.stats.longestStreak || 0,
    totalVolume: workout.stats.totalVolume || 0,
    totalSets: workout.stats.totalSets || 0,
    averageWorkoutDuration: workout.workouts.length > 0 
      ? Math.round(workout.workouts.reduce((sum: number, w: any) => sum + (w.duration || 0), 0) / workout.workouts.length)
      : 0,
    favoriteExercise: workout.workouts.length > 0 
      ? getMostFrequentExercise(workout.workouts)
      : 'No workouts yet',
    personalRecords: workout.stats.personalRecords || {},
  });

  // Generate real weekly data from user's workouts
  const generateWeeklyData = (): WeeklyData[] => {
    const weeks = [];
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - (i * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      const weekWorkouts = workout.workouts.filter((w: any) => {
        const workoutDate = new Date(w.date);
        return workoutDate >= weekStart && workoutDate <= weekEnd;
      });
      
      const weekVolume = weekWorkouts.reduce((sum: number, w: any) => sum + (w.totalVolume || 0), 0);
      const weekSets = weekWorkouts.reduce((sum: number, w: any) => sum + (w.sets || 0), 0);
      
      weeks.push({
        week: `Week ${6 - i}`,
        workouts: weekWorkouts.length,
        volume: weekVolume,
        sets: weekSets,
      });
    }
    
    return weeks;
  };

  const [weeklyData] = useState<WeeklyData[]>(generateWeeklyData());

  const renderHeader = () => (
    <View style={[styles.header, { backgroundColor: colors.surface }]}>
      <Text style={[styles.headerTitle, { color: colors.text }]}>Analytics</Text>
      <TouchableOpacity style={styles.refreshButton}>
        <Ionicons name="refresh" size={20} color={colors.primary} />
      </TouchableOpacity>
    </View>
  );

  const renderPeriodSelector = () => (
    <View style={[styles.periodSelector, { backgroundColor: colors.surface }]}>
      {(['week', 'month', 'year'] as const).map((period) => (
        <TouchableOpacity
          key={period}
          style={[
            styles.periodButton,
            selectedPeriod === period && { backgroundColor: colors.primary }
          ]}
          onPress={() => setSelectedPeriod(period)}
        >
          <Text style={[
            styles.periodButtonText,
            { color: selectedPeriod === period ? '#FFFFFF' : colors.text }
          ]}>
            {period.charAt(0).toUpperCase() + period.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderMetricSelector = () => (
    <View style={[styles.metricSelector, { backgroundColor: colors.surface }]}>
      {(['workouts', 'volume', 'strength'] as const).map((metric) => (
        <TouchableOpacity
          key={metric}
          style={[
            styles.metricButton,
            selectedMetric === metric && { backgroundColor: colors.primary }
          ]}
          onPress={() => setSelectedMetric(metric)}
        >
          <Text style={[
            styles.metricButtonText,
            { color: selectedMetric === metric ? '#FFFFFF' : colors.text }
          ]}>
            {metric.charAt(0).toUpperCase() + metric.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderOverviewCards = () => (
    <View style={styles.overviewSection}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Overview</Text>
      <View style={styles.overviewGrid}>
        <View style={[styles.overviewCard, { backgroundColor: colors.card }]}>
          <Ionicons name="calendar" size={24} color={colors.primary} />
          <Text style={[styles.overviewNumber, { color: colors.text }]}>{stats.totalWorkouts}</Text>
          <Text style={[styles.overviewLabel, { color: colors.textSecondary }]}>Total Workouts</Text>
        </View>
        <View style={[styles.overviewCard, { backgroundColor: colors.card }]}>
          <Ionicons name="flame" size={24} color={colors.primary} />
          <Text style={[styles.overviewNumber, { color: colors.text }]}>{stats.currentStreak}</Text>
          <Text style={[styles.overviewLabel, { color: colors.textSecondary }]}>Current Streak</Text>
        </View>
        <View style={[styles.overviewCard, { backgroundColor: colors.card }]}>
          <Ionicons name="trophy" size={24} color={colors.primary} />
          <Text style={[styles.overviewNumber, { color: colors.text }]}>{stats.longestStreak}</Text>
          <Text style={[styles.overviewLabel, { color: colors.textSecondary }]}>Longest Streak</Text>
        </View>
        <View style={[styles.overviewCard, { backgroundColor: colors.card }]}>
          <Ionicons name="barbell" size={24} color={colors.primary} />
          <Text style={[styles.overviewNumber, { color: colors.text }]}>{stats.totalVolume.toLocaleString()}</Text>
          <Text style={[styles.overviewLabel, { color: colors.textSecondary }]}>Total Volume ({settings.app.units})</Text>
        </View>
      </View>
    </View>
  );

  const renderProgressChart = () => (
    <View style={[styles.chartSection, { backgroundColor: colors.card }]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Progress</Text>
      <View style={styles.chartContainer}>
        {weeklyData.map((week, index) => {
          const maxValue = Math.max(...weeklyData.map(w => w.workouts));
          const height = (week.workouts / maxValue) * 100;
          
          return (
            <View key={week.week} style={styles.chartBar}>
              <View style={[styles.bar, { 
                height: `${height}%`, 
                backgroundColor: colors.primary 
              }]} />
              <Text style={[styles.barLabel, { color: colors.textSecondary }]}>{week.workouts}</Text>
              <Text style={[styles.barWeek, { color: colors.textSecondary }]}>{week.week}</Text>
            </View>
          );
        })}
      </View>
    </View>
  );

  const renderPersonalRecords = () => (
    <View style={[styles.prSection, { backgroundColor: colors.card }]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Personal Records</Text>
      {Object.entries(stats.personalRecords).map(([exercise, weight]) => (
        <View key={exercise} style={styles.prItem}>
          <View style={styles.prInfo}>
            <Text style={[styles.prExercise, { color: colors.text }]}>{exercise}</Text>
            <Text style={[styles.prWeight, { color: colors.primary }]}>{weight} {settings.app.units}</Text>
          </View>
          <Ionicons name="medal" size={20} color={colors.primary} />
        </View>
      ))}
    </View>
  );

  const renderInsights = () => (
    <View style={[styles.insightsSection, { backgroundColor: colors.card }]}>
      <Text style={[styles.sectionTitle, { color: colors.text }]}>Insights</Text>
      <View style={styles.insightItem}>
        <Ionicons name="trending-up" size={20} color="#34C759" />
        <Text style={[styles.insightText, { color: colors.text }]}>
          Your volume has increased by 15% this month
        </Text>
      </View>
      <View style={styles.insightItem}>
        <Ionicons name="time" size={20} color={colors.primary} />
        <Text style={[styles.insightText, { color: colors.text }]}>
          Average workout duration: {stats.averageWorkoutDuration} minutes
        </Text>
      </View>
      <View style={styles.insightItem}>
        <Ionicons name="star" size={20} color="#FFD700" />
        <Text style={[styles.insightText, { color: colors.text }]}>
          Favorite exercise: {stats.favoriteExercise}
        </Text>
      </View>
    </View>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {renderHeader()}
      {renderPeriodSelector()}
      {renderMetricSelector()}
      {renderOverviewCards()}
      {renderProgressChart()}
      {renderPersonalRecords()}
      {renderInsights()}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  refreshButton: {
    padding: 8,
  },
  periodSelector: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  periodButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  periodButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  metricSelector: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  metricButton: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  metricButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  overviewSection: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  overviewGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  overviewCard: {
    flex: 1,
    minWidth: (width - 48) / 2,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  overviewNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  overviewLabel: {
    fontSize: 12,
    marginTop: 4,
    textAlign: 'center',
  },
  chartSection: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chartContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 120,
    marginTop: 16,
  },
  chartBar: {
    alignItems: 'center',
    flex: 1,
  },
  bar: {
    width: 20,
    borderRadius: 10,
    marginBottom: 8,
  },
  barLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  barWeek: {
    fontSize: 10,
    marginTop: 4,
  },
  prSection: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  prItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E5EA',
  },
  prInfo: {
    flex: 1,
  },
  prExercise: {
    fontSize: 16,
    fontWeight: '600',
  },
  prWeight: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 2,
  },
  insightsSection: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  insightItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  insightText: {
    flex: 1,
    fontSize: 14,
  },
}); 