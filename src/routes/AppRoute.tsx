import { useEffect } from "react";
import { AppStack, AppTab } from "@src/utils/navigation";
import {
  AboutAlongio,
  AccountPassword,
  AccountSettings,
  AddPlan,
  AddRoutine,
  EditPlan,
  EditProfile,
  ExperienceMode,
  Home,
  Me,
  NotificationSettings,
  PlanDetail,
  Plans,
  PrivacySettings,
  RoutineDetail,
  TogetherGrowth,
  Us,
} from "@src/pages/app";
import { CustomBottomTab } from "@src/components/custom";
import { subscribeUserProfile } from "@src/services/authService";
import { useAuthStore } from "@src/stores/authStore";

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
      <AppStack.Screen name="AddPlan" component={AddPlan} />
      <AppStack.Screen name="PlanDetail" component={PlanDetail} />
      <AppStack.Screen name="EditPlan" component={EditPlan} />
      <AppStack.Screen name="AddRoutine" component={AddRoutine} />
      <AppStack.Screen name="RoutineDetail" component={RoutineDetail} />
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
    </AppStack.Navigator>
  );
};

export default AppRoute;
