import { RouteProp } from "@react-navigation/native";
import {
  createNativeStackNavigator,
  NativeStackNavigationProp,
} from "@react-navigation/native-stack";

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

export type AppStackParamList = {
  Home: undefined;
};

export const AuthStack = createNativeStackNavigator<AuthStackParamList>();
export const AppStack = createNativeStackNavigator<AppStackParamList>();

export type AuthNavigationProp = NativeStackNavigationProp<AuthStackParamList>;

export type VerifyEmailRouteProp = RouteProp<AuthStackParamList, "VerifyEmail">;
export type CheckInboxRouteProp = RouteProp<AuthStackParamList, "CheckInbox">;
export type ChangePasswordRouteProp = RouteProp<
  AuthStackParamList,
  "ChangePassword"
>;
