import Constants from 'expo-constants';
import { Platform } from 'react-native';

const isExpoGo = Constants.appOwnership === 'expo';

export async function requestNotificationPermission(): Promise<boolean> {
  if (isExpoGo) return false;

  const Notifications = await import('expo-notifications');
  const Device = await import('expo-device');

  if (!Device.isDevice) return false;

  const { status: existing } = await Notifications.getPermissionsAsync();
  let finalStatus = existing;

  if (existing !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return false;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('task-reminders', {
      name: 'Task Reminders',
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#6366f1',
    });
  }

  return true;
}

export async function scheduleTaskReminder(
  taskId: string,
  title: string,
  dueDate: Date,
): Promise<string | null> {
  if (isExpoGo) return null;

  const granted = await requestNotificationPermission();
  if (!granted) return null;

  const Notifications = await import('expo-notifications');

  await cancelTaskReminder(taskId);

  const reminderTime = new Date(dueDate.getTime() - 60 * 60 * 1000);
  if (reminderTime <= new Date()) return null;

  const id = await Notifications.scheduleNotificationAsync({
    identifier: taskId,
    content: {
      title: 'Task Due Soon',
      body: `"${title}" is due in 1 hour`,
      data: { taskId },
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: reminderTime,
      channelId: 'task-reminders',
    },
  });

  return id;
}

export async function cancelTaskReminder(taskId: string): Promise<void> {
  if (isExpoGo) return;
  const Notifications = await import('expo-notifications');
  await Notifications.cancelScheduledNotificationAsync(taskId);
}

export async function cancelAllReminders(): Promise<void> {
  if (isExpoGo) return;
  const Notifications = await import('expo-notifications');
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export async function getScheduledReminders(): Promise<any[]> {
  if (isExpoGo) return [];
  const Notifications = await import('expo-notifications');
  return Notifications.getAllScheduledNotificationsAsync();
}