import { AppStack, AppTab } from "@src/utils/navigation";
import { Home, Me, Plans, Us } from "@src/pages/app";
import { CustomBottomTab } from "@src/components/custom";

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
  return (
    <AppStack.Navigator
      initialRouteName="MainApp"
      screenOptions={{
        headerShown: false,
      }}
    >
      <AppStack.Screen name="MainApp" component={MainAppRoute} />
    </AppStack.Navigator>
  );
};

export default AppRoute;
