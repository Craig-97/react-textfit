import { useCallback, useEffect, useId } from 'react';

import { useTextFitGroupDispatch } from './TextFitGroupContext';

interface UseTextFitGroupResult {
  reportSize: (size: number) => void;
}

export const useTextFitGroup = (groupId?: string): UseTextFitGroupResult => {
  // Dispatch context is stable — subscribing here never causes a re-render.
  const { reportSize: contextReportSize, unregister } = useTextFitGroupDispatch();
  const instanceId = useId();

  useEffect(() => {
    return () => {
      if (groupId) unregister(groupId, instanceId);
    };
  }, [groupId, instanceId, unregister]);

  const reportSize = useCallback(
    (size: number) => {
      if (!groupId) return;
      contextReportSize(groupId, instanceId, size);
    },
    [groupId, instanceId, contextReportSize],
  );

  return { reportSize };
};
