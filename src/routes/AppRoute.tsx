import { useEffect } from "react";
import { useNavigation } from "@react-navigation/native";
import * as Notifications from "expo-notifications";
import {
  AppNavigationProp,
  AppStack,
  AppTab,
} from "@src/utils/navigation";
import {
  AboutAlongio,
  AccountPassword,
  AccountSettings,
  AddDiaryEntry,
  AddPlan,
  AddRoutine,
  CardDecks,
  ConfirmPartner,
  DailySpark,
  DiaryEntryDetail,
  DiaryEntryPhoto,
  DiaryHistory,
  EditDiaryEntry,
  EditPlan,
  EditProfile,
  EditRoutine,
  EnterPartnerCode,
  ExperienceMode,
  HeartDiary,
  Home,
  InvitePartner,
  LittleSparks,
  LiveDrawMode,
  Me,
  MonthlyWrapped,
  NotificationSettings,
  PartnerConnected,
  PartnerConnection,
  PartnerInvitation,
  PauseRoutine,
  PlanDetail,
  Plans,
  PrivacySettings,
  RoutineDetail,
  RoutineHistory,
  SharedPlans,
  SparkArchive,
  SparkDetail,
  SparkList,
  SparkMagic,
  TogetherGrowth,
  Us,
} from "@src/pages/app";
import { CustomBottomTab } from "@src/components/custom";
import {
  useActiveCoupleInvite,
  useCoupleSpace,
} from "@src/controllers/coupleController";
import { toDateKey } from "@src/interfaces/plannerInterface";
import { subscribeUserProfile } from "@src/services/authService";
import { toggleTaskComplete } from "@src/services/plannerService";
import { checkInRoutine } from "@src/services/routineService";
import { useAuthStore } from "@src/stores/authStore";
import {
  cancelTaskReminder,
  configureLocalNotifications,
  MARK_COMPLETE_ACTION_ID,
  ROUTINE_CHECK_IN_ACTION_ID,
} from "@src/utils/notificationHelper";
import { queryClient } from "@src/utils/queryClient";

