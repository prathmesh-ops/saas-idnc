import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../../store';

// Typed hooks
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector = <T>(selector: (state: RootState) => T) => useSelector<RootState, T>(selector);

// Admin-specific hooks
export const useAdminData = () => {
  return useAppSelector(state => state.admin);
};

export const useDashboardStats = () => {
  return useAppSelector(state => ({
    statistics: state.admin.statistics,
    recentActivity: state.admin.recentActivity,
    agentPerformance: state.admin.agentPerformance,
    dncTrendData: state.admin.dncTrendData,
    agentActivityData: state.admin.agentActivityData,
    loading: state.admin.loading,
    error: state.admin.statsError,
  }));
};

export const useAgentsData = () => {
  return useAppSelector(state => ({
    agents: state.admin.agents,
    loading: state.admin.agentsLoading,
    error: state.admin.agentsError,
    pagination: state.admin.pagination,
    createLoading: state.admin.createAgentLoading,
    updateLoading: state.admin.updateAgentLoading,
    deleteLoading: state.admin.deleteAgentLoading,
    toggleStatusLoading: state.admin.toggleStatusLoading,
    bulkImportLoading: state.admin.bulkImportLoading,
    createError: state.admin.createAgentError,
    updateError: state.admin.updateAgentError,
    deleteError: state.admin.deleteAgentError,
    toggleStatusError: state.admin.toggleStatusError,
    bulkImportError: state.admin.bulkImportError,
  }));
};
