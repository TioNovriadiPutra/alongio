import {
  CompositeNavigationProp,
  NavigatorScreenParams,
  RouteProp,
} from "@react-navigation/native";
import {
  createNativeStackNavigator,
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";
import {
  BottomTabNavigationProp,
  createBottomTabNavigator,
} from "@react-navigation/bottom-tabs";

export type AuthStackParamList = {
  Greeting: undefined;
  Onboarding: undefined;
  Register: undefined;
  VerifyEmail: {
    email: string;
  };
  EmailVerified: undefined;
  ProfileSetup: undefined;
  SpaceSetup: undefined;
  Login: undefined;
  ForgotPassword: undefined;
  CheckInbox: {
    email: string;
  };
  ChangePassword: {
    token: string;
  };
};

export type MainAppStackParamList = {
  Home: undefined;
  Plans: undefined;
  Us: undefined;
  Me: undefined;
};

export type AppStackParamList = {
  MainApp: NavigatorScreenParams<MainAppStackParamList> | undefined;
};

export const AuthStack = createNativeStackNavigator<AuthStackParamList>();
export const AppStack = createNativeStackNavigator<AppStackParamList>();
export const AppTab = createBottomTabNavigator<MainAppStackParamList>();

export type AuthNavigationProp = NativeStackNavigationProp<AuthStackParamList>;
export type AppNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<MainAppStackParamList>,
  NativeStackNavigationProp<AppStackParamList>
>;

export type VerifyEmailRouteProp = RouteProp<AuthStackParamList, "VerifyEmail">;
export type CheckInboxRouteProp = RouteProp<AuthStackParamList, "CheckInbox">;
export type ChangePasswordRouteProp = RouteProp<
  AuthStackParamList,
  "ChangePassword"
>;
