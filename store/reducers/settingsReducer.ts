import { SETTINGS_ACTIONS, SettingsActionTypes, Settings } from "../actions/settingsActions";

export interface SettingsState {
  settings: Settings;
  loading: boolean;
}

const initialState: SettingsState = {
  settings: {
    notifications: true,
    language: "en",
    timezone: "UTC",
  },
  loading: false,
};

export function settingsReducer(
  state = initialState,
  action: SettingsActionTypes
): SettingsState {
  switch (action.type) {
    case SETTINGS_ACTIONS.UPDATE_SETTINGS:
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload,
        },
      };

    case SETTINGS_ACTIONS.RESET_SETTINGS:
      return initialState;

    case SETTINGS_ACTIONS.SET_SETTINGS_LOADING:
      return {
        ...state,
        loading: action.payload,
      };

    default:
      return state;
  }
}
