import {
  USER_COMPLIANCE_ACTIONS,
  UserComplianceState,
  UserComplianceActionTypes,
  initialUserComplianceState,
} from "../actions/userComplianceActions";

const userComplianceReducer = (
  state: UserComplianceState = initialUserComplianceState,
  action: UserComplianceActionTypes
): UserComplianceState => {
  switch (action.type) {
    // Fetch Status
    case USER_COMPLIANCE_ACTIONS.FETCH_STATUS_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case USER_COMPLIANCE_ACTIONS.FETCH_STATUS_SUCCESS:
      return {
        ...state,
        loading: false,
        userAcceptedAllTerms: action.payload.userAcceptedAllTerms,
        pendingTermsCount: action.payload.pendingTermsCount,
        terms: action.payload.terms,
        error: null,
      };

    case USER_COMPLIANCE_ACTIONS.FETCH_STATUS_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // Accept Terms
    case USER_COMPLIANCE_ACTIONS.ACCEPT_TERMS_REQUEST:
      return {
        ...state,
        accepting: true,
        error: null,
        successMessage: null,
      };

    case USER_COMPLIANCE_ACTIONS.ACCEPT_TERMS_SUCCESS:
      // Update terms to mark accepted ones
      const acceptedIds = action.payload.acceptedTerms.map((t) => t.id.toString());
      const updatedTerms = state.terms.map((term) =>
        acceptedIds.includes(term.id)
          ? { ...term, is_accepted: true, needs_reacceptance: false }
          : term
      );
      const pendingCount = updatedTerms.filter((t) => t.needs_reacceptance).length;

      return {
        ...state,
        accepting: false,
        terms: updatedTerms,
        pendingTermsCount: pendingCount,
        userAcceptedAllTerms: pendingCount === 0,
        successMessage: action.payload.message,
        error: null,
      };

    case USER_COMPLIANCE_ACTIONS.ACCEPT_TERMS_FAILURE:
      return {
        ...state,
        accepting: false,
        error: action.payload,
        successMessage: null,
      };

    // Fetch History
    case USER_COMPLIANCE_ACTIONS.FETCH_HISTORY_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
      };

    case USER_COMPLIANCE_ACTIONS.FETCH_HISTORY_SUCCESS:
      return {
        ...state,
        loading: false,
        history: action.payload.history,
        historyPagination: action.payload.pagination,
        error: null,
      };

    case USER_COMPLIANCE_ACTIONS.FETCH_HISTORY_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };

    // Clear Messages
    case USER_COMPLIANCE_ACTIONS.CLEAR_MESSAGES:
      return {
        ...state,
        error: null,
        successMessage: null,
      };

    // Reset State
    case USER_COMPLIANCE_ACTIONS.RESET_STATE:
      return initialUserComplianceState;

    default:
      return state;
  }
};

export default userComplianceReducer;
