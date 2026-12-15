import AsyncStorage from '@react-native-async-storage/async-storage';

const SENT_KEY = '@acompanarte_feedback_sent';

/** Whether this device already sent feedback. Never throws. */
export async function hasSentFeedback(): Promise<boolean> {
  try {
    return (await AsyncStorage.getItem(SENT_KEY)) !== null;
  } catch {
    return false;
  }
}

/** Remembers that this device sent feedback. Never throws. */
export async function markFeedbackSent(): Promise<void> {
  try {
    await AsyncStorage.setItem(SENT_KEY, 'true');
  } catch {}
}
