import { Stack } from 'expo-router';

export default function SimpleLayout() {
  return (
    <Stack>
      <Stack.Screen name="test-simple" options={{ headerShown: false }} />
    </Stack>
  );
}
