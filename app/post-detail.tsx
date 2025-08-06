import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSelector } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../contexts/ThemeContext';

interface Comment {
  id: string;
  userId: string;
  userName: string;
  content: string;
  timestamp: string;
  likes: number;
}

interface Post {
  id: string;
  type: 'motivation' | 'workout' | 'achievement';
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  timestamp: string;
  likes: number;
  comments: Comment[];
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

export default function PostDetailScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const { postId } = useLocalSearchParams();
  const auth = useSelector((state: any) => state.auth);
  
  const [newComment, setNewComment] = useState('');
  const [post, setPost] = useState<Post>({
    id: postId as string,
    type: 'workout',
    userId: auth.user?.id || 'user',
    userName: auth.user?.name || 'You',
    content: 'Just completed an amazing workout! 💪',
    timestamp: new Date().toISOString(),
    likes: 12,
    comments: [
      {
        id: '1',
        userId: 'user2',
        userName: 'Mike Chen',
        content: 'Great job! Keep it up! 🔥',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        likes: 3,
      },
      {
        id: '2',
        userId: 'user3',
        userName: 'Sarah Johnson',
        content: 'What exercises did you do?',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        likes: 1,
      },
    ],
    isLiked: false,
    workoutData: {
      exercises: ['Bench Press', 'Squats', 'Deadlifts'],
      duration: 45,
      sets: 12,
    },
  });

  const handleLike = () => {
    setPost(prev => ({
      ...prev,
      likes: prev.isLiked ? prev.likes - 1 : prev.likes + 1,
      isLiked: !prev.isLiked,
    }));
  };

  const handleAddComment = () => {
    if (!newComment.trim()) {
      Alert.alert('Error', 'Please enter a comment');
      return;
    }

    const comment: Comment = {
      id: Date.now().toString(),
      userId: auth.user?.id || 'user',
      userName: auth.user?.name || 'You',
      content: newComment,
      timestamp: new Date().toISOString(),
      likes: 0,
    };

    setPost(prev => ({
      ...prev,
      comments: [comment, ...prev.comments],
    }));

    setNewComment('');
    Alert.alert('Success', 'Comment added!');
  };

  const renderComment = (comment: Comment) => (
    <View key={comment.id} style={[styles.commentItem, { backgroundColor: colors.card }]}>
      <View style={styles.commentHeader}>
        <Text style={[styles.commentUserName, { color: colors.text }]}>{comment.userName}</Text>
        <Text style={[styles.commentTimestamp, { color: colors.textSecondary }]}>
          {new Date(comment.timestamp).toLocaleTimeString()}
        </Text>
      </View>
      <Text style={[styles.commentContent, { color: colors.text }]}>{comment.content}</Text>
      <View style={styles.commentActions}>
        <TouchableOpacity style={styles.commentAction}>
          <Ionicons name="heart-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.commentActionText, { color: colors.textSecondary }]}>{comment.likes}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.commentAction}>
          <Ionicons name="chatbubble-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.commentActionText, { color: colors.textSecondary }]}>Reply</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Post</Text>
        <TouchableOpacity style={styles.shareButton}>
          <Ionicons name="share-outline" size={24} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content}>
        {/* Post Content */}
        <View style={[styles.postCard, { backgroundColor: colors.card }]}>
          <View style={styles.postHeader}>
            <Image 
              source={{ uri: post.userAvatar || 'https://via.placeholder.com/40' }} 
              style={styles.avatar} 
            />
            <View style={styles.userInfo}>
              <Text style={[styles.userName, { color: colors.text }]}>{post.userName}</Text>
              <Text style={[styles.timestamp, { color: colors.textSecondary }]}>
                {new Date(post.timestamp).toLocaleTimeString()}
              </Text>
            </View>
          </View>
          
          <Text style={[styles.postContent, { color: colors.text }]}>{post.content}</Text>
          
          {post.media && (
            <View style={styles.mediaContainer}>
              <Image source={{ uri: post.media.url }} style={styles.mediaImage} />
            </View>
          )}
          
          {post.workoutData && (
            <View style={styles.workoutStats}>
              <View style={styles.statItem}>
                <Ionicons name="time-outline" size={16} color={colors.textSecondary} />
                <Text style={[styles.statText, { color: colors.textSecondary }]}>{post.workoutData.duration} min</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="barbell-outline" size={16} color={colors.textSecondary} />
                <Text style={[styles.statText, { color: colors.textSecondary }]}>{post.workoutData.sets} sets</Text>
              </View>
            </View>
          )}
          
          <View style={styles.postActions}>
            <TouchableOpacity onPress={handleLike} style={styles.actionButton}>
              <Ionicons 
                name={post.isLiked ? "heart" : "heart-outline"} 
                size={20} 
                color={post.isLiked ? "#FF6B6B" : colors.textSecondary} 
              />
              <Text style={[styles.actionText, { color: colors.textSecondary }]}>{post.likes}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionButton}>
              <Ionicons name="chatbubble-outline" size={20} color={colors.textSecondary} />
              <Text style={[styles.actionText, { color: colors.textSecondary }]}>{post.comments.length}</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Comments Section */}
        <View style={styles.commentsSection}>
          <Text style={[styles.commentsTitle, { color: colors.text }]}>
            Comments ({post.comments.length})
          </Text>
          {post.comments.map(renderComment)}
        </View>
      </ScrollView>

      {/* Comment Input */}
      <View style={[styles.commentInput, { backgroundColor: colors.surface }]}>
        <TextInput
          style={[styles.input, { backgroundColor: colors.card, color: colors.text }]}
          placeholder="Add a comment..."
          placeholderTextColor={colors.textSecondary}
          value={newComment}
          onChangeText={setNewComment}
          multiline
        />
        <TouchableOpacity 
          style={[styles.sendButton, { backgroundColor: colors.primary }]}
          onPress={handleAddComment}
        >
          <Ionicons name="send" size={20} color="white" />
        </TouchableOpacity>
      </View>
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
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  backButton: {
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  shareButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  postCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  postHeader: {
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
  },
  timestamp: {
    fontSize: 14,
  },
  postContent: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 12,
  },
  mediaContainer: {
    marginBottom: 12,
  },
  mediaImage: {
    width: '100%',
    height: 200,
    borderRadius: 8,
    resizeMode: 'cover',
  },
  workoutStats: {
    flexDirection: 'row',
    marginBottom: 12,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  statText: {
    fontSize: 14,
    marginLeft: 4,
  },
  postActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
    paddingTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 24,
  },
  actionText: {
    fontSize: 14,
    marginLeft: 4,
  },
  commentsSection: {
    paddingHorizontal: 16,
  },
  commentsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  commentItem: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  commentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  commentUserName: {
    fontSize: 14,
    fontWeight: '600',
  },
  commentTimestamp: {
    fontSize: 12,
  },
  commentContent: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  commentActions: {
    flexDirection: 'row',
  },
  commentAction: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  commentActionText: {
    fontSize: 12,
    marginLeft: 4,
  },
  commentInput: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  input: {
    flex: 1,
    padding: 12,
    borderRadius: 20,
    marginRight: 8,
    maxHeight: 80,
  },
  sendButton: {
    padding: 12,
    borderRadius: 20,
  },
}); 