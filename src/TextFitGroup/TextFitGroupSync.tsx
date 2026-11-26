import { useLayoutEffect } from 'react';

import { useTextFitGroupState } from './TextFitGroupContext';

interface TextFitGroupSyncProps {
  groupId: string;
  /** Called with the group's smallest size, whenever it changes */
  setGroupMin: (min: number | undefined) => void;
}

/**
 * Passes a group's smallest size to its TextFit. A component of its own so that only grouped
 * TextFits, which render it, subscribe to the group sizes: the others never re-render when a group
 * changes.
 */
export const TextFitGroupSync = ({ groupId, setGroupMin }: TextFitGroupSyncProps) => {
  const min = useTextFitGroupState()[groupId];

  useLayoutEffect(() => {
    setGroupMin(min);
  }, [min, setGroupMin]);

  return null;
};
