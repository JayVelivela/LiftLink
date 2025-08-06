interface Quote {
  text: string;
  author: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  progress: number;
  maxProgress: number;
  unlocked: boolean;
}

const motivationalQuotes: Quote[] = [
  {
    text: "The only bad workout is the one that didn't happen.",
    author: "Unknown"
  },
  {
    text: "Strength does not come from the physical capacity. It comes from an indomitable will.",
    author: "Mahatma Gandhi"
  },
  {
    text: "The pain you feel today will be the strength you feel tomorrow.",
    author: "Arnold Schwarzenegger"
  },
  {
    text: "Success isn't always about greatness. It's about consistency.",
    author: "Dwayne Johnson"
  },
  {
    text: "Your body can stand almost anything. It's your mind you have to convince.",
    author: "Unknown"
  },
  {
    text: "The difference between the impossible and the possible lies in determination.",
    author: "Tommy Lasorda"
  },
  {
    text: "Don't wish for it. Work for it.",
    author: "Unknown"
  },
  {
    text: "The only person you are destined to become is the person you decide to be.",
    author: "Ralph Waldo Emerson"
  },
  {
    text: "Push yourself because no one else is going to do it for you.",
    author: "Unknown"
  },
  {
    text: "Make yourself proud.",
    author: "Unknown"
  }
];

export const getRandomQuote = (): Quote => {
  const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
  return motivationalQuotes[randomIndex];
};

export const checkAchievements = (stats: any): Achievement[] => {
  const achievements: Achievement[] = [
    {
      id: 'first_workout',
      title: 'First Steps',
      description: 'Complete your first workout',
      icon: '🎯',
      progress: Math.min(stats.totalWorkouts || 0, 1),
      maxProgress: 1,
      unlocked: (stats.totalWorkouts || 0) >= 1
    },
    {
      id: 'week_streak',
      title: 'Week Warrior',
      description: 'Complete 7 workouts in a week',
      icon: '🔥',
      progress: Math.min(stats.currentStreak || 0, 7),
      maxProgress: 7,
      unlocked: (stats.currentStreak || 0) >= 7
    },
    {
      id: 'month_streak',
      title: 'Monthly Master',
      description: 'Complete 30 workouts in a month',
      icon: '💪',
      progress: Math.min(stats.totalWorkouts || 0, 30),
      maxProgress: 30,
      unlocked: (stats.totalWorkouts || 0) >= 30
    },
    {
      id: 'volume_king',
      title: 'Volume King',
      description: 'Lift 10,000 lbs in total volume',
      icon: '🏋️',
      progress: Math.min(stats.totalVolume || 0, 10000),
      maxProgress: 10000,
      unlocked: (stats.totalVolume || 0) >= 10000
    },
    {
      id: 'consistency',
      title: 'Consistency is Key',
      description: 'Work out 5 days in a row',
      icon: '⭐',
      progress: Math.min(stats.currentStreak || 0, 5),
      maxProgress: 5,
      unlocked: (stats.currentStreak || 0) >= 5
    }
  ];

  return achievements;
}; 