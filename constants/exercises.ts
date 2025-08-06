export interface Exercise {
  id: string;
  name: string;
  category: 'strength' | 'cardio' | 'flexibility' | 'bodyweight';
  muscleGroups: string[];
  equipment: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  instructions: string[];
  tips: string[];
  videoUrl?: string;
  imageUrl?: string;
}

export const exerciseLibrary: Exercise[] = [
  // Chest Exercises
  {
    id: 'bench-press',
    name: 'Bench Press',
    category: 'strength',
    muscleGroups: ['chest', 'triceps', 'shoulders'],
    equipment: ['barbell', 'bench'],
    difficulty: 'intermediate',
    instructions: [
      'Lie on the bench with your feet flat on the ground',
      'Grip the barbell slightly wider than shoulder width',
      'Lower the bar to your chest with control',
      'Press the bar back up to the starting position'
    ],
    tips: [
      'Keep your core tight throughout the movement',
      'Don\'t bounce the bar off your chest',
      'Keep your elbows at a 45-degree angle'
    ],
    videoUrl: 'https://example.com/bench-press.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Bench+Press'
  },
  {
    id: 'push-ups',
    name: 'Push-ups',
    category: 'bodyweight',
    muscleGroups: ['chest', 'triceps', 'shoulders'],
    equipment: [],
    difficulty: 'beginner',
    instructions: [
      'Start in a plank position with hands shoulder-width apart',
      'Lower your body until your chest nearly touches the ground',
      'Push back up to the starting position'
    ],
    tips: [
      'Keep your body in a straight line',
      'Breathe out as you push up',
      'Modify by doing knee push-ups if needed'
    ],
    videoUrl: 'https://example.com/push-ups.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Push-ups'
  },
  
  // Back Exercises
  {
    id: 'deadlift',
    name: 'Deadlift',
    category: 'strength',
    muscleGroups: ['back', 'glutes', 'hamstrings'],
    equipment: ['barbell'],
    difficulty: 'advanced',
    instructions: [
      'Stand with feet hip-width apart, bar over mid-foot',
      'Bend at hips and knees to grasp the bar',
      'Keep your back straight and lift the bar',
      'Stand up straight, then lower with control'
    ],
    tips: [
      'Keep the bar close to your body',
      'Don\'t round your back',
      'Drive through your heels'
    ],
    videoUrl: 'https://example.com/deadlift.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Deadlift'
  },
  {
    id: 'pull-ups',
    name: 'Pull-ups',
    category: 'bodyweight',
    muscleGroups: ['back', 'biceps'],
    equipment: ['pull-up bar'],
    difficulty: 'intermediate',
    instructions: [
      'Hang from the pull-up bar with hands shoulder-width apart',
      'Pull your body up until your chin is over the bar',
      'Lower yourself back down with control'
    ],
    tips: [
      'Engage your core throughout the movement',
      'Don\'t swing your body',
      'Use assistance bands if needed'
    ],
    videoUrl: 'https://example.com/pull-ups.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Pull-ups'
  },
  
  // Leg Exercises
  {
    id: 'squats',
    name: 'Squats',
    category: 'strength',
    muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
    equipment: ['barbell'],
    difficulty: 'intermediate',
    instructions: [
      'Place the barbell on your upper back',
      'Stand with feet shoulder-width apart',
      'Lower your body by bending at knees and hips',
      'Go down until thighs are parallel to ground',
      'Push back up to starting position'
    ],
    tips: [
      'Keep your chest up',
      'Don\'t let your knees cave in',
      'Keep your weight in your heels'
    ],
    videoUrl: 'https://example.com/squats.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Squats'
  },
  {
    id: 'lunges',
    name: 'Lunges',
    category: 'strength',
    muscleGroups: ['quadriceps', 'glutes', 'hamstrings'],
    equipment: ['dumbbells'],
    difficulty: 'beginner',
    instructions: [
      'Stand with feet together, holding dumbbells',
      'Step forward with one leg',
      'Lower your body until both knees are bent',
      'Push back to starting position'
    ],
    tips: [
      'Keep your torso upright',
      'Don\'t let your front knee go past your toes',
      'Alternate legs for balance'
    ],
    videoUrl: 'https://example.com/lunges.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Lunges'
  },
  
  // Shoulder Exercises
  {
    id: 'overhead-press',
    name: 'Overhead Press',
    category: 'strength',
    muscleGroups: ['shoulders', 'triceps'],
    equipment: ['barbell'],
    difficulty: 'intermediate',
    instructions: [
      'Hold the barbell at shoulder level',
      'Press the bar overhead',
      'Lower back to starting position'
    ],
    tips: [
      'Keep your core tight',
      'Don\'t lean back excessively',
      'Breathe out as you press up'
    ],
    videoUrl: 'https://example.com/overhead-press.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Overhead+Press'
  },
  
  // Arm Exercises
  {
    id: 'bicep-curls',
    name: 'Bicep Curls',
    category: 'strength',
    muscleGroups: ['biceps'],
    equipment: ['dumbbells'],
    difficulty: 'beginner',
    instructions: [
      'Stand with dumbbells at your sides',
      'Curl the weights up to your shoulders',
      'Lower back down with control'
    ],
    tips: [
      'Keep your elbows at your sides',
      'Don\'t swing the weights',
      'Focus on the bicep contraction'
    ],
    videoUrl: 'https://example.com/bicep-curls.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Bicep+Curls'
  },
  
  // Core Exercises
  {
    id: 'plank',
    name: 'Plank',
    category: 'bodyweight',
    muscleGroups: ['core', 'shoulders'],
    equipment: [],
    difficulty: 'beginner',
    instructions: [
      'Start in a push-up position',
      'Lower onto your forearms',
      'Hold your body in a straight line',
      'Keep your core tight'
    ],
    tips: [
      'Don\'t let your hips sag',
      'Breathe steadily',
      'Start with 30 seconds and build up'
    ],
    videoUrl: 'https://example.com/plank.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Plank'
  },
  
  // Cardio Exercises
  {
    id: 'running',
    name: 'Running',
    category: 'cardio',
    muscleGroups: ['legs', 'core'],
    equipment: [],
    difficulty: 'beginner',
    instructions: [
      'Start with a light warm-up',
      'Maintain good posture',
      'Land on your mid-foot',
      'Keep a steady pace'
    ],
    tips: [
      'Start slow and build up distance',
      'Stay hydrated',
      'Listen to your body'
    ],
    videoUrl: 'https://example.com/running.mp4',
    imageUrl: 'https://via.placeholder.com/300x200?text=Running'
  }
];

export const getExercisesByCategory = (category: string) => {
  return exerciseLibrary.filter(exercise => exercise.category === category);
};

export const getExercisesByMuscleGroup = (muscleGroup: string) => {
  return exerciseLibrary.filter(exercise => 
    exercise.muscleGroups.includes(muscleGroup)
  );
};

export const getExerciseById = (id: string) => {
  return exerciseLibrary.find(exercise => exercise.id === id);
}; 