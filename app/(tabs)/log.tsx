import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal, FlatList, Image } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { startWorkout, addSet, finishWorkout, clearCurrentWorkout, saveWorkout } from '../../store/workoutSlice';
import { getRandomQuote } from '../../constants/motivation';
import { exerciseLibrary, getExercisesByCategory, getExerciseById } from '../../constants/exercises';
import type { AppDispatch } from '../../store/store';

interface ExerciseSet {
  id: string;
  weight: number;
  reps: number;
  completed: boolean;
}

interface WorkoutExercise {
  id: string;
  name: string;
  sets: ExerciseSet[];
  notes?: string;
}

export default function LogScreen() {
  const { colors } = useTheme();
  const dispatch: AppDispatch = useDispatch();
  const auth = useSelector((state: any) => state.auth);
  const workout = useSelector((state: any) => state.workout);
  const settings = useSelector((state: any) => state.settings);
  
  const [isWorkoutActive, setIsWorkoutActive] = useState(false);
  const [workoutName, setWorkoutName] = useState('');
  const [currentExercises, setCurrentExercises] = useState<WorkoutExercise[]>([]);
  const [showExerciseLibrary, setShowExerciseLibrary] = useState(false);
  const [showAddExercise, setShowAddExercise] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<any>(null);
  const [dailyQuote] = useState(getRandomQuote());
  const [workoutStartTime, setWorkoutStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [showPastWorkouts, setShowPastWorkouts] = useState(false);

  useEffect(() => {
    if (workout.currentWorkout) {
      setIsWorkoutActive(true);
      setWorkoutName(workout.currentWorkout.name || 'My Workout');
      setCurrentExercises(workout.currentWorkout.exercises || []);
    }
  }, [workout.currentWorkout]);

  // Timer effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isWorkoutActive && workoutStartTime) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - workoutStartTime.getTime()) / 1000));
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isWorkoutActive, workoutStartTime]);

  const handleStartWorkout = () => {
    if (!workoutName.trim()) {
      Alert.alert('Workout Name Required', 'Please enter a name for your workout');
      return;
    }
    
    if (!auth.user?.id) {
      Alert.alert('Authentication Required', 'Please log in to start a workout');
      return;
    }
    
    setWorkoutStartTime(new Date());
    dispatch(startWorkout({
      name: workoutName,
      exercises: [],
      startTime: new Date().toISOString(),
      userId: auth.user.id
    }));
    setIsWorkoutActive(true);
  };

  const handleAddExercise = (exercise: any) => {
    const newExercise: WorkoutExercise = {
      id: Date.now().toString(),
      name: exercise.name,
      sets: [
        { id: '1', weight: 0, reps: 0, completed: false },
        { id: '2', weight: 0, reps: 0, completed: false },
        { id: '3', weight: 0, reps: 0, completed: false }
      ]
    };
    
    setCurrentExercises([...currentExercises, newExercise]);
    setShowExerciseLibrary(false);
    setSelectedExercise(null);
  };

  const handleUpdateSet = (exerciseId: string, setIndex: number, field: 'weight' | 'reps', value: number) => {
    const updatedExercises = currentExercises.map(exercise => {
      if (exercise.id === exerciseId) {
        const updatedSets = [...exercise.sets];
        updatedSets[setIndex] = { ...updatedSets[setIndex], [field]: value };
        return { ...exercise, sets: updatedSets };
      }
      return exercise;
    });
    setCurrentExercises(updatedExercises);
  };

  const handleToggleSetCompleted = (exerciseId: string, setIndex: number) => {
    const updatedExercises = currentExercises.map(exercise => {
      if (exercise.id === exerciseId) {
        const updatedSets = [...exercise.sets];
        updatedSets[setIndex] = { ...updatedSets[setIndex], completed: !updatedSets[setIndex].completed };
        return { ...exercise, sets: updatedSets };
      }
      return exercise;
    });
    setCurrentExercises(updatedExercises);
  };

  const handleFinishWorkout = () => {
    if (currentExercises.length === 0) {
      Alert.alert('No Exercises', 'Please add at least one exercise to your workout');
      return;
    }

    const totalSets = currentExercises.reduce((total, exercise) => total + exercise.sets.length, 0);
    const completedSets = currentExercises.reduce((total, exercise) => 
      total + exercise.sets.filter(set => set.completed).length, 0
    );

    const workoutData = {
      id: Date.now().toString(),
      userId: auth.user?.id || 'user',
      name: workoutName,
      exercises: currentExercises,
      duration: workoutStartTime ? Math.floor((Date.now() - workoutStartTime.getTime()) / 60000) : 0,
      sets: totalSets,
      completedSets,
      date: new Date().toISOString(),
      isPublic: true
    };

    if (!workoutData.userId || workoutData.userId === 'user') {
      Alert.alert('Error', 'User not authenticated. Please log in again.');
      return;
    }

    dispatch(saveWorkout(workoutData));
    dispatch(finishWorkout(workoutData));
    
    Alert.alert(
      'Workout Complete! 🎉',
      `Great job! You completed ${completedSets}/${totalSets} sets in ${workoutData.duration} minutes.`,
      [
        {
          text: 'OK',
          onPress: () => {
            setIsWorkoutActive(false);
            setWorkoutName('');
            setCurrentExercises([]);
            setWorkoutStartTime(null);
            setElapsedTime(0);
          }
        }
      ]
    );
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const renderTimer = () => (
    <View style={[styles.timerContainer, { backgroundColor: colors.card }]}>
      <Ionicons name="time-outline" size={20} color={colors.primary} />
      <Text style={[styles.timerText, { color: colors.text }]}>{formatTime(elapsedTime)}</Text>
    </View>
  );

  const renderMotivationCard = () => (
    <View style={[styles.motivationCard, { backgroundColor: colors.card }]}>
      <Ionicons size={24} name="heart" color="#FF6B6B" />
      <Text style={[styles.quoteText, { color: colors.text }]}>"{dailyQuote.text}"</Text>
      <Text style={[styles.quoteAuthor, { color: colors.textSecondary }]}>— {dailyQuote.author}</Text>
    </View>
  );

  const renderExerciseCard = (exercise: WorkoutExercise) => (
    <View key={exercise.id} style={[styles.exerciseCard, { backgroundColor: colors.card }]}>
      <View style={styles.exerciseHeader}>
        <Text style={[styles.exerciseName, { color: colors.text }]}>{exercise.name}</Text>
        <TouchableOpacity 
          style={styles.removeExerciseButton}
          onPress={() => setCurrentExercises(currentExercises.filter(e => e.id !== exercise.id))}
        >
          <Ionicons name="close-circle" size={20} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>
      
      <View style={styles.setsContainer}>
        <View style={styles.setHeader}>
          <Text style={[styles.setHeaderText, { color: colors.textSecondary }]}>Set</Text>
          <Text style={[styles.setHeaderText, { color: colors.textSecondary }]}>Weight</Text>
          <Text style={[styles.setHeaderText, { color: colors.textSecondary }]}>Reps</Text>
          <Text style={[styles.setHeaderText, { color: colors.textSecondary }]}>Done</Text>
        </View>
        
        {exercise.sets.map((set, index) => (
          <View key={set.id} style={styles.setRow}>
            <Text style={[styles.setNumber, { color: colors.text }]}>{index + 1}</Text>
            <TextInput
              style={[styles.setInput, { backgroundColor: colors.surface, color: colors.text }]}
              value={set.weight.toString()}
              onChangeText={(value) => handleUpdateSet(exercise.id, index, 'weight', parseInt(value) || 0)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
            />
            <TextInput
              style={[styles.setInput, { backgroundColor: colors.surface, color: colors.text }]}
              value={set.reps.toString()}
              onChangeText={(value) => handleUpdateSet(exercise.id, index, 'reps', parseInt(value) || 0)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.textSecondary}
            />
            <TouchableOpacity
              style={[styles.completeButton, set.completed && { backgroundColor: colors.primary }]}
              onPress={() => handleToggleSetCompleted(exercise.id, index)}
            >
              <Ionicons 
                name={set.completed ? "checkmark" : "ellipse-outline"} 
                size={16} 
                color={set.completed ? "#FFFFFF" : colors.textSecondary} 
              />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );

  const renderExerciseLibrary = () => (
    <Modal visible={showExerciseLibrary} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.modalHeader, { backgroundColor: colors.surface }]}>
          <TouchableOpacity onPress={() => setShowExerciseLibrary(false)}>
            <Text style={[styles.cancelButton, { color: colors.primary }]}>Cancel</Text>
          </TouchableOpacity>
          <Text style={[styles.modalTitle, { color: colors.text }]}>Exercise Library</Text>
          <View style={{ width: 60 }} />
        </View>
        
        <FlatList
          data={exerciseLibrary}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.exerciseItem, { backgroundColor: colors.card }]}
              onPress={() => handleAddExercise(item)}
            >
              <View style={styles.exerciseItemContent}>
                <Text style={[styles.exerciseItemName, { color: colors.text }]}>{item.name}</Text>
                <Text style={[styles.exerciseItemCategory, { color: colors.textSecondary }]}>
                  {item.category} • {item.difficulty}
                </Text>
                <Text style={[styles.exerciseItemMuscles, { color: colors.textSecondary }]}>
                  {item.muscleGroups.join(', ')}
                </Text>
              </View>
              <Ionicons name="add-circle-outline" size={24} color={colors.primary} />
            </TouchableOpacity>
          )}
          style={styles.exerciseList}
        />
      </View>
    </Modal>
  );

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.headerTitle, { color: colors.text }]}>Log Workout</Text>
        {isWorkoutActive && (
          <View style={styles.headerActions}>
            <TouchableOpacity onPress={handleFinishWorkout} style={styles.finishButton}>
              <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
            </TouchableOpacity>
          </View>
        )}
      </View>

      {renderMotivationCard()}

      {!isWorkoutActive ? (
        <>
          <View style={[styles.startSection, { backgroundColor: colors.card }]}>
            <Text style={[styles.startTitle, { color: colors.text }]}>Ready to crush it?</Text>
            <Text style={[styles.startSubtitle, { color: colors.textSecondary }]}>Start a new workout and track your progress</Text>
            
            <TextInput
              style={[styles.workoutNameInput, { backgroundColor: colors.surface, color: colors.text }]}
              placeholder="Workout Name (e.g., Upper Body, Leg Day)"
              placeholderTextColor={colors.textSecondary}
              value={workoutName}
              onChangeText={setWorkoutName}
            />
            
            <TouchableOpacity style={[styles.startButton, { backgroundColor: colors.primary }]} onPress={handleStartWorkout}>
              <Ionicons size={24} name="play" color="white" />
              <Text style={styles.startButtonText}>Start Workout</Text>
            </TouchableOpacity>
          </View>

          {/* Past Workouts Section */}
          <View style={[styles.pastWorkoutsSection, { backgroundColor: colors.card }]}>
            <View style={styles.pastWorkoutsHeader}>
              <Text style={[styles.pastWorkoutsTitle, { color: colors.text }]}>Recent Workouts</Text>
              <TouchableOpacity onPress={() => setShowPastWorkouts(!showPastWorkouts)}>
                <Ionicons 
                  name={showPastWorkouts ? "chevron-up" : "chevron-down"} 
                  size={20} 
                  color={colors.primary} 
                />
              </TouchableOpacity>
            </View>
            
            {showPastWorkouts && workout.workouts.length > 0 && (
              <View style={styles.pastWorkoutsList}>
                {workout.workouts.slice(0, 5).map((w: any) => (
                  <View key={w.id} style={[styles.pastWorkoutItem, { backgroundColor: colors.surface }]}>
                    <View style={styles.pastWorkoutHeader}>
                      <Text style={[styles.pastWorkoutName, { color: colors.text }]}>{w.name}</Text>
                      <Text style={[styles.pastWorkoutDate, { color: colors.textSecondary }]}>
                        {new Date(w.date).toLocaleDateString()}
                      </Text>
                    </View>
                    <View style={styles.pastWorkoutStats}>
                      <View style={styles.pastWorkoutStat}>
                        <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
                        <Text style={[styles.pastWorkoutStatText, { color: colors.textSecondary }]}>{w.duration} min</Text>
                      </View>
                      <View style={styles.pastWorkoutStat}>
                        <Ionicons name="barbell-outline" size={14} color={colors.textSecondary} />
                        <Text style={[styles.pastWorkoutStatText, { color: colors.textSecondary }]}>{w.sets} sets</Text>
                      </View>
                    </View>
                  </View>
                ))}
              </View>
            )}
            
            {showPastWorkouts && workout.workouts.length === 0 && (
              <View style={styles.emptyPastWorkouts}>
                <Ionicons name="fitness-outline" size={32} color={colors.textSecondary} />
                <Text style={[styles.emptyPastWorkoutsText, { color: colors.textSecondary }]}>
                  No workouts yet. Start your first one!
                </Text>
              </View>
            )}
          </View>
        </>
      ) : (
        <View style={styles.workoutSection}>
          {renderTimer()}
          <View style={[styles.workoutHeader, { backgroundColor: colors.card }]}>
            <Text style={[styles.workoutName, { color: colors.text }]}>{workoutName}</Text>
            <TouchableOpacity 
              style={[styles.addExerciseButton, { backgroundColor: colors.primary }]}
              onPress={() => setShowExerciseLibrary(true)}
            >
              <Ionicons name="add" size={20} color="white" />
              <Text style={styles.addExerciseText}>Add Exercise</Text>
            </TouchableOpacity>
          </View>
          
          {currentExercises.map(renderExerciseCard)}
          
          {currentExercises.length === 0 && (
            <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
              <Ionicons name="fitness-outline" size={48} color={colors.textSecondary} />
              <Text style={[styles.emptyStateText, { color: colors.textSecondary }]}>
                No exercises added yet. Tap "Add Exercise" to get started!
              </Text>
            </View>
          )}
        </View>
      )}

      {renderExerciseLibrary()}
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
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  headerActions: {
    flexDirection: 'row',
  },
  finishButton: {
    padding: 8,
  },
  motivationCard: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  quoteText: {
    fontSize: 16,
    textAlign: 'center',
    marginVertical: 8,
    fontStyle: 'italic',
  },
  quoteAuthor: {
    fontSize: 14,
    fontWeight: '600',
  },
  startSection: {
    margin: 16,
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
  },
  startTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  startSubtitle: {
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  workoutNameInput: {
    width: '100%',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
    fontSize: 16,
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  startButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  workoutSection: {
    padding: 16,
  },
  workoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
  },
  workoutName: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  addExerciseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  addExerciseText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 4,
  },
  exerciseCard: {
    marginBottom: 16,
    padding: 16,
    borderRadius: 12,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  exerciseName: {
    fontSize: 16,
    fontWeight: '600',
  },
  removeExerciseButton: {
    padding: 4,
  },
  setsContainer: {
    marginTop: 8,
  },
  setHeader: {
    flexDirection: 'row',
    marginBottom: 8,
    paddingHorizontal: 8,
  },
  setHeaderText: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
    textAlign: 'center',
  },
  setRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  setNumber: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
  setInput: {
    flex: 1,
    padding: 8,
    marginHorizontal: 4,
    borderRadius: 6,
    textAlign: 'center',
    fontSize: 14,
  },
  completeButton: {
    flex: 1,
    alignItems: 'center',
    padding: 8,
    borderRadius: 6,
  },
  emptyState: {
    padding: 32,
    borderRadius: 12,
    alignItems: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    textAlign: 'center',
    marginTop: 16,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  cancelButton: {
    fontSize: 16,
    fontWeight: '600',
  },
  exerciseList: {
    flex: 1,
  },
  exerciseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 4,
    borderRadius: 8,
  },
  exerciseItemContent: {
    flex: 1,
  },
  exerciseItemName: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  exerciseItemCategory: {
    fontSize: 14,
    marginBottom: 2,
  },
  exerciseItemMuscles: {
    fontSize: 12,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  timerText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  pastWorkoutsSection: {
    margin: 16,
    padding: 16,
    borderRadius: 12,
  },
  pastWorkoutsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  pastWorkoutsTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  pastWorkoutsList: {
    marginTop: 8,
  },
  pastWorkoutItem: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  pastWorkoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  pastWorkoutName: {
    fontSize: 16,
    fontWeight: '600',
  },
  pastWorkoutDate: {
    fontSize: 14,
  },
  pastWorkoutStats: {
    flexDirection: 'row',
  },
  pastWorkoutStat: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
  },
  pastWorkoutStatText: {
    fontSize: 12,
    marginLeft: 4,
  },
  emptyPastWorkouts: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  emptyPastWorkoutsText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 8,
  },
}); 