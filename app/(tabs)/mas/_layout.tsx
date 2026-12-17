import { Stack } from 'expo-router';
import { colors } from '@/constants/colors';

// Keep the menu at the bottom of the stack even when a screen of this tab is
// opened directly (for example from a card on the home screen), so that there
// is always a way back to it.
export const unstable_settings = {
  initialRouteName: 'index',
};

export default function MasLayout() {
  return (
    <Stack
      screenOptions={{
        headerTintColor: colors.primary,
      }}
    />
  );
}
