import type { StackScreenProps } from '@react-navigation/stack';
import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';

/* ------------------------------------------------------------------ */
/*  Home Stack                                                         */
/* ------------------------------------------------------------------ */
export type HomeStackParamList = {
  Home: undefined;
  BuildingProfile: { buildingId: string };
  ModelSelection: { photoUri: string };
  Results: { buildingId?: string; modelId: string; photoUri: string };
  Verify: { buildingId: string; resultId: string };
  CorrectionFlow: { buildingId: string; fieldId: string };
};

export type HomeStackScreenProps<T extends keyof HomeStackParamList> =
  StackScreenProps<HomeStackParamList, T>;

/* ------------------------------------------------------------------ */
/*  Expert Stack                                                       */
/* ------------------------------------------------------------------ */
export type ExpertStackParamList = {
  ExpertReviewQueue: undefined;
};

export type ExpertStackScreenProps<T extends keyof ExpertStackParamList> =
  StackScreenProps<ExpertStackParamList, T>;

/* ------------------------------------------------------------------ */
/*  Bottom Tabs                                                        */
/* ------------------------------------------------------------------ */
export type BottomTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  MapTab: undefined;
  CameraTab: undefined;           // dummy — triggers modal instead
  ProfileTab: undefined;
  ExpertTab: NavigatorScreenParams<ExpertStackParamList>;
};

export type BottomTabProps<T extends keyof BottomTabParamList> =
  BottomTabScreenProps<BottomTabParamList, T>;

/* ------------------------------------------------------------------ */
/*  Root Stack (wraps tabs + camera modal)                             */
/* ------------------------------------------------------------------ */
export type RootStackParamList = {
  Main: NavigatorScreenParams<BottomTabParamList>;
  CameraModal: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  CompositeScreenProps<
    StackScreenProps<RootStackParamList, T>,
    BottomTabScreenProps<BottomTabParamList>
  >;

/* ------------------------------------------------------------------ */
/*  Global declaration so useNavigation() is typed everywhere          */
/* ------------------------------------------------------------------ */
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
