import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert, Modal, TextInput, Image, ScrollView } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { getRandomQuote } from '../../constants/motivation';
import type { AppDispatch } from '../../store/store';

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
  media?: {
    type: 'image' | 'video';
    url: string;
  };
  workoutData?: {
    exercises: string[];
    duration: number;
    sets: number;
  };
  achievementData?: {
    type: string;
    description: string;
  };
}

export default function FeedScreen() {
  const { colors } = useTheme();
  const dispatch: AppDispatch = useDispatch();
  const auth = useSelector((state: any) => state.auth);
  const workout = useSelector((state: any) => state.workout);
  const settings = useSelector((state: any) => state.settings);
  const friends = useSelector((state: any) => state.friends);
  
  const [feedItems, setFeedItems] = useState<FeedItem[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [showAddPost, setShowAddPost] = useState(false);
  const [newPostContent, setNewPostContent] = useState('');
  const [selectedMedia, setSelectedMedia] = useState<{ type: 'image' | 'video'; url: string } | undefined>(undefined);

  useEffect(() => {
    loadFeedItems();
  }, []);

  const loadFeedItems = () => {
    // Mock data - in real app, this would fetch from API
    const mockItems: FeedItem[] = [
      {
        id: '1',
        type: 'motivation',
        userId: 'system',
        userName: 'WorkPlus',
        content: getRandomQuote().text,
        timestamp: new Date().toISOString(),
        likes: 24,
        comments: 3,
        isLiked: false,
      },
      {
        id: '2',
        type: 'workout',
        userId: 'user1',
        userName: 'Sarah Johnson',
        userAvatar: 'https://via.placeholder.com/40',
        content: 'Just crushed my bench press PR! 💪',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        likes: 18,
        comments: 5,
        isLiked: true,
        media: {
          type: 'image',
          url: 'https://via.placeholder.com/300x200',
        },
        workoutData: {
          exercises: ['Bench Press', 'Incline Press'],
          duration: 45,
          sets: 8,
        },
      },
      {
        id: '3',
        type: 'achievement',
        userId: 'user2',
        userName: 'Mike Chen',
        userAvatar: 'https://via.placeholder.com/40',
        content: 'Achieved my 30-day streak! 🎉',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        likes: 32,
        comments: 8,
        isLiked: false,
        achievementData: {
          type: 'streak',
          description: '30 Day Streak',
        },
      },
    ];
    setFeedItems(mockItems);
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadFeedItems();
    setTimeout(() => setRefreshing(false), 1000);
  };

  const handleLike = (itemId: string) => {
    setFeedItems(prev => prev.map(item => {
      if (item.id === itemId) {
        return {
          ...item,
          likes: item.isLiked ? item.likes - 1 : item.likes + 1,
          isLiked: !item.isLiked,
        };
      }
      return item;
    }));
  };

  const handleComment = (itemId: string) => {
    Alert.prompt(
      'Add Comment',
      'Write your comment:',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Post', onPress: (comment) => {
          if (comment) {
            setFeedItems(prev => prev.map(item => {
              if (item.id === itemId) {
                return { ...item, comments: item.comments + 1 };
              }
              return item;
            }));
            Alert.alert('Success', 'Comment posted!');
          }
        }},
      ]
    );
  };

  const handleAddPost = () => {
    if (!newPostContent.trim()) {
      Alert.alert('Error', 'Please enter some content for your post.');
      return;
    }

    const newPost: FeedItem = {
      id: Date.now().toString(),
      type: 'workout',
      userId: auth.user?.id || 'user',
      userName: auth.user?.name || 'You',
      content: newPostContent,
      timestamp: new Date().toISOString(),
      likes: 0,
      comments: 0,
      isLiked: false,
      media: selectedMedia,
      workoutData: workout.currentWorkout ? {
        exercises: workout.currentWorkout.sets.map((set: any) => set.exerciseId),
        duration: workout.currentWorkout.duration,
        sets: workout.currentWorkout.sets.length,
      } : undefined,
    };

    setFeedItems(prev => [newPost, ...prev]);
    setNewPostContent('');
    setSelectedMedia(undefined);
    setShowAddPost(false);
    Alert.alert('Success', 'Post added to feed!');
  };

  const handleShareWorkout = () => {
    if (!workout.currentWorkout) {
      Alert.alert('No Active Workout', 'Start a workout first to share it!');
      return;
    }
    setShowAddPost(true);
  };

  const renderMotivationCard = (item: FeedItem) => (
    <View style={[styles.motivationCard, { backgroundColor: colors.card }]}>
      <View style={styles.motivationHeader}>
        <Ionicons name="heart" size={20} color="#FF6B6B" />
        <Text style={[styles.motivationTitle, { color: colors.text }]}>Daily Motivation</Text>
      </View>
      <Text style={[styles.motivationText, { color: colors.text }]}>"{item.content}"</Text>
      <View style={styles.motivationFooter}>
        <Text style={[styles.timestamp, { color: colors.textSecondary }]}>{new Date(item.timestamp).toLocaleTimeString()}</Text>
        <View style={styles.interactionButtons}>
          <TouchableOpacity onPress={() => handleLike(item.id)} style={styles.interactionButton}>
            <Ionicons name={item.isLiked ? "heart" : "heart-outline"} size={16} color={item.isLiked ? "#FF6B6B" : colors.textSecondary} />
            <Text style={[styles.interactionText, { color: colors.textSecondary }]}>{item.likes}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => handleComment(item.id)} style={styles.interactionButton}>
            <Ionicons name="chatbubble-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.interactionText, { color: colors.textSecondary }]}>{item.comments}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  const renderWorkoutCard = (item: FeedItem) => (
    <View style={[styles.workoutCard, { backgroundColor: colors.card }]}>
      <View style={styles.workoutHeader}>
        <Image source={{ uri: item.userAvatar || 'https://via.placeholder.com/40' }} style={styles.avatar} />
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: colors.text }]}>{item.userName}</Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }]}>{new Date(item.timestamp).toLocaleTimeString()}</Text>
        </View>
      </View>
      
      <Text style={[styles.workoutContent, { color: colors.text }]}>{item.content}</Text>
      
      {item.media && (
        <View style={styles.mediaContainer}>
          <Image source={{ uri: item.media.url }} style={styles.mediaImage} />
          {item.media.type === 'video' && (
            <View style={styles.videoOverlay}>
              <Ionicons name="play-circle" size={40} color="white" />
            </View>
          )}
        </View>
      )}
      
      {item.workoutData && (
        <View style={styles.workoutStats}>
          <View style={styles.statItem}>
            <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.statText, { color: colors.textSecondary }]}>{item.workoutData.duration} min</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="fitness-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.statText, { color: colors.textSecondary }]}>{item.workoutData.sets} sets</Text>
          </View>
          <View style={styles.statItem}>
            <Ionicons name="list-outline" size={16} color={colors.textSecondary} />
            <Text style={[styles.statText, { color: colors.textSecondary }]}>{item.workoutData.exercises.length} exercises</Text>
          </View>
        </View>
      )}
      
      <View style={styles.interactionButtons}>
        <TouchableOpacity onPress={() => handleLike(item.id)} style={styles.interactionButton}>
          <Ionicons name={item.isLiked ? "heart" : "heart-outline"} size={16} color={item.isLiked ? "#FF6B6B" : colors.textSecondary} />
          <Text style={[styles.interactionText, { color: colors.textSecondary }]}>{item.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleComment(item.id)} style={styles.interactionButton}>
          <Ionicons name="chatbubble-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.interactionText, { color: colors.textSecondary }]}>{item.comments}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.interactionButton}>
          <Ionicons name="share-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.interactionText, { color: colors.textSecondary }]}>Share</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderAchievementCard = (item: FeedItem) => (
    <View style={[styles.achievementCard, { backgroundColor: colors.card }]}>
      <View style={styles.achievementHeader}>
        <View style={styles.achievementIcon}>
          <Ionicons name="trophy" size={24} color="#FFD700" />
        </View>
        <View style={styles.userInfo}>
          <Text style={[styles.userName, { color: colors.text }]}>{item.userName}</Text>
          <Text style={[styles.timestamp, { color: colors.textSecondary }]}>{new Date(item.timestamp).toLocaleTimeString()}</Text>
        </View>
      </View>
      
      <Text style={[styles.achievementContent, { color: colors.text }]}>{item.content}</Text>
      
      {item.achievementData && (
        <View style={styles.achievementBadge}>
          <Text style={styles.achievementTitle}>{item.achievementData.description}</Text>
        </View>
      )}
      
      <View style={styles.interactionButtons}>
        <TouchableOpacity onPress={() => handleLike(item.id)} style={styles.interactionButton}>
          <Ionicons name={item.isLiked ? "heart" : "heart-outline"} size={16} color={item.isLiked ? "#FF6B6B" : "#8E8E93"} />
          <Text style={styles.interactionText}>{item.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => handleComment(item.id)} style={styles.interactionButton}>
          <Ionicons name="chatbubble-outline" size={16} color="#8E8E93" />
          <Text style={styles.interactionText}>{item.comments}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderFeedItem = ({ item }: { item: FeedItem }) => {
    switch (item.type) {
      case 'motivation':
        return renderMotivationCard(item);
      case 'workout':
        return renderWorkoutCard(item);
      case 'achievement':
        return renderAchievementCard(item);
      default:
        return null;
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Feed</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity onPress={handleShareWorkout} style={styles.headerButton}>
            <Ionicons name="add-circle" size={24} color={colors.primary} />
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={feedItems}
        renderItem={renderFeedItem}
        keyExtractor={(item) => item.id}
        style={styles.feedList}
        refreshing={refreshing}
        onRefresh={onRefresh}
        showsVerticalScrollIndicator={false}
      />

      {/* Add Post Modal */}
      <Modal visible={showAddPost} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddPost(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Share Workout</Text>
            <TouchableOpacity onPress={handleAddPost}>
              <Text style={styles.postButton}>Post</Text>
            </TouchableOpacity>
          </View>
          
          <ScrollView style={styles.modalContent}>
            <TextInput
              style={styles.postInput}
              placeholder="Share your workout experience..."
              placeholderTextColor="#8E8E93"
              value={newPostContent}
              onChangeText={setNewPostContent}
              multiline
              textAlignVertical="top"
            />
            
            {selectedMedia && (
              <View style={styles.mediaPreview}>
                <Image source={{ uri: selectedMedia.url }} style={styles.mediaPreviewImage} />
                <TouchableOpacity 
                  style={styles.removeMediaButton}
                  onPress={() => setSelectedMedia(undefined)}
                >
                  <Ionicons name="close-circle" size={24} color="white" />
                </TouchableOpacity>
              </View>
            )}
            
            <View style={styles.mediaButtons}>
              <TouchableOpacity style={styles.mediaButton}>
                <Ionicons name="camera" size={20} color="#007AFF" />
                <Text style={styles.mediaButtonText}>Photo</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.mediaButton}>
                <Ionicons name="videocam" size={20} color="#007AFF" />
                <Text style={styles.mediaButtonText}>Video</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1C1C1E',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  headerButtons: {
    flexDirection: 'row',
  },
  headerButton: {
    padding: 8,
  },
  feedList: {
    flex: 1,
  },
  motivationCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  motivationHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  motivationTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginLeft: 8,
  },
  motivationText: {
    fontSize: 18,
    fontStyle: 'italic',
    color: 'white',
    lineHeight: 24,
    marginBottom: 12,
  },
  motivationFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timestamp: {
    fontSize: 12,
    color: '#8E8E93',
  },
  interactionButtons: {
    flexDirection: 'row',
  },
  interactionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 16,
  },
  interactionText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
  },
  workoutCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  workoutHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
  },
  workoutContent: {
    fontSize: 16,
    color: 'white',
    lineHeight: 22,
    marginBottom: 12,
  },
  mediaContainer: {
    marginBottom: 12,
    borderRadius: 8,
    overflow: 'hidden',
  },
  mediaImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  videoOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  workoutStats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statText: {
    fontSize: 12,
    color: '#8E8E93',
    marginLeft: 4,
  },
  achievementCard: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    margin: 16,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  achievementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  achievementIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,215,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  achievementContent: {
    fontSize: 16,
    color: 'white',
    lineHeight: 22,
    marginBottom: 12,
  },
  achievementBadge: {
    backgroundColor: 'rgba(255,215,0,0.2)',
    padding: 8,
    borderRadius: 8,
    marginBottom: 12,
    alignItems: 'center',
  },
  achievementTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFD700',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: '#1C1C1E',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  cancelButton: {
    fontSize: 16,
    color: '#8E8E93',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
  },
  postButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  postInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: 'white',
    minHeight: 120,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 16,
  },
  mediaPreview: {
    position: 'relative',
    marginBottom: 16,
  },
  mediaPreviewImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  removeMediaButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderRadius: 12,
  },
  mediaButtons: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  mediaButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 8,
    minWidth: 100,
    justifyContent: 'center',
  },
  mediaButtonText: {
    fontSize: 14,
    color: '#007AFF',
    marginLeft: 4,
  },
}); 