const MainAppRoute = () => {
  return (
    <AppTab.Navigator
      initialRouteName="Home"
      tabBar={(props) => <CustomBottomTab {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <AppTab.Screen name="Home" component={Home} />
      <AppTab.Screen name="Plans" component={Plans} />
      <AppTab.Screen name="Us" component={Us} />
      <AppTab.Screen name="Me" component={Me} />
    </AppTab.Navigator>
  );
};

const AppRoute = () => {
  const user = useAuthStore((state) => state.user);
  const setProfile = useAuthStore((state) => state.setProfile);

  const nav = useNavigation<AppNavigationProp>();
  useCoupleSpace({ live: true });
  useActiveCoupleInvite({ live: true });

  useEffect(() => {
    configureLocalNotifications();

    const sub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const data = response.notification.request.content.data as {
          type?: string;
          taskId?: string;
          routineId?: string;
        };

        if (data?.type === "task" && typeof data.taskId === "string") {
          if (response.actionIdentifier === MARK_COMPLETE_ACTION_ID) {
            const taskId = data.taskId;
            const { user: currentUser, profile: currentProfile } =
              useAuthStore.getState();
            const uid = currentUser?.uid ?? null;
            const coupleId = currentProfile?.coupleId ?? null;
            void toggleTaskComplete({ id: taskId, isCompleted: true }, coupleId)
              .then(() => {
                void cancelTaskReminder(taskId);
                void Notifications.dismissNotificationAsync(
                  response.notification.request.identifier,
                );
                if (uid) {
                  void queryClient.invalidateQueries({
                    queryKey: ["plannerTasks", uid],
                  });
                }
              })
              .catch(() => null);
            return;
          }

          nav.navigate("PlanDetail", { id: data.taskId });
          return;
        }

        if (data?.type === "routine" && typeof data.routineId === "string") {
          if (response.actionIdentifier === ROUTINE_CHECK_IN_ACTION_ID) {
            const routineId = data.routineId;
            const todayKey = toDateKey(new Date());
            const { user: currentUser, profile: currentProfile } =
              useAuthStore.getState();
            const uid = currentUser?.uid ?? null;
            const coupleId = currentProfile?.coupleId ?? null;
            void checkInRoutine(
              {
                routineId,
                dateKey: todayKey,
                completed: true,
              },
              coupleId,
            )
              .then(() => {
                void Notifications.dismissNotificationAsync(
                  response.notification.request.identifier,
                );
                if (uid) {
                  void queryClient.invalidateQueries({
                    queryKey: ["plannerRoutines", uid],
                  });
                  void queryClient.invalidateQueries({
                    queryKey: ["routineOccurrences", uid],
                  });
                }
              })
              .catch(() => null);
            return;
          }

          nav.navigate("RoutineDetail", { id: data.routineId });
        }
      },
    );

    return () => sub.remove();
  }, [nav]);

  useEffect(() => {
    if (!user?.uid) {
      setProfile(null);
      return;
    }

    return subscribeUserProfile(user.uid, setProfile);
  }, [user?.uid, setProfile]);

  return (
    <AppStack.Navigator
      initialRouteName="MainApp"
      screenOptions={{
        headerShown: false,
      }}
    >
      <AppStack.Screen name="MainApp" component={MainAppRoute} />
      <AppStack.Screen name="HeartDiary" component={HeartDiary} />
      <AppStack.Screen name="LittleSparks" component={LittleSparks} />
      <AppStack.Screen name="DailySpark" component={DailySpark} />
      <AppStack.Screen name="SparkList" component={SparkList} />
      <AppStack.Screen name="SparkDetail" component={SparkDetail} />
      <AppStack.Screen name="CardDecks" component={CardDecks} />
      <AppStack.Screen name="LiveDrawMode" component={LiveDrawMode} />
      <AppStack.Screen name="SparkArchive" component={SparkArchive} />
      <AppStack.Screen name="SparkMagic" component={SparkMagic} />
      <AppStack.Screen name="MonthlyWrapped" component={MonthlyWrapped} />
      <AppStack.Screen name="AddDiaryEntry" component={AddDiaryEntry} />
      <AppStack.Screen name="DiaryEntryDetail" component={DiaryEntryDetail} />
      <AppStack.Screen name="EditDiaryEntry" component={EditDiaryEntry} />
      <AppStack.Screen name="DiaryEntryPhoto" component={DiaryEntryPhoto} />
      <AppStack.Screen name="DiaryHistory" component={DiaryHistory} />
      <AppStack.Screen name="AddPlan" component={AddPlan} />
      <AppStack.Screen name="PlanDetail" component={PlanDetail} />
      <AppStack.Screen name="EditPlan" component={EditPlan} />
      <AppStack.Screen name="AddRoutine" component={AddRoutine} />
      <AppStack.Screen name="RoutineDetail" component={RoutineDetail} />
      <AppStack.Screen name="EditRoutine" component={EditRoutine} />
      <AppStack.Screen name="RoutineHistory" component={RoutineHistory} />
      <AppStack.Screen name="PauseRoutine" component={PauseRoutine} />
      <AppStack.Screen name="TogetherGrowth" component={TogetherGrowth} />
      <AppStack.Screen name="ExperienceMode" component={ExperienceMode} />
      <AppStack.Screen name="EditProfile" component={EditProfile} />
      <AppStack.Screen name="AccountSettings" component={AccountSettings} />
      <AppStack.Screen name="AccountPassword" component={AccountPassword} />
      <AppStack.Screen name="PrivacySettings" component={PrivacySettings} />
      <AppStack.Screen
        name="NotificationSettings"
        component={NotificationSettings}
      />
      <AppStack.Screen name="AboutAlongio" component={AboutAlongio} />
      <AppStack.Screen name="SharedPlans" component={SharedPlans} />
      <AppStack.Screen name="InvitePartner" component={InvitePartner} />
      <AppStack.Screen name="PartnerInvitation" component={PartnerInvitation} />
      <AppStack.Screen name="EnterPartnerCode" component={EnterPartnerCode} />
      <AppStack.Screen name="ConfirmPartner" component={ConfirmPartner} />
      <AppStack.Screen name="PartnerConnected" component={PartnerConnected} />
      <AppStack.Screen name="PartnerConnection" component={PartnerConnection} />
    </AppStack.Navigator>
  );
};

export default AppRoute;
