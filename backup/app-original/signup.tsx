import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity, Alert, ScrollView, Animated, Dimensions } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useRouter } from 'expo-router';
import { signUp } from '../store/authSlice';
import { getRandomQuote } from '../constants/motivation';
import type { AppDispatch } from '../store/store';

const { width } = Dimensions.get('window');

interface SignupData {
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  theme: 'light' | 'dark';
  fitnessGoals: string[];
  experience: 'beginner' | 'intermediate' | 'advanced';
  notifications: boolean;
}

export default function SignupScreen() {
  const dispatch: AppDispatch = useDispatch();
  const router = useRouter();
  const auth = useSelector((state: any) => state.auth);
  
  const [currentStep, setCurrentStep] = useState(0);
  const [signupData, setSignupData] = useState<SignupData>({
    email: '',
    password: '',
    confirmPassword: '',
    name: '',
    theme: 'light',
    fitnessGoals: [],
    experience: 'beginner',
    notifications: true,
  });
  
  const [slideAnim] = useState(new Animated.Value(0));
  const [dailyQuote] = useState(getRandomQuote());

  const steps = [
    { title: 'Account Details', subtitle: 'Create your WorkPlus account' },
    { title: 'Personalize', subtitle: 'Choose your preferences' },
    { title: 'Fitness Goals', subtitle: 'What are you working towards?' },
    { title: 'Experience Level', subtitle: 'Help us personalize your experience' },
  ];

  useEffect(() => {
    if (auth.isAuthenticated) {
      router.replace('(tabs)/feed' as any);
    }
  }, [auth.isAuthenticated, router]);

  useEffect(() => {
    Animated.timing(slideAnim, {
      toValue: currentStep,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [currentStep, slideAnim]);

  const updateSignupData = (field: keyof SignupData, value: any) => {
    setSignupData(prev => ({ ...prev, [field]: value }));
  };

  const nextStep = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSignup = async () => {
    if (!signupData.email || !signupData.password || !signupData.name) {
      Alert.alert('Missing Information', 'Please fill in all required fields.');
      return;
    }

    if (signupData.password !== signupData.confirmPassword) {
      Alert.alert('Password Mismatch', 'Passwords do not match.');
      return;
    }

    try {
      const userData = {
        name: signupData.name,
        theme: signupData.theme,
        fitnessGoals: signupData.fitnessGoals,
        experience: signupData.experience,
        notifications: signupData.notifications,
      };

      await dispatch(signUp({ 
        email: signupData.email, 
        password: signupData.password,
        userData 
      })).unwrap();
      
      router.replace('(tabs)/feed' as any);
    } catch (error: any) {
      Alert.alert('Signup Failed', error.message || 'Please try again.');
    }
  };

  const toggleGoal = (goal: string) => {
    const goals = signupData.fitnessGoals.includes(goal)
      ? signupData.fitnessGoals.filter(g => g !== goal)
      : [...signupData.fitnessGoals, goal];
    updateSignupData('fitnessGoals', goals);
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <TextInput
        style={styles.input}
        placeholder="Full Name"
        placeholderTextColor="#8E8E93"
        value={signupData.name}
        onChangeText={(text) => updateSignupData('name', text)}
        autoCapitalize="words"
      />
      <TextInput
        style={styles.input}
        placeholder="Email"
        placeholderTextColor="#8E8E93"
        value={signupData.email}
        onChangeText={(text) => updateSignupData('email', text)}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#8E8E93"
        value={signupData.password}
        onChangeText={(text) => updateSignupData('password', text)}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />
      <TextInput
        style={styles.input}
        placeholder="Confirm Password"
        placeholderTextColor="#8E8E93"
        value={signupData.confirmPassword}
        onChangeText={(text) => updateSignupData('confirmPassword', text)}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
      />
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Choose Your Theme</Text>
      <View style={styles.themeContainer}>
        <TouchableOpacity
          style={[
            styles.themeOption,
            signupData.theme === 'light' && styles.selectedTheme
          ]}
          onPress={() => updateSignupData('theme', 'light')}
        >
          <View style={styles.themePreview}>
            <View style={styles.lightTheme} />
          </View>
          <Text style={styles.themeText}>Light Mode</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[
            styles.themeOption,
            signupData.theme === 'dark' && styles.selectedTheme
          ]}
          onPress={() => updateSignupData('theme', 'dark')}
        >
          <View style={styles.themePreview}>
            <View style={styles.darkTheme} />
          </View>
          <Text style={styles.themeText}>Dark Mode</Text>
        </TouchableOpacity>
      </View>
      
      <TouchableOpacity
        style={styles.toggleContainer}
        onPress={() => updateSignupData('notifications', !signupData.notifications)}
      >
        <Text style={styles.toggleText}>Enable Push Notifications</Text>
        <View style={[styles.toggle, signupData.notifications && styles.toggleActive]}>
          <View style={[styles.toggleThumb, signupData.notifications && styles.toggleThumbActive]} />
        </View>
      </TouchableOpacity>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Select Your Fitness Goals</Text>
      <Text style={styles.stepSubtitle}>Choose all that apply</Text>
      
      {['Build Strength', 'Lose Weight', 'Gain Muscle', 'Improve Endurance', 'Stay Active', 'Train for Sport'].map((goal) => (
        <TouchableOpacity
          key={goal}
          style={[
            styles.goalOption,
            signupData.fitnessGoals.includes(goal) && styles.selectedGoal
          ]}
          onPress={() => toggleGoal(goal)}
        >
          <Text style={[
            styles.goalText,
            signupData.fitnessGoals.includes(goal) && styles.selectedGoalText
          ]}>
            {goal}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderStep4 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>What's Your Experience Level?</Text>
      <Text style={styles.stepSubtitle}>This helps us personalize your experience</Text>
      
      {[
        { value: 'beginner', title: 'Beginner', subtitle: 'New to fitness or getting back into it' },
        { value: 'intermediate', title: 'Intermediate', subtitle: 'Regular workouts, some experience' },
        { value: 'advanced', title: 'Advanced', subtitle: 'Experienced with structured training' }
      ].map((level) => (
        <TouchableOpacity
          key={level.value}
          style={[
            styles.experienceOption,
            signupData.experience === level.value && styles.selectedExperience
          ]}
          onPress={() => updateSignupData('experience', level.value)}
        >
          <Text style={[
            styles.experienceTitle,
            signupData.experience === level.value && styles.selectedExperienceText
          ]}>
            {level.title}
          </Text>
          <Text style={[
            styles.experienceSubtitle,
            signupData.experience === level.value && styles.selectedExperienceSubtitle
          ]}>
            {level.subtitle}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 0: return renderStep1();
      case 1: return renderStep2();
      case 2: return renderStep3();
      case 3: return renderStep4();
      default: return renderStep1();
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.progressContainer}>
          {steps.map((_, index) => (
            <View
              key={index}
              style={[
                styles.progressDot,
                index <= currentStep && styles.progressDotActive
              ]}
            />
          ))}
        </View>
      </View>

      {/* Content */}
      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.titleContainer}>
          <Text style={styles.title}>{steps[currentStep].title}</Text>
          <Text style={styles.subtitle}>{steps[currentStep].subtitle}</Text>
        </View>

        <Animated.View
          style={[
            styles.stepContent,
            {
              transform: [{
                translateX: slideAnim.interpolate({
                  inputRange: [0, steps.length - 1],
                  outputRange: [0, -width],
                })
              }]
            }
          ]}
        >
          {renderCurrentStep()}
        </Animated.View>

        {/* Motivational Quote */}
        <View style={styles.quoteContainer}>
          <Text style={styles.quoteText}>"{dailyQuote.text}"</Text>
          <Text style={styles.quoteAuthor}>— {dailyQuote.author}</Text>
        </View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {currentStep > 0 && (
          <TouchableOpacity style={styles.secondaryButton} onPress={prevStep}>
            <Text style={styles.secondaryButtonText}>Previous</Text>
          </TouchableOpacity>
        )}
        
        {currentStep < steps.length - 1 ? (
          <TouchableOpacity style={styles.primaryButton} onPress={nextStep}>
            <Text style={styles.primaryButtonText}>Next</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            style={[styles.primaryButton, auth.loading && styles.disabledButton]} 
            onPress={handleSignup}
            disabled={auth.loading}
          >
            <Text style={styles.primaryButtonText}>
              {auth.loading ? 'Creating Account...' : 'Create Account'}
            </Text>
          </TouchableOpacity>
        )}
      </View>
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
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 20,
  },
  backButton: {
    color: '#007AFF',
    fontSize: 16,
  },
  progressContainer: {
    flexDirection: 'row',
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#8E8E93',
    marginHorizontal: 4,
  },
  progressDotActive: {
    backgroundColor: '#007AFF',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  titleContainer: {
    marginBottom: 32,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#8E8E93',
  },
  stepContent: {
    flex: 1,
  },
  stepContainer: {
    marginBottom: 32,
  },
  stepTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: 'white',
    marginBottom: 8,
  },
  stepSubtitle: {
    fontSize: 14,
    color: '#8E8E93',
    marginBottom: 24,
  },
  input: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: 'white',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  themeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  themeOption: {
    flex: 1,
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.1)',
    marginHorizontal: 8,
  },
  selectedTheme: {
    borderColor: '#007AFF',
    backgroundColor: 'rgba(0,122,255,0.1)',
  },
  themePreview: {
    width: 60,
    height: 40,
    borderRadius: 8,
    marginBottom: 8,
    overflow: 'hidden',
  },
  lightTheme: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  darkTheme: {
    flex: 1,
    backgroundColor: '#1C1C1E',
  },
  themeText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '500',
  },
  toggleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
  },
  toggleText: {
    color: 'white',
    fontSize: 16,
  },
  toggle: {
    width: 50,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 2,
  },
  toggleActive: {
    backgroundColor: '#007AFF',
  },
  toggleThumb: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'white',
  },
  toggleThumbActive: {
    transform: [{ translateX: 20 }],
  },
  goalOption: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 12,
  },
  selectedGoal: {
    borderColor: '#007AFF',
    backgroundColor: 'rgba(0,122,255,0.1)',
  },
  goalText: {
    color: 'white',
    fontSize: 16,
  },
  selectedGoalText: {
    color: '#007AFF',
    fontWeight: '600',
  },
  experienceOption: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
    marginBottom: 16,
  },
  selectedExperience: {
    borderColor: '#007AFF',
    backgroundColor: 'rgba(0,122,255,0.1)',
  },
  experienceTitle: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  experienceSubtitle: {
    color: '#8E8E93',
    fontSize: 14,
  },
  selectedExperienceText: {
    color: '#007AFF',
  },
  selectedExperienceSubtitle: {
    color: 'rgba(0,122,255,0.7)',
  },
  quoteContainer: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    padding: 20,
    borderRadius: 16,
    marginVertical: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  quoteText: {
    fontSize: 16,
    fontStyle: 'italic',
    color: 'white',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 8,
  },
  quoteAuthor: {
    fontSize: 14,
    color: '#8E8E93',
    textAlign: 'right',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.1)',
  },
  secondaryButton: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#007AFF',
    marginRight: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#007AFF',
    fontSize: 16,
    fontWeight: '600',
  },
  primaryButton: {
    flex: 2,
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  disabledButton: {
    backgroundColor: '#8E8E93',
  },
  primaryButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
}); 