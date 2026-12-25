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
import type { VisibilityOptionValue } from "@src/components/shared/VisibilityPickerSheet";
import type { DiaryMoodValue } from "@src/components/custom/DiaryMoodGlyph";
import type {
  SparkDeckId,
  SparkMagicKind,
  SparkSpaceTab,
  SparkVibe,
} from "@src/interfaces/sparkInterface";
import { UserMode } from "@src/interfaces/stateInterface";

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

export type PlannerTabKey = "overview" | "agenda" | "calendar" | "routines";

export type DiarySpaceTab = "personal" | "shared";

export type DiaryEntryDetailParam = {
  id: string;
  dateLabel: string;
  shortDate: string;
  title: string;
  author: string;
  mood: DiaryMoodValue | null;
  story: string;
  visibility: VisibilityOptionValue;
  isOwnEntry: boolean;
  photoUri?: string | null;
};

export type DiaryFeedbackParam = {
  kind: "created" | "updated" | "deleted";
  visibility: VisibilityOptionValue;
};

export type MainAppStackParamList = {
  Home: undefined;
  Plans:
    | {
        tab?: PlannerTabKey;
      }
    | undefined;
  Us:
    | {
        disconnected?: boolean;
      }
    | undefined;
  Me:
    | {
        switchedMode?: UserMode;
        profileUpdated?: boolean;
      }
    | undefined;
};

export type AppStackParamList = {
  MainApp: NavigatorScreenParams<MainAppStackParamList> | undefined;
  HeartDiary:
    | {
        tab?: DiarySpaceTab;
        feedback?: DiaryFeedbackParam;
      }
    | undefined;
  LittleSparks:
    | {
        tab?: SparkSpaceTab;
      }
    | undefined;
  DailySpark: {
    mode: SparkSpaceTab;
    promptId?: string;
    question?: string;
    vibe?: SparkVibe;
  };
  SparkList:
    | {
        tab?: SparkSpaceTab;
      }
    | undefined;
  SparkDetail: {
    id: string;
    visibility: VisibilityOptionValue;
  };
  CardDecks:
    | {
        mode?: SparkSpaceTab;
      }
    | undefined;
  LiveDrawMode: {
    deckId: SparkDeckId;
    mode?: SparkSpaceTab;
  };
  SparkArchive:
    | {
        mode?: SparkSpaceTab;
      }
    | undefined;
  SparkMagic:
    | {
        mode?: SparkSpaceTab;
        initialKind?: SparkMagicKind;
      }
    | undefined;
  MonthlyWrapped:
    | {
        mode?: SparkSpaceTab;
      }
    | undefined;
  AddDiaryEntry:
    | {
        prefill?: {
          title?: string;
          story?: string;
          visibility?: VisibilityOptionValue;
        };
        sourceSpark?: {
          id: string;
          visibility: VisibilityOptionValue;
        };
      }
    | undefined;
  DiaryEntryDetail: {
    entry: DiaryEntryDetailParam;
  };
  EditDiaryEntry: {
    entry: DiaryEntryDetailParam;
  };
  DiaryEntryPhoto: {
    title: string;
    shortDate: string;
    author: string;
    visibility: VisibilityOptionValue;
    photoUri?: string | null;
  };
  DiaryHistory:
    | {
        tab?: DiarySpaceTab;
      }
    | undefined;
  AddPlan:
    | {
        defaultVisibility?: VisibilityOptionValue;
        defaultTitle?: string;
        defaultNotes?: string;
        sourceSpark?: {
          id: string;
          visibility: VisibilityOptionValue;
        };
      }
    | undefined;
  PlanDetail: {
    id: string;
  };
  EditPlan: {
    id: string;
  };
  AddRoutine: undefined;
  RoutineDetail: {
    id: string;
  };
  EditRoutine: {
    id: string;
  };
  RoutineHistory: {
    id: string;
  };
  PauseRoutine: {
    id: string;
  };
  TogetherGrowth: undefined;
  ExperienceMode: undefined;
  EditProfile: undefined;
  AccountSettings:
    | {
        passwordUpdated?: boolean;
      }
    | undefined;
  AccountPassword: undefined;
  PrivacySettings: undefined;
  NotificationSettings: undefined;
  AboutAlongio: undefined;
  SharedPlans: undefined;
  InvitePartner: undefined;
  PartnerInvitation: undefined;
  EnterPartnerCode: undefined;
  ConfirmPartner:
    | {
        code?: string;
        partnerName?: string;
      }
    | undefined;
  PartnerConnected:
    | {
        partnerName?: string;
      }
    | undefined;
  PartnerConnection: undefined;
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
export type AddPlanRouteProp = RouteProp<AppStackParamList, "AddPlan">;
export type PlanDetailRouteProp = RouteProp<AppStackParamList, "PlanDetail">;
export type EditPlanRouteProp = RouteProp<AppStackParamList, "EditPlan">;
export type RoutineDetailRouteProp = RouteProp<
  AppStackParamList,
  "RoutineDetail"
>;
export type EditRoutineRouteProp = RouteProp<AppStackParamList, "EditRoutine">;
export type RoutineHistoryRouteProp = RouteProp<
  AppStackParamList,
  "RoutineHistory"
>;
export type PauseRoutineRouteProp = RouteProp<
  AppStackParamList,
  "PauseRoutine"
>;
export type MeRouteProp = RouteProp<MainAppStackParamList, "Me">;
export type UsRouteProp = RouteProp<MainAppStackParamList, "Us">;
export type PlansRouteProp = RouteProp<MainAppStackParamList, "Plans">;
export type HeartDiaryRouteProp = RouteProp<AppStackParamList, "HeartDiary">;
export type LittleSparksRouteProp = RouteProp<
  AppStackParamList,
  "LittleSparks"
>;
export type DailySparkRouteProp = RouteProp<AppStackParamList, "DailySpark">;
export type SparkListRouteProp = RouteProp<AppStackParamList, "SparkList">;
export type SparkDetailRouteProp = RouteProp<AppStackParamList, "SparkDetail">;
export type SparkDetailNavigationProp = NativeStackNavigationProp<
  AppStackParamList,
  "SparkDetail"
>;
export type CardDecksRouteProp = RouteProp<AppStackParamList, "CardDecks">;
export type LiveDrawModeRouteProp = RouteProp<
  AppStackParamList,
  "LiveDrawMode"
>;
export type SparkArchiveRouteProp = RouteProp<
  AppStackParamList,
  "SparkArchive"
>;
export type SparkMagicRouteProp = RouteProp<AppStackParamList, "SparkMagic">;
export type MonthlyWrappedRouteProp = RouteProp<
  AppStackParamList,
  "MonthlyWrapped"
>;
export type AddDiaryEntryRouteProp = RouteProp<
  AppStackParamList,
  "AddDiaryEntry"
>;
export type HeartDiaryNavigationProp = NativeStackNavigationProp<
  AppStackParamList,
  "HeartDiary"
>;
export type DiaryEntryDetailRouteProp = RouteProp<
  AppStackParamList,
  "DiaryEntryDetail"
>;
export type EditDiaryEntryRouteProp = RouteProp<
  AppStackParamList,
  "EditDiaryEntry"
>;
export type DiaryEntryPhotoRouteProp = RouteProp<
  AppStackParamList,
  "DiaryEntryPhoto"
>;
export type DiaryHistoryRouteProp = RouteProp<
  AppStackParamList,
  "DiaryHistory"
>;
export type ConfirmPartnerRouteProp = RouteProp<
  AppStackParamList,
  "ConfirmPartner"
>;
export type PartnerConnectedRouteProp = RouteProp<
  AppStackParamList,
  "PartnerConnected"
>;
export type AccountSettingsRouteProp = RouteProp<
  AppStackParamList,
  "AccountSettings"
>;
export type AccountSettingsNavigationProp = NativeStackNavigationProp<
  AppStackParamList,
  "AccountSettings"
>;
