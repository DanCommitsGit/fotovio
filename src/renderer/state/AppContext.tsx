import {
  createContext,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  type ReactNode,
} from 'react';
import type { Settings } from '../../shared/settings';
import { createActions, type Actions } from './actions';
import { initialState, reducer } from './reducer';
import type { AppState } from './types';

const StateContext = createContext<AppState | null>(null);
const ActionsContext = createContext<Actions | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const latestState = useRef(state);
  useLayoutEffect(() => {
    latestState.current = state;
  }, [state]);
  const actions = useMemo(
    () => createActions(() => latestState.current, dispatch),
    [],
  );

  useEffect(() => {
    void actions.loadSettings();
  }, [actions]);

  useEffect(
    () => window.fotovio.menu.onCommand(actions.runMenuCommand),
    [actions],
  );

  return (
    <ActionsContext.Provider value={actions}>
      <StateContext.Provider value={state}>{children}</StateContext.Provider>
    </ActionsContext.Provider>
  );
}

export function useAppState(): AppState {
  const state = useContext(StateContext);
  if (!state) throw new Error('useAppState needs an AppProvider');
  return state;
}

export function useActions(): Actions {
  const actions = useContext(ActionsContext);
  if (!actions) throw new Error('useActions needs an AppProvider');
  return actions;
}

/** Settings, for components that render only after they have loaded. */
export function useSettings(): Settings {
  const { settings } = useAppState();
  if (!settings) throw new Error('Settings have not loaded');
  return settings;
}
