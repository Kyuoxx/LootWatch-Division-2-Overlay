import { useEffect, useState } from 'react';
import {
  checkIsAppAdmin,
  fetchContentOverrides,
  loadCachedContentOverrides,
  subscribeContentOverrides,
  type AppAdminStatus,
  type ContentOverrideEntityType,
  type ContentOverrideRow,
} from '../services/supabase';

export function overrideKey(
  entityType: ContentOverrideEntityType,
  entityId: string
): string {
  return `${entityType}:${entityId}`;
}

export function indexContentOverrides(
  rows: ContentOverrideRow[]
): Map<string, ContentOverrideRow> {
  const map = new Map<string, ContentOverrideRow>();
  for (const row of rows) {
    if (row.entity_type && row.entity_id) {
      map.set(overrideKey(row.entity_type, row.entity_id), row);
    }
  }
  return map;
}

/** Checks Supabase `app_admins` for the currently signed-in Discord user. */
export function useAppAdminStatus(): AppAdminStatus {
  const [status, setStatus] = useState<AppAdminStatus>({
    isAdmin: false,
    role: null,
    discordId: null,
  });

  useEffect(() => {
    let active = true;
    void checkIsAppAdmin().then((res) => {
      if (active) setStatus(res);
    });
    return () => {
      active = false;
    };
  }, []);

  return status;
}

/** Live-synced unified `content_overrides` map with Realtime updates. */
export function useContentOverrides(): Map<string, ContentOverrideRow> {
  const [map, setMap] = useState<Map<string, ContentOverrideRow>>(() =>
    indexContentOverrides(loadCachedContentOverrides())
  );

  useEffect(() => {
    let active = true;
    void fetchContentOverrides().then((rows) => {
      if (active) setMap(indexContentOverrides(rows));
    });

    const unsub = subscribeContentOverrides((evt) => {
      if (!active) return;
      setMap((prev) => {
        const next = new Map(prev);
        if (evt.type === 'DELETE' && evt.entityType && evt.entityId) {
          next.delete(overrideKey(evt.entityType, evt.entityId));
        } else if (evt.row) {
          next.set(overrideKey(evt.row.entity_type, evt.row.entity_id), evt.row);
        }
        return next;
      });
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  return map;
}
