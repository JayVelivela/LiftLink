import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch, Alert, Modal, TextInput } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useSupabase } from '../../contexts/SupabaseContext';
import { AuthService } from '../../services/authService';
import { 
  toggleDarkMode, 
  togglePushNotifications, 
  toggleProfileVisibility, 
  setUnits,
  updateProfile,
  initializeSettings 
} from '../../store/settingsSlice';
import { 
  generateFriendCode, 
  sendFriendRequest, 
  acceptFriendRequest, 
  rejectFriendRequest,
  clearError as clearFriendsError 
} from '../../store/friendsSlice';
import type { AppDispatch } from '../../store/store';

export default function ProfileScreen() {
  const { colors, isDarkMode, toggleTheme } = useTheme();
  const { user, session, connected, signOut: supabaseSignOut } = useSupabase();
  const dispatch: AppDispatch = useDispatch();
  const router = useRouter();
  const auth = useSelector((state: any) => state.auth);
  const settings = useSelector((state: any) => state.settings);
  const workout = useSelector((state: any) => state.workout);
  const friends = useSelector((state: any) => state.friends);
  
  const [showFriendCode, setShowFriendCode] = useState(false);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [friendCodeInput, setFriendCodeInput] = useState('');
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [editName, setEditName] = useState(user?.user_metadata?.name || user?.email?.split('@')[0] || 'User');
  const [editBio, setEditBio] = useState('');

  useEffect(() => {
    if (user && !settings.profile.email) {
      dispatch(initializeSettings({
        email: user.email || '',
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        theme: settings.app.darkMode ? 'dark' : 'light'
      }));
    }
  }, [user, dispatch]);

  useEffect(() => {
    if (friends.error) {
      Alert.alert('Error', friends.error);
      dispatch(clearFriendsError());
    }
  }, [friends.error, dispatch]);

  useEffect(() => {
    // If no user session, redirect to login
    if (!user && !session) {
      router.replace('/login' as any);
    }
  }, [user, session, router]);

  const handleSignOut = async () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Sign Out', 
          style: 'destructive', 
          onPress: async () => {
            try {
              // Use Supabase sign out
              await supabaseSignOut();
              router.replace('/login' as any);
            } catch (error) {
              console.error('Sign out error:', error);
              Alert.alert('Error', 'Failed to sign out. Please try again.');
            }
          }
        }
      ]
    );
  };

  const handleGenerateFriendCode = () => {
    if (user?.id) {
      dispatch(generateFriendCode(user.id));
      setShowFriendCode(true);
    }
  };

  const handleAddFriend = () => {
    if (!friendCodeInput.trim()) {
      Alert.alert('Error', 'Please enter a friend code.');
      return;
    }

    if (user?.id) {
      dispatch(sendFriendRequest({ fromUserId: user.id, friendCode: friendCodeInput.trim() }));
      setFriendCodeInput('');
      setShowAddFriend(false);
    }
  };

  const handleAcceptFriendRequest = (requestId: string) => {
    dispatch(acceptFriendRequest(requestId));
  };

  const handleRejectFriendRequest = (requestId: string) => {
    dispatch(rejectFriendRequest(requestId));
  };

  const handleUpdateProfile = () => {
    dispatch(updateProfile({ name: editName, bio: editBio }));
    setShowEditProfile(false);
  };

  // Get user info from Supabase or fallback to settings
  const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || settings.profile.name || 'User';
  const userEmail = user?.email || settings.profile.email || '';
  const userBio = settings.profile.bio || 'Welcome to WorkPlus!';

  const renderProfileHeader = () => (
    <View style={styles.profileHeader}>
      <View style={styles.avatarContainer}>
        <Text style={styles.avatarText}>{userName.charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.profileName}>{userName}</Text>
      <Text style={styles.profileEmail}>{userEmail}</Text>
      <Text style={styles.profileBio}>{userBio}</Text>
      
      <View style={styles.connectionStatus}>
        {connected ? (
          <View style={styles.connectedBadge}>
            <Text style={styles.connectedText}>✅ Synced with cloud</Text>
          </View>
        ) : (
          <View style={styles.offlineBadge}>
            <Text style={styles.offlineText}>📱 Offline mode</Text>
          </View>
        )}
      </View>
      
      <TouchableOpacity style={styles.editProfileButton} onPress={() => setShowEditProfile(true)}>
        <Text style={styles.editProfileText}>Edit Profile</Text>
      </TouchableOpacity>
    </View>
  );

  const renderStats = () => (
    <View style={styles.statsContainer}>
      <View style={styles.statItem}>
        <Text style={styles.statNumber}>{workout.stats.currentStreak}</Text>
        <Text style={styles.statLabel}>Day Streak</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={styles.statNumber}>{workout.stats.totalWorkouts}</Text>
        <Text style={styles.statLabel}>Workouts</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={styles.statNumber}>{workout.stats.totalSets}</Text>
        <Text style={styles.statLabel}>Total Sets</Text>
      </View>
      <View style={styles.statItem}>
        <Text style={styles.statNumber}>{friends.friends.length}</Text>
        <Text style={styles.statLabel}>Friends</Text>
      </View>
    </View>
  );

  const renderSettingsSection = (title: string, children: React.ReactNode) => (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.text, fontWeight: '600' }]}>{title}</Text>
      {children}
    </View>
  );

  const renderSettingItem = (
    title: string, 
    value?: string, 
    onPress?: () => void, 
    rightElement?: React.ReactNode
  ) => (
    <TouchableOpacity style={[styles.settingItem, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]} onPress={onPress} disabled={!onPress}>
      <Text style={[styles.settingTitle, { color: colors.text, fontWeight: '600' }]}>{title}</Text>
      {value && <Text style={[styles.settingValue, { color: colors.textSecondary }]}>{value}</Text>}
      {rightElement}
      {onPress && <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />}
    </TouchableOpacity>
  );

  const renderSwitchItem = (title: string, value: boolean, onValueChange: (value: boolean) => void) => (
    <View style={[styles.settingItem, { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border }]}>
      <Text style={[styles.settingTitle, { color: colors.text, fontWeight: '600' }]}>{title}</Text>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={value ? '#FFFFFF' : '#FFFFFF'}
      />
    </View>
  );

  // Show loading state if no user data
  if (!user && !session) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
        <Text style={[{ color: colors.text }]}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Profile</Text>
        <TouchableOpacity onPress={handleSignOut} style={styles.signOutButton}>
          <Ionicons name="log-out-outline" size={24} color="#FF3B30" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {renderProfileHeader()}
        {renderStats()}

        {renderSettingsSection('Friends', (
          <>
            <TouchableOpacity style={[styles.friendButton, { backgroundColor: colors.card }]} onPress={handleGenerateFriendCode}>
              <Ionicons name="person-add-outline" size={20} color={colors.primary} />
              <Text style={[styles.friendButtonText, { color: colors.primary }]}>Share Friend Code</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={[styles.friendButton, { backgroundColor: colors.card }]} onPress={() => setShowAddFriend(true)}>
              <Ionicons name="add-circle-outline" size={20} color={colors.primary} />
              <Text style={[styles.friendButtonText, { color: colors.primary }]}>Add Friend</Text>
            </TouchableOpacity>

            {friends.friendRequests.length > 0 && (
              <View style={styles.friendRequests}>
                <Text style={styles.friendRequestsTitle}>Friend Requests ({friends.friendRequests.length})</Text>
                {friends.friendRequests.map((request: any) => (
                  <View key={request.id} style={styles.friendRequest}>
                    <View style={styles.friendRequestInfo}>
                      <Text style={styles.friendRequestName}>{request.fromUserName}</Text>
                      <Text style={styles.friendRequestEmail}>{request.fromUserEmail}</Text>
                    </View>
                    <View style={styles.friendRequestActions}>
                      <TouchableOpacity 
                        style={[styles.friendRequestButton, styles.acceptButton]}
                        onPress={() => handleAcceptFriendRequest(request.id)}
                      >
                        <Text style={styles.acceptButtonText}>Accept</Text>
                      </TouchableOpacity>
                      <TouchableOpacity 
                        style={[styles.friendRequestButton, styles.rejectButton]}
                        onPress={() => handleRejectFriendRequest(request.id)}
                      >
                        <Text style={styles.rejectButtonText}>Reject</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            )}
          </>
        ))}

        {renderSettingsSection('App Settings', (
          <>
            {renderSwitchItem('Dark Mode', isDarkMode, () => toggleTheme())}
            {renderSwitchItem('Push Notifications', settings.app.pushNotifications, (value) => dispatch(togglePushNotifications()))}
            {renderSettingItem('Units', settings.app.units, () => {
              Alert.alert(
                'Units',
                'Choose your preferred units',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Lbs', onPress: () => dispatch(setUnits('lbs')) },
                  { text: 'Kg', onPress: () => dispatch(setUnits('kg')) }
                ]
              );
            })}
          </>
        ))}

        {renderSettingsSection('Privacy & Security', (
          <>
            {renderSwitchItem('Public Profile', settings.privacy.profileVisibility === 'public', (value) => dispatch(toggleProfileVisibility()))}
            {renderSettingItem('Change Password', undefined, () => Alert.alert('Coming Soon', 'Password change feature will be available soon.'))}
            {renderSettingItem('Privacy Policy', undefined, () => Alert.alert('Privacy Policy', 'Our privacy policy can be found on our website.'))}
          </>
        ))}

        {renderSettingsSection('Data & Export', (
          <>
            {renderSettingItem('Export Data', undefined, () => Alert.alert('Coming Soon', 'Data export feature will be available soon.'))}
            {renderSettingItem('Delete Account', undefined, () => Alert.alert('Delete Account', 'This action cannot be undone. Please contact support.'))}
          </>
        ))}

        {renderSettingsSection('Support', (
          <>
            {renderSettingItem('Help Center', undefined, () => Alert.alert('Help Center', 'Visit our help center for tutorials and FAQs.'))}
            {renderSettingItem('Contact Support', undefined, () => Alert.alert('Contact Support', 'Email us at support@workplus.app'))}
            {renderSettingItem('About WorkPlus', undefined, () => Alert.alert('About', 'WorkPlus v1.0.0\nYour Social Fitness Network'))}
          </>
        ))}
      </ScrollView>

      {/* Friend Code Modal */}
      <Modal visible={showFriendCode} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowFriendCode(false)}>
              <Text style={styles.cancelButton}>Close</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Your Friend Code</Text>
            <View style={{ width: 50 }} />
          </View>
          
          <View style={styles.modalContent}>
            <View style={styles.friendCodeContainer}>
              <Text style={styles.friendCodeLabel}>Share this code with friends:</Text>
              <Text style={styles.friendCode}>{friends.friendCode || 'Generating...'}</Text>
              <TouchableOpacity style={styles.copyButton}>
                <Ionicons name="copy-outline" size={20} color="#007AFF" />
                <Text style={styles.copyButtonText}>Copy Code</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Friend Modal */}
      <Modal visible={showAddFriend} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowAddFriend(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Add Friend</Text>
            <TouchableOpacity onPress={handleAddFriend}>
              <Text style={styles.addButton}>Add</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalContent}>
            <Text style={styles.inputLabel}>Enter Friend Code:</Text>
            <TextInput
              style={styles.friendCodeInput}
              value={friendCodeInput}
              onChangeText={setFriendCodeInput}
              placeholder="e.g., ABC123XYZ"
              placeholderTextColor="#8E8E93"
              autoCapitalize="characters"
              autoCorrect={false}
            />
          </View>
        </View>
      </Modal>

      {/* Edit Profile Modal */}
      <Modal visible={showEditProfile} animationType="slide" presentationStyle="pageSheet">
        <View style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={() => setShowEditProfile(false)}>
              <Text style={styles.cancelButton}>Cancel</Text>
            </TouchableOpacity>
            <Text style={styles.modalTitle}>Edit Profile</Text>
            <TouchableOpacity onPress={handleUpdateProfile}>
              <Text style={styles.saveButton}>Save</Text>
            </TouchableOpacity>
          </View>
          
          <View style={styles.modalContent}>
            <Text style={styles.inputLabel}>Name:</Text>
            <TextInput
              style={styles.profileInput}
              value={editName}
              onChangeText={setEditName}
              placeholder="Your name"
              placeholderTextColor="#8E8E93"
            />
            
            <Text style={styles.inputLabel}>Bio:</Text>
            <TextInput
              style={[styles.profileInput, styles.bioInput]}
              value={editBio}
              onChangeText={setEditBio}
              placeholder="Tell us about yourself"
              placeholderTextColor="#8E8E93"
              multiline
              textAlignVertical="top"
            />
          </View>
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
  signOutButton: {
    padding: 8,
  },
  content: {
    flex: 1,
  },
  profileHeader: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#007AFF',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
  },
  profileName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 16,
    color: '#8E8E93',
    marginBottom: 8,
  },
  profileBio: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'center',
    marginBottom: 16,
  },
  connectionStatus: {
    marginBottom: 16,
  },
  connectedBadge: {
    backgroundColor: '#34C759',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  connectedText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  offlineBadge: {
    backgroundColor: '#FF9500',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  offlineText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  editProfileButton: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 20,
    paddingVertical: 8,
    borderRadius: 20,
  },
  editProfileText: {
    color: '#007AFF',
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.1)',
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
  },
  statLabel: {
    fontSize: 12,
    color: '#8E8E93',
    marginTop: 4,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: 'white',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: 16,
    marginBottom: 1,
  },
  settingTitle: {
    flex: 1,
    fontSize: 16,
    color: 'white',
  },
  settingValue: {
    fontSize: 16,
    color: '#8E8E93',
    marginRight: 8,
  },
  friendButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: 16,
    marginBottom: 1,
  },
  friendButtonText: {
    fontSize: 16,
    color: '#007AFF',
    marginLeft: 12,
  },
  friendRequests: {
    marginTop: 16,
  },
  friendRequestsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: 'white',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  friendRequest: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginHorizontal: 16,
    marginBottom: 1,
  },
  friendRequestInfo: {
    flex: 1,
  },
  friendRequestName: {
    fontSize: 16,
    color: 'white',
  },
  friendRequestEmail: {
    fontSize: 14,
    color: '#8E8E93',
  },
  friendRequestActions: {
    flexDirection: 'row',
  },
  friendRequestButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    marginLeft: 8,
  },
  acceptButton: {
    backgroundColor: '#34C759',
  },
  rejectButton: {
    backgroundColor: '#FF3B30',
  },
  acceptButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
  },
  rejectButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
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
  addButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  saveButton: {
    fontSize: 16,
    color: '#007AFF',
    fontWeight: '600',
  },
  modalContent: {
    flex: 1,
    padding: 16,
  },
  friendCodeContainer: {
    alignItems: 'center',
    padding: 32,
  },
  friendCodeLabel: {
    fontSize: 16,
    color: 'white',
    marginBottom: 16,
  },
  friendCode: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 24,
    letterSpacing: 2,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  copyButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  inputLabel: {
    fontSize: 16,
    color: 'white',
    marginBottom: 8,
  },
  friendCodeInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: 'white',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  profileInput: {
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: 'white',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 16,
  },
  bioInput: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
}); 