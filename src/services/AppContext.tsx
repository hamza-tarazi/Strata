import React, {
  createContext,
  useContext,
  useReducer,
  type ReactNode,
  type Dispatch,
} from 'react';

/* ================================================================== */
/*  Types                                                              */
/* ================================================================== */

export interface UserProfile {
  name: string;
  role: 'community' | 'expert';
  badges: string[];
  stats: {
    buildingsScanned: number;
    verificationsSubmitted: number;
    storiesContributed: number;
    accuracyScore: number;
  };
}

export interface Story {
  id: string;
  author: string;
  text: string;
  date: string;
}

export interface BuildingRecord {
  id: string;
  name: string;
  classification: string;
  confidence: number;
  estimatedPeriod: string;
  reviewCount: number;
  stories: Story[];
  verified: boolean;
  photoUri: string | null;
}

export interface Correction {
  id: string;
  buildingId: string;
  suggestedLabel: string;
  reason: string;
  confidence: 'not-sure' | 'fairly-sure' | 'very-sure';
  submittedAt: string;
}

export interface AppState {
  currentUser: UserProfile;
  buildings: BuildingRecord[];
  pendingCorrections: Correction[];
}

/* ================================================================== */
/*  Actions                                                            */
/* ================================================================== */

type Action =
  | { type: 'ADD_BUILDING'; payload: BuildingRecord }
  | { type: 'ADD_STORY'; payload: { buildingId: string; story: Story } }
  | { type: 'SUBMIT_CORRECTION'; payload: Correction }
  | { type: 'CONFIRM_BUILDING'; payload: { buildingId: string } };

/* ================================================================== */
/*  Reducer                                                            */
/* ================================================================== */

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'ADD_BUILDING':
      return {
        ...state,
        buildings: [...state.buildings, action.payload],
        currentUser: {
          ...state.currentUser,
          stats: {
            ...state.currentUser.stats,
            buildingsScanned: state.currentUser.stats.buildingsScanned + 1,
          },
        },
      };

    case 'ADD_STORY':
      return {
        ...state,
        buildings: state.buildings.map((b) =>
          b.id === action.payload.buildingId
            ? { ...b, stories: [...b.stories, action.payload.story] }
            : b,
        ),
        currentUser: {
          ...state.currentUser,
          stats: {
            ...state.currentUser.stats,
            storiesContributed: state.currentUser.stats.storiesContributed + 1,
          },
        },
      };

    case 'SUBMIT_CORRECTION':
      return {
        ...state,
        pendingCorrections: [...state.pendingCorrections, action.payload],
      };

    case 'CONFIRM_BUILDING':
      return {
        ...state,
        buildings: state.buildings.map((b) =>
          b.id === action.payload.buildingId
            ? { ...b, verified: true, reviewCount: b.reviewCount + 1 }
            : b,
        ),
        currentUser: {
          ...state.currentUser,
          stats: {
            ...state.currentUser.stats,
            verificationsSubmitted:
              state.currentUser.stats.verificationsSubmitted + 1,
          },
        },
      };

    default:
      return state;
  }
}

/* ================================================================== */
/*  Initial (mock) state                                               */
/* ================================================================== */

const INITIAL_STATE: AppState = {
  currentUser: {
    name: 'Alex Rivera',
    role: 'community',
    badges: ['First Scan', 'Story Teller', '10 Verifications'],
    stats: {
      buildingsScanned: 12,
      verificationsSubmitted: 8,
      storiesContributed: 5,
      accuracyScore: 82,
    },
  },

  buildings: [
    {
      id: 'bld-1',
      name: '42 King Street',
      classification: 'Art Deco Commercial',
      confidence: 0.78,
      estimatedPeriod: '1920–1940',
      reviewCount: 5,
      stories: [
        {
          id: 's1',
          author: 'Maria L.',
          text: 'My grandmother worked in this building in the 1950s.',
          date: '2025-11-02',
        },
      ],
      verified: true,
      photoUri: 'https://images.unsplash.com/photo-1488972685288-c3fd157d7c7a?w=600&q=80',
    },
    {
      id: 'bld-2',
      name: '18 Queen Avenue',
      classification: 'Victorian Residential',
      confidence: 0.65,
      estimatedPeriod: '1837–1901',
      reviewCount: 3,
      stories: [],
      verified: false,
      photoUri: 'https://images.unsplash.com/photo-1524230572899-a752b3835840?w=600&q=80',
    },
    {
      id: 'bld-3',
      name: '7 Heritage Lane',
      classification: 'Neoclassical Civic',
      confidence: 0.54,
      estimatedPeriod: '1750–1850',
      reviewCount: 7,
      stories: [
        {
          id: 's2',
          author: 'James T.',
          text: 'This was the original town hall before the 1920 renovation.',
          date: '2025-09-15',
        },
        {
          id: 's3',
          author: 'Sofia R.',
          text: 'The columns were restored in 2003 using original limestone.',
          date: '2026-01-10',
        },
      ],
      verified: true,
      photoUri: 'https://images.unsplash.com/photo-1506953823645-caffbc1bf3e0?w=600&q=80',
    },
    {
      id: 'bld-4',
      name: '99 Industrial Road',
      classification: 'Industrial Warehouse',
      confidence: 0.63,
      estimatedPeriod: '1880–1930',
      reviewCount: 2,
      stories: [],
      verified: false,
      photoUri: 'https://images.unsplash.com/photo-1513467535987-fd81bc7d62f8?w=600&q=80',
    },
    {
      id: 'bld-5',
      name: '310 Grand Boulevard',
      classification: 'Beaux-Arts',
      confidence: 0.71,
      estimatedPeriod: '1880–1920',
      reviewCount: 4,
      stories: [
        {
          id: 's4',
          author: 'Elena V.',
          text: 'Featured in a 1912 architectural journal for its ornamental cornice.',
          date: '2025-12-20',
        },
      ],
      verified: false,
      photoUri: 'https://images.unsplash.com/photo-1493397212122-2b85dda8106b?w=600&q=80',
    },
  ],

  pendingCorrections: [],
};

/* ================================================================== */
/*  Context + Provider + Hook                                          */
/* ================================================================== */

interface AppContextValue {
  state: AppState;
  dispatch: Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useAppContext must be used within an <AppProvider>');
  }
  return ctx;
}
