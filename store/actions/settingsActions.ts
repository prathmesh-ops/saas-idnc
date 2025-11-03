export const SETTINGS_ACTIONS = {
  UPDATE_SETTINGS: "UPDATE_SETTINGS",
  RESET_SETTINGS: "RESET_SETTINGS",
  SET_SETTINGS_LOADING: "SET_SETTINGS_LOADING",
} as const;

export interface Settings {
  notifications: boolean;
  language: string;
  timezone: string;
  [key: string]: any;
}

export interface UpdateSettingsAction {
  type: typeof SETTINGS_ACTIONS.UPDATE_SETTINGS;
  payload: Partial<Settings>;
}

export interface ResetSettingsAction {
  type: typeof SETTINGS_ACTIONS.RESET_SETTINGS;
}

export interface SetSettingsLoadingAction {
  type: typeof SETTINGS_ACTIONS.SET_SETTINGS_LOADING;
  payload: boolean;
}

export type SettingsActionTypes =
  | UpdateSettingsAction
  | ResetSettingsAction
  | SetSettingsLoadingAction;

// Action Creators
export function updateSettings(settings: Partial<Settings>): UpdateSettingsAction {
  return {
    type: SETTINGS_ACTIONS.UPDATE_SETTINGS,
    payload: settings,
  };
}

export function resetSettings(): ResetSettingsAction {
  return {
    type: SETTINGS_ACTIONS.RESET_SETTINGS,
  };
}

export function setSettingsLoading(loading: boolean): SetSettingsLoadingAction {
  return {
    type: SETTINGS_ACTIONS.SET_SETTINGS_LOADING,
    payload: loading,
  };
}
