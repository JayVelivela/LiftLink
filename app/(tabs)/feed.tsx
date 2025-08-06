import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useTheme } from '../../contexts/ThemeContext';

interface FeedItem {
  id: string;
  type: 'motivation' | 'workout' | 'achievement';
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  timestamp: string;
  likes: number;
  comments: number;
  isLiked: boolean;
  workoutData?: {
    exercises: string[];
    duration: number;
    sets: number;
  };
}

const mockFeedData: FeedItem[] = [
  {
    id: '1',
    type: 'workout',
    userId: 'user1',
    userName: 'Alex Johnson',
    content: 'Just crushed my morning workout! 💪',
    timestamp: '2 hours ago',
    likes: 15,
    comments: 3,
    isLiked: false,
    workoutData: {
      exercises: ['Push-ups', 'Squats', 'Planks'],
      duration: 45,
      sets: 12,
    },
  },
  {
    id: '2',
    type: 'motivation',
    userId: 'user2',
    userName: 'Sarah Chen',
    content: 'Remember: Progress, not perfection! 🎯',
    timestamp: '4 hours ago',
    likes: 8,
    comments: 1,
    isLiked: true,
  },
  {
    id: '3',
    type: 'achievement',
    userId: 'user3',
    userName: 'Mike Williams',
    content: 'Hit my 30-day streak today! Consistency is key 🔥',
    timestamp: '6 hours ago',
    likes: 22,
    comments: 5,
    isLiked: false,
  },
];

export default function FeedScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  
  const [feedItems, setFeedItems] = useState<FeedItem[]>(mockFeedData);
  const [refreshing, setRefreshing] = useState(false);

  const handleLike = (itemId: string) => {
    setFeedItems(items => 
      items.map(item => 
        item.id === itemId 
          ? { 
              ...item, 
              isLiked: !item.isLiked, 
              likes: item.isLiked ? item.likes - 1 : item.likes + 1 
            }
          : item
      )
    );
  };

  const handleRefresh = () => {
    setRefreshing(true);
    // Simulate refresh
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const renderFeedItem = ({ item }: { item: FeedItem }) => (
    <View style={[styles.feedItem, { backgroundColor: colors.card, borderColor: colors.border }]}>
      {/* User Header */}
      <View style={styles.userHeader}>
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <Text style={styles.avatarText}>{item.userName.charAt(0)}</Text>
        </View>
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: colors.text }]}>{item.userName}</Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }]}>{item.timestamp}</Text>
        </View>
        <TouchableOpacity>
          <Ionicons name="ellipsis-horizontal" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <Text style={[styles.content, { color: colors.text }]}>{item.content}</Text>

      {/* Workout Data */}
      {item.workoutData && (
        <View style={[styles.workoutCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.workoutTitle, { color: colors.text }]}>Workout Summary</Text>
          <Text style={[styles.workoutDetail, { color: colors.textSecondary }]}>
            {item.workoutData.exercises.join(', ')}
          </Text>
          <Text style={[styles.workoutDetail, { color: colors.textSecondary }]}>
            {item.workoutData.duration} minutes • {item.workoutData.sets} sets
          </Text>
        </View>
      )}

      {/* Actions */}
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={() => handleLike(item.id)}
        >
          <Ionicons 
            name={item.isLiked ? "heart" : "heart-outline"} 
            size={20} 
            color={item.isLiked ? "#FF3B30" : colors.textSecondary} 
          />
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>{item.likes}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
          <Text style={[styles.actionText, { color: colors.textSecondary }]}>{item.comments}</Text>
        </TouchableOpacity>
        
        <TouchableOpacity style={styles.actionButton}>
          <Ionicons name="share-outline" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Feed</Text>
        <TouchableOpacity>
          <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Feed */}
      <FlatList
        data={feedItems}
        renderItem={renderFeedItem}
        keyExtractor={(item) => item.id}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.feedContainer}
      />
    </View>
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 50,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  feedContainer: {
    padding: 16,
  },
  feedItem: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  avatarText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
  },
  timestamp: {
    fontSize: 12,
    marginTop: 2,
  },
  content: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 12,
  },
  workoutCard: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
  },
  workoutTitle: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  workoutDetail: {
    fontSize: 12,
    marginBottom: 2,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  actionText: {
    marginLeft: 4,
    fontSize: 12,
  },
}); 