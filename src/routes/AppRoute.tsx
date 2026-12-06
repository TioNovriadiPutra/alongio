import { AppStack } from "@src/utils/navigation";
import { Home } from "@src/pages/app";

const AppRoute = () => {
  return (
    <AppStack.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
      }}
    >
      <AppStack.Screen name="Home" component={Home} />
    </AppStack.Navigator>
  );
};

export default AppRoute;
