import { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import Constants from 'expo-constants';

const isExpoGo = Constants.appOwnership === 'expo';

export function useNotifications() {
  const navigation = useNavigation<any>();

  useEffect(() => {
    if (isExpoGo) return;

    let notificationSub: any;
    let responseSub: any;

    const setup = async () => {
      const Notifications = await import('expo-notifications');

      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: true,
          shouldShowBanner: true,
          shouldShowList: true,
        }),
      });

      notificationSub = Notifications.addNotificationReceivedListener(
        (notification: any) => {
          console.log('Notification received:', notification.request.content.title);
        }
      );

      responseSub = Notifications.addNotificationResponseReceivedListener(
        (response: any) => {
          const taskId = response.notification.request.content.data?.taskId as string;
          if (taskId) {
            navigation.navigate('Tasks', {
              screen: 'TaskDetail',
              params: { taskId },
            });
          }
        }
      );
    };

    setup();

    return () => {
      notificationSub?.remove();
      responseSub?.remove();
    };
  }, []);
}