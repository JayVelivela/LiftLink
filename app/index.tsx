import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, Text, ActivityIndicator, TouchableOpacity } from 'react-native';

export default function Index() {
  const router = useRouter();

  const handleNavigateToLogin = () => {
    router.push('login' as any);
  };

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#000', padding: 20 }}>
      <Text style={{ color: '#fff', fontSize: 32, fontWeight: 'bold', marginBottom: 20 }}>WorkPlus</Text>
      <Text style={{ color: '#fff', fontSize: 16, marginBottom: 40, textAlign: 'center' }}>
        Your fitness tracking companion
      </Text>
      
      <TouchableOpacity 
        style={{ backgroundColor: '#007AFF', padding: 15, borderRadius: 10, minWidth: 200 }}
        onPress={handleNavigateToLogin}
      >
        <Text style={{ color: '#fff', textAlign: 'center', fontSize: 16, fontWeight: 'bold' }}>Get Started</Text>
      </TouchableOpacity>
    </View>
  );
} 