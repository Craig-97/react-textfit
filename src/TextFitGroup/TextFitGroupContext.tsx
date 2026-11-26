import { createContext, ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';

/**
 * Stable dispatch functions — wrapped in useCallback with no deps so their
 * references never change. Subscribing components never re-render from this context.
 */
interface TextFitGroupDispatchContextValue {
  reportSize: (groupId: string, instanceId: string, size: number) => void;
  unregister: (groupId: string, instanceId: string) => void;
}

const noop = () => undefined;

const TextFitGroupDispatchContext = createContext<TextFitGroupDispatchContextValue>({
  reportSize: noop,
  unregister: noop,
});

/**
 * Group minimums — updates whenever any member reports a new measured size.
 * Subscribing components re-render only when groupMins changes.
 */
const TextFitGroupStateContext = createContext<Record<string, number>>({});

export interface TextFitGroupProviderProps {
  children: ReactNode;
}

/**
 * Provides a shared font-size group registry for `TextFit` instances.
 * Wrap a set of `TextFit` components in this provider and give them the same
 * `groupId` prop — they will all render at the smallest size that fits any
 * member of the group, keeping text visually consistent across the set.
 */
export const TextFitGroupProvider = ({ children }: TextFitGroupProviderProps) => {
  // Mutable registry: groupId → instanceId → individually measured size
  const registry = useRef<Map<string, Map<string, number>>>(new Map());
  const [groupMins, setGroupMins] = useState<Record<string, number>>({});

  const reportSize = useCallback((groupId: string, instanceId: string, size: number) => {
    const group = registry.current.get(groupId) ?? new Map<string, number>();
    group.set(instanceId, size);
    registry.current.set(groupId, group);

    const min = Math.min(...group.values());
    setGroupMins((prev) => {
      if (prev[groupId] === min) return prev;
      return { ...prev, [groupId]: min };
    });
  }, []);

  const unregister = useCallback((groupId: string, instanceId: string) => {
    const group = registry.current.get(groupId);
    if (!group) return;

    group.delete(instanceId);

    if (group.size === 0) {
      registry.current.delete(groupId);
      setGroupMins((prev) => {
        const next = { ...prev };
        delete next[groupId];
        return next;
      });
      return;
    }

    const min = Math.min(...group.values());
    setGroupMins((prev) => {
      if (prev[groupId] === min) return prev;
      return { ...prev, [groupId]: min };
    });
  }, []);

  // Dispatch value is memoized with stable deps — effectively a singleton for
  // the lifetime of the provider. Consumers never re-render from this context.
  const dispatchValue = useMemo(() => ({ reportSize, unregister }), [reportSize, unregister]);

  return (
    <TextFitGroupDispatchContext.Provider value={dispatchValue}>
      <TextFitGroupStateContext.Provider value={groupMins}>{children}</TextFitGroupStateContext.Provider>
    </TextFitGroupDispatchContext.Provider>
  );
};

TextFitGroupProvider.displayName = 'TextFitGroupProvider';

export const useTextFitGroupDispatch = () => useContext(TextFitGroupDispatchContext);
export const useTextFitGroupState = () => useContext(TextFitGroupStateContext);
