import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ title: 'Berita Hari Ini' }} />
      <Stack.Screen name="detail" options={{ title: 'Detail Berita' }} />
    </Stack>
  );
}