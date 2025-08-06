import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { checkAchievements } from '../../constants/motivation';

interface LeaderboardEntry {
  id: string;
  rank: number;
  name: string;
  avatar: string;
  score: number;
  metric: string;
  isCurrentUser: boolean;
  streak?: number;
  achievements?: number;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  participants: number;
  endDate: string;
  prize: string;
  isActive: boolean;
}

export default function LeaderboardScreen() {
  const { colors } = useTheme();
  const auth = useSelector((state: any) => state.auth);
  const workout = useSelector((state: any) => state.workout);
  const settings = useSelector((state: any) => state.settings);
  
  const [selectedTab, setSelectedTab] = useState<'weekly' | 'monthly' | 'friends'>('weekly');
  const [refreshing, setRefreshing] = useState(false);
  const [achievements] = useState(checkAchievements(workout.stats));

  // Mock leaderboard data
  const [weeklyLeaderboard, setWeeklyLeaderboard] = useState<LeaderboardEntry[]>([
    { id: '1', rank: 1, name: 'Sarah Johnson', avatar: '👑', score: 2847, metric: 'Volume (lbs)', isCurrentUser: false, streak: 12, achievements: 8 },
    { id: '2', rank: 2, name: 'Mike Chen', avatar: '💪', score: 2654, metric: 'Volume (lbs)', isCurrentUser: false, streak: 8, achievements: 6 },
    { id: '3', rank: 3, name: 'Alex Rodriguez', avatar: '🔥', score: 2432, metric: 'Volume (lbs)', isCurrentUser: false, streak: 15, achievements: 7 },
    { id: '4', rank: 4, name: auth.user?.email || 'You', avatar: '👤', score: 2189, metric: 'Volume (lbs)', isCurrentUser: true, streak: 7, achievements: 4 },
    { id: '5', rank: 5, name: 'Emma Wilson', avatar: '⚡', score: 1956, metric: 'Volume (lbs)', isCurrentUser: false, streak: 5, achievements: 3 },
  ]);

  const [monthlyLeaderboard, setMonthlyLeaderboard] = useState<LeaderboardEntry[]>([
    { id: '1', rank: 1, name: 'Mike Chen', avatar: '👑', score: 12456, metric: 'Volume (lbs)', isCurrentUser: false, streak: 28, achievements: 12 },
    { id: '2', rank: 2, name: 'Sarah Johnson', avatar: '💪', score: 11892, metric: 'Volume (lbs)', isCurrentUser: false, streak: 25, achievements: 10 },
    { id: '3', rank: 3, name: 'Alex Rodriguez', avatar: '🔥', score: 11234, metric: 'Volume (lbs)', isCurrentUser: false, streak: 30, achievements: 11 },
    { id: '4', rank: 4, name: auth.user?.email || 'You', avatar: '👤', score: 9876, metric: 'Volume (lbs)', isCurrentUser: true, streak: 22, achievements: 6 },
    { id: '5', rank: 5, name: 'Emma Wilson', avatar: '⚡', score: 8765, metric: 'Volume (lbs)', isCurrentUser: false, streak: 18, achievements: 5 },
  ]);

  const [friendsLeaderboard, setFriendsLeaderboard] = useState<LeaderboardEntry[]>([
    { id: '1', rank: 1, name: 'Mike Chen', avatar: '👑', score: 2847, metric: 'Volume (lbs)', isCurrentUser: false, streak: 12, achievements: 8 },
    { id: '2', rank: 2, name: auth.user?.email || 'You', avatar: '👤', score: 2189, metric: 'Volume (lbs)', isCurrentUser: true, streak: 7, achievements: 4 },
    { id: '3', rank: 3, name: 'Emma Wilson', avatar: '⚡', score: 1956, metric: 'Volume (lbs)', isCurrentUser: false, streak: 5, achievements: 3 },
  ]);

  const [challenges] = useState<Challenge[]>([
    {
      id: '1',
      title: '30-Day Strength Challenge',
      description: 'Complete 30 workouts in 30 days',
      participants: 156,
      endDate: '2024-02-15',
      prize: '🏆 Champion Badge',
      isActive: true,
    },
    {
      id: '2',
      title: 'Volume Warriors',
      description: 'Lift the most total volume this week',
      participants: 89,
      endDate: '2024-01-28',
      prize: '💪 Strength Badge',
      isActive: true,
    },
    {
      id: '3',
      title: 'Consistency Kings',
      description: 'Maintain a 7-day workout streak',
      participants: 234,
      endDate: '2024-02-01',
      prize: '🔥 Streak Badge',
      isActive: true,
    },
  ]);

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1000);
  };

  const getCurrentLeaderboard = () => {
    switch (selectedTab) {
      case 'weekly':
        return weeklyLeaderboard;
      case 'monthly':
        return monthlyLeaderboard;
      case 'friends':
        return friendsLeaderboard;
      default:
        return weeklyLeaderboard;
    }
  };

  const renderLeaderboardItem = ({ item, index }: { item: LeaderboardEntry; index: number }) => (
    <View style={[styles.leaderboardItem, item.isCurrentUser && styles.currentUserItem]}>
      <View style={styles.rankSection}>
        <Text style={[styles.rankNumber, index < 3 && styles.topRank]}>
          {item.rank}
        </Text>
        <Text style={styles.avatar}>{item.avatar}</Text>
      </View>
      
      <View style={styles.userInfo}>
        <Text style={[styles.userName, item.isCurrentUser && styles.currentUserName]}>
          {item.name}
        </Text>
        <View style={styles.userStats}>
          <Text style={styles.userStat}>🔥 {item.streak} day streak</Text>
          <Text style={styles.userStat}>🏆 {item.achievements} achievements</Text>
        </View>
      </View>
      
      <View style={styles.scoreSection}>
        <Text style={styles.score}>{item.score.toLocaleString()}</Text>
        <Text style={styles.metric}>{item.metric}</Text>
      </View>
    </View>
  );

  const renderChallengeCard = (challenge: Challenge) => (
    <View style={styles.challengeCard}>
      <View style={styles.challengeHeader}>
        <Text style={styles.challengeTitle}>{challenge.title}</Text>
        <View style={styles.challengeBadge}>
          <Text style={styles.challengeBadgeText}>Active</Text>
        </View>
      </View>
      
      <Text style={styles.challengeDescription}>{challenge.description}</Text>
      
      <View style={styles.challengeStats}>
        <View style={styles.challengeStat}>
          <Ionicons size={16} name="people" color="#8E8E93" />
          <Text style={styles.challengeStatText}>{challenge.participants}</Text>
        </View>
        <View style={styles.challengeStat}>
          <Ionicons size={16} name="calendar" color="#8E8E93" />
          <Text style={styles.challengeStatText}>
            {new Date(challenge.endDate).toLocaleDateString()}
          </Text>
        </View>
        <View style={styles.challengeStat}>
          <Ionicons size={16} name="trophy" color="#FFD700" />
          <Text style={styles.challengeStatText}>{challenge.prize}</Text>
        </View>
      </View>
      
      <TouchableOpacity style={styles.joinButton}>
        <Text style={styles.joinButtonText}>Join Challenge</Text>
      </TouchableOpacity>
    </View>
  );

  const renderAchievementsSection = () => (
    <View style={styles.achievementsSection}>
      <Text style={styles.sectionTitle}>Your Achievements</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {achievements.slice(0, 5).map((achievement) => (
          <View key={achievement.id} style={styles.achievementCard}>
            <Text style={styles.achievementIcon}>{achievement.icon}</Text>
            <Text style={styles.achievementTitle}>{achievement.title}</Text>
            <Text style={styles.achievementProgress}>
              {achievement.progress}/{achievement.maxProgress}
            </Text>
          </View>
        ))}
      </ScrollView>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Leaderboard</Text>
        <TouchableOpacity style={styles.refreshButton}>
          <Ionicons size={20} name="refresh" color={colors.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Tab Navigation */}
        <View style={[styles.tabContainer, { backgroundColor: colors.surface }]}>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'weekly' && { backgroundColor: colors.primary }]}
            onPress={() => setSelectedTab('weekly')}
          >
            <Text style={[styles.tabText, { color: selectedTab === 'weekly' ? '#FFFFFF' : colors.text }]}>
              Weekly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'monthly' && { backgroundColor: colors.primary }]}
            onPress={() => setSelectedTab('monthly')}
          >
            <Text style={[styles.tabText, { color: selectedTab === 'monthly' ? '#FFFFFF' : colors.text }]}>
              Monthly
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, selectedTab === 'friends' && { backgroundColor: colors.primary }]}
            onPress={() => setSelectedTab('friends')}
          >
            <Text style={[styles.tabText, { color: selectedTab === 'friends' ? '#FFFFFF' : colors.text }]}>
              Friends
            </Text>
          </TouchableOpacity>
        </View>

        {/* Current User Stats */}
        <View style={styles.userStatsCard}>
          <View style={styles.userStatsHeader}>
            <Text style={styles.userStatsTitle}>Your Stats</Text>
            <Text style={styles.userStatsSubtitle}>This {selectedTab}</Text>
          </View>
          <View style={styles.userStatsGrid}>
            <View style={styles.userStatItem}>
              <Text style={styles.userStatNumber}>{workout.stats.totalWorkouts}</Text>
              <Text style={styles.userStatLabel}>Workouts</Text>
            </View>
            <View style={styles.userStatItem}>
              <Text style={styles.userStatNumber}>{workout.stats.totalSets}</Text>
              <Text style={styles.userStatLabel}>Sets</Text>
            </View>
            <View style={styles.userStatItem}>
              <Text style={styles.userStatNumber}>{workout.stats.currentStreak}</Text>
              <Text style={styles.userStatLabel}>Day Streak</Text>
            </View>
            <View style={styles.userStatItem}>
              <Text style={styles.userStatNumber}>{achievements.filter(a => a.unlocked).length}</Text>
              <Text style={styles.userStatLabel}>Achievements</Text>
            </View>
          </View>
        </View>

        {/* Leaderboard */}
        <View style={styles.leaderboardSection}>
          <Text style={styles.sectionTitle}>Top Performers</Text>
          <FlatList
            data={getCurrentLeaderboard()}
            renderItem={renderLeaderboardItem}
            keyExtractor={(item) => item.id}
            scrollEnabled={false}
          />
        </View>

        {/* Challenges */}
        <View style={styles.challengesSection}>
          <Text style={styles.sectionTitle}>Active Challenges</Text>
          {challenges.map((challenge) => renderChallengeCard(challenge))}
        </View>

        {/* Achievements */}
        {renderAchievementsSection()}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#8E8E93',
  },
  activeTabText: {
    color: 'white',
  },
  userStatsCard: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  userStatsHeader: {
    marginBottom: 16,
  },
  userStatsTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  userStatsSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
  },
  userStatsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  userStatItem: {
    alignItems: 'center',
    flex: 1,
  },
  userStatNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  userStatLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
  },
  leaderboardSection: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  leaderboardItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F2F2F7',
  },
  currentUserItem: {
    backgroundColor: '#F0F8FF',
    borderRadius: 8,
    marginHorizontal: -8,
    paddingHorizontal: 8,
  },
  rankSection: {
    flexDirection: 'row',
    alignItems: 'center',
    width: 60,
  },
  rankNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    marginRight: 8,
  },
  topRank: {
    color: '#FFD700',
  },
  avatar: {
    fontSize: 24,
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  currentUserName: {
    color: '#007AFF',
  },
  userStats: {
    flexDirection: 'row',
    marginTop: 4,
  },
  userStat: {
    fontSize: 12,
    color: '#8E8E93',
    marginRight: 12,
  },
  scoreSection: {
    alignItems: 'flex-end',
  },
  score: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  metric: {
    fontSize: 12,
    color: '#8E8E93',
  },
  challengesSection: {
    margin: 16,
  },
  challengeCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  challengeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  challengeTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  challengeBadge: {
    backgroundColor: '#34C759',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  challengeBadgeText: {
    fontSize: 12,
    color: 'white',
    fontWeight: '500',
  },
  challengeDescription: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 12,
  },
  challengeStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  challengeStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  challengeStatText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
  },
  joinButton: {
    backgroundColor: '#007AFF',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  joinButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
  },
  achievementsSection: {
    backgroundColor: 'white',
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  achievementCard: {
    alignItems: 'center',
    marginRight: 16,
    minWidth: 80,
  },
  achievementIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  achievementTitle: {
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  achievementProgress: {
    fontSize: 10,
    color: '#8E8E93',
  },
}); 