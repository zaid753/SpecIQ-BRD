import {
  ref,
  set,
  get,
  push,
  update,
  remove,
  query,
  orderByChild,
  limitToLast,
  onValue,
  type DatabaseReference,
} from 'firebase/database';
import { database } from '@/lib/firebase';
import type {
  BRD,
  User,
  ActivityItem,
  AdminStats,
  SystemLog,
} from '@/lib/types';

// ─── BRD CRUD ───────────────────────────────────────────────────────────────────

export async function saveBRD(uid: string, brd: BRD): Promise<void> {
  try {
    const brdRef = ref(database, `brds/${uid}/${brd.id}`);
    await set(brdRef, brd);
  } catch (error) {
    console.warn('saveBRD firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localData = localStorage.getItem(`speclq_brds_${uid}`);
    const brdsMap = localData ? (JSON.parse(localData) as Record<string, BRD>) : {};
    brdsMap[brd.id] = brd;
    localStorage.setItem(`speclq_brds_${uid}`, JSON.stringify(brdsMap));
    window.dispatchEvent(new Event('speclq-db-update'));
  }
}

export async function getBRD(uid: string, brdId: string): Promise<BRD | null> {
  try {
    const brdRef = ref(database, `brds/${uid}/${brdId}`);
    const snapshot = await get(brdRef);
    if (snapshot.exists()) {
      const data = snapshot.val() as BRD;
      if (typeof window !== 'undefined') {
        const localData = localStorage.getItem(`speclq_brds_${uid}`);
        const brdsMap = localData ? (JSON.parse(localData) as Record<string, BRD>) : {};
        brdsMap[brdId] = data;
        localStorage.setItem(`speclq_brds_${uid}`, JSON.stringify(brdsMap));
      }
      return data;
    }
  } catch (error) {
    console.warn('getBRD firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localData = localStorage.getItem(`speclq_brds_${uid}`);
    if (localData) {
      const brdsMap = JSON.parse(localData) as Record<string, BRD>;
      return brdsMap[brdId] || null;
    }
  }
  return null;
}

export async function getUserBRDs(uid: string): Promise<BRD[]> {
  try {
    const brdsRef = ref(database, `brds/${uid}`);
    const snapshot = await get(brdsRef);
    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, BRD>;
      if (typeof window !== 'undefined') {
        localStorage.setItem(`speclq_brds_${uid}`, JSON.stringify(data));
      }
      return Object.values(data).sort(
        (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
      );
    }
  } catch (error) {
    console.warn('getUserBRDs firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localData = localStorage.getItem(`speclq_brds_${uid}`);
    if (localData) {
      try {
        const data = JSON.parse(localData) as Record<string, BRD>;
        return Object.values(data).sort(
          (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
        );
      } catch {
        return [];
      }
    }
  }
  return [];
}

export async function updateBRDStatus(
  uid: string,
  brdId: string,
  status: BRD['status']
): Promise<void> {
  const updates: Record<string, unknown> = {
    status,
    updatedAt: new Date().toISOString(),
  };
  try {
    await update(ref(database, `brds/${uid}/${brdId}`), updates);
  } catch (error) {
    console.warn('updateBRDStatus firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localData = localStorage.getItem(`speclq_brds_${uid}`);
    if (localData) {
      const brdsMap = JSON.parse(localData) as Record<string, BRD>;
      if (brdsMap[brdId]) {
        brdsMap[brdId] = {
          ...brdsMap[brdId],
          status,
          updatedAt: updates.updatedAt as string,
        };
        localStorage.setItem(`speclq_brds_${uid}`, JSON.stringify(brdsMap));
        window.dispatchEvent(new Event('speclq-db-update'));
      }
    }
  }
}

export async function deleteBRD(uid: string, brdId: string): Promise<void> {
  try {
    await remove(ref(database, `brds/${uid}/${brdId}`));
  } catch (error) {
    console.warn('deleteBRD firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localData = localStorage.getItem(`speclq_brds_${uid}`);
    if (localData) {
      const brdsMap = JSON.parse(localData) as Record<string, BRD>;
      delete brdsMap[brdId];
      localStorage.setItem(`speclq_brds_${uid}`, JSON.stringify(brdsMap));
      window.dispatchEvent(new Event('speclq-db-update'));
    }
  }
}

export async function saveBRDVersion(
  uid: string,
  brdId: string,
  version: BRD
): Promise<string> {
  const savedAt = new Date().toISOString();
  let key = `ver_${Date.now()}`;
  try {
    const versionsRef = ref(database, `brds/${uid}/${brdId}/versions`);
    const newVersionRef = push(versionsRef);
    key = newVersionRef.key || key;
    await set(newVersionRef, {
      ...version,
      savedAt,
    });
  } catch (error) {
    console.warn('saveBRDVersion firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localKey = `speclq_brd_versions_${uid}_${brdId}`;
    const localData = localStorage.getItem(localKey);
    const versions = localData ? (JSON.parse(localData) as any[]) : [];
    versions.push({
      ...version,
      id: key,
      savedAt,
    });
    localStorage.setItem(localKey, JSON.stringify(versions));
    window.dispatchEvent(new Event('speclq-db-update'));
  }
  return key;
}

// ─── USER PROFILE ───────────────────────────────────────────────────────────────

export async function saveUserProfile(user: User): Promise<void> {
  try {
    await set(ref(database, `users/${user.uid}`), user);
  } catch (error) {
    console.warn('saveUserProfile firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem(`speclq_user_${user.uid}`, JSON.stringify(user));
    window.dispatchEvent(new Event('speclq-db-update'));
  }
}

export async function getUserProfile(uid: string): Promise<User | null> {
  try {
    const snapshot = await get(ref(database, `users/${uid}`));
    if (snapshot.exists()) {
      const data = snapshot.val() as User;
      if (typeof window !== 'undefined') {
        localStorage.setItem(`speclq_user_${uid}`, JSON.stringify(data));
      }
      return data;
    }
  } catch (error) {
    console.warn('getUserProfile firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localUser = localStorage.getItem(`speclq_user_${uid}`);
    if (localUser) {
      return JSON.parse(localUser) as User;
    }
  }
  return null;
}

export async function updateUserProfile(
  uid: string,
  data: Partial<User>
): Promise<void> {
  try {
    await update(ref(database, `users/${uid}`), data);
  } catch (error) {
    console.warn('updateUserProfile firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localUser = localStorage.getItem(`speclq_user_${uid}`);
    if (localUser) {
      const parsed = JSON.parse(localUser) as User;
      const updated = {
        ...parsed,
        ...data,
        preferences: {
          ...parsed.preferences,
          ...data.preferences,
          notifications: data.preferences?.notifications !== undefined ? data.preferences.notifications : parsed.preferences?.notifications,
          darkMode: data.preferences?.darkMode !== undefined ? data.preferences.darkMode : parsed.preferences?.darkMode,
          emailUpdates: data.preferences?.emailUpdates !== undefined ? data.preferences.emailUpdates : parsed.preferences?.emailUpdates,
          integrations: {
            ...parsed.preferences?.integrations,
            ...data.preferences?.integrations,
          },
        },
      };
      localStorage.setItem(`speclq_user_${uid}`, JSON.stringify(updated));
      window.dispatchEvent(new Event('speclq-db-update'));
    }
  }
}

// ─── ACTIVITY LOG ───────────────────────────────────────────────────────────────

export async function logActivity(
  uid: string,
  activity: Omit<ActivityItem, 'id' | 'timestamp'>
): Promise<void> {
  const timestamp = new Date().toISOString();
  let key = `act_${Date.now()}`;
  try {
    const activitiesRef = ref(database, `users/${uid}/activity`);
    const newRef = push(activitiesRef);
    key = newRef.key || key;
    await set(newRef, {
      id: key,
      ...activity,
      timestamp,
    });
  } catch (error) {
    console.warn('logActivity firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localKey = `speclq_activity_${uid}`;
    const localData = localStorage.getItem(localKey);
    const activities = localData ? (JSON.parse(localData) as ActivityItem[]) : [];
    activities.unshift({
      id: key,
      ...activity,
      timestamp,
    });
    localStorage.setItem(localKey, JSON.stringify(activities.slice(0, 50)));
    window.dispatchEvent(new Event('speclq-db-update'));
  }
}

export async function getActivities(
  uid: string,
  limit: number = 20
): Promise<ActivityItem[]> {
  try {
    const activitiesRef = ref(database, `users/${uid}/activity`);
    const q = query(activitiesRef, orderByChild('timestamp'), limitToLast(limit));
    const snapshot = await get(q);
    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, ActivityItem>;
      const list = Object.values(data).sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      if (typeof window !== 'undefined') {
        localStorage.setItem(`speclq_activity_${uid}`, JSON.stringify(list));
      }
      return list;
    }
  } catch (error) {
    console.warn('getActivities firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localKey = `speclq_activity_${uid}`;
    const localData = localStorage.getItem(localKey);
    if (localData) {
      try {
        const activities = JSON.parse(localData) as ActivityItem[];
        return activities.slice(0, limit);
      } catch {
        return [];
      }
    }
  }
  return [];
}

// ─── SHARING ────────────────────────────────────────────────────────────────────

export async function createShareLink(
  uid: string,
  brdId: string,
  brd: BRD
): Promise<string> {
  const shareId = `${brdId}-${Date.now().toString(36)}`;
  try {
    const sharedRef = ref(database, `shared/${shareId}`);
    await set(sharedRef, {
      brd,
      sharedBy: uid,
      sharedAt: new Date().toISOString(),
    });
    await update(ref(database, `brds/${uid}/${brdId}`), { shareId });
  } catch (error) {
    console.warn('createShareLink firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localShared = localStorage.getItem('speclq_shared');
    const sharedMap = localShared ? (JSON.parse(localShared) as Record<string, any>) : {};
    sharedMap[shareId] = {
      brd,
      sharedBy: uid,
      sharedAt: new Date().toISOString(),
    };
    localStorage.setItem('speclq_shared', JSON.stringify(sharedMap));

    const localBRDs = localStorage.getItem(`speclq_brds_${uid}`);
    if (localBRDs) {
      const brdsMap = JSON.parse(localBRDs) as Record<string, BRD>;
      if (brdsMap[brdId]) {
        brdsMap[brdId].shareId = shareId;
        localStorage.setItem(`speclq_brds_${uid}`, JSON.stringify(brdsMap));
      }
    }
    window.dispatchEvent(new Event('speclq-db-update'));
  }
  return shareId;
}

export async function getSharedBRD(
  shareId: string
): Promise<{ brd: BRD; sharedBy: string; sharedAt: string } | null> {
  try {
    const snapshot = await get(ref(database, `shared/${shareId}`));
    if (snapshot.exists()) {
      return snapshot.val() as { brd: BRD; sharedBy: string; sharedAt: string };
    }
  } catch (error) {
    console.warn('getSharedBRD firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localShared = localStorage.getItem('speclq_shared');
    if (localShared) {
      const sharedMap = JSON.parse(localShared) as Record<string, any>;
      return sharedMap[shareId] || null;
    }
  }
  return null;
}

// ─── ADMIN ──────────────────────────────────────────────────────────────────────

export async function getAllUsers(): Promise<User[]> {
  try {
    const snapshot = await get(ref(database, 'users'));
    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, User>;
      const list = Object.values(data);
      if (typeof window !== 'undefined') {
        localStorage.setItem('speclq_all_users', JSON.stringify(list));
      }
      return list;
    }
  } catch (error) {
    console.warn('getAllUsers firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const local = localStorage.getItem('speclq_all_users');
    if (local) return JSON.parse(local) as User[];
  }
  return [];
}

export async function getAdminStats(): Promise<AdminStats | null> {
  try {
    const snapshot = await get(ref(database, 'admin/stats'));
    if (snapshot.exists()) {
      const data = snapshot.val() as AdminStats;
      if (typeof window !== 'undefined') {
        localStorage.setItem('speclq_admin_stats', JSON.stringify(data));
      }
      return data;
    }
  } catch (error) {
    console.warn('getAdminStats firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const local = localStorage.getItem('speclq_admin_stats');
    if (local) return JSON.parse(local) as AdminStats;
  }
  return null;
}

export async function logAdminEvent(
  log: Omit<SystemLog, 'id' | 'timestamp'>
): Promise<void> {
  const timestamp = new Date().toISOString();
  let key = `log_${Date.now()}`;
  try {
    const logsRef = ref(database, 'admin/logs');
    const newRef = push(logsRef);
    key = newRef.key || key;
    await set(newRef, {
      id: key,
      ...log,
      timestamp,
    });
  } catch (error) {
    console.warn('logAdminEvent firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const localData = localStorage.getItem('speclq_admin_logs');
    const logs = localData ? (JSON.parse(localData) as SystemLog[]) : [];
    logs.unshift({
      id: key,
      ...log,
      timestamp,
    });
    localStorage.setItem('speclq_admin_logs', JSON.stringify(logs.slice(0, 100)));
    window.dispatchEvent(new Event('speclq-db-update'));
  }
}

export async function updateAdminConfig(
  config: Record<string, unknown>
): Promise<void> {
  try {
    await set(ref(database, 'admin/config'), config);
  } catch (error) {
    console.warn('updateAdminConfig firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    localStorage.setItem('speclq_admin_config', JSON.stringify(config));
    window.dispatchEvent(new Event('speclq-db-update'));
  }
}

export async function getAdminConfig(): Promise<Record<string, unknown> | null> {
  try {
    const snapshot = await get(ref(database, 'admin/config'));
    if (snapshot.exists()) {
      const data = snapshot.val() as Record<string, unknown>;
      if (typeof window !== 'undefined') {
        localStorage.setItem('speclq_admin_config', JSON.stringify(data));
      }
      return data;
    }
  } catch (error) {
    console.warn('getAdminConfig firebase error, fallback to local:', error);
  }

  if (typeof window !== 'undefined') {
    const local = localStorage.getItem('speclq_admin_config');
    if (local) return JSON.parse(local) as Record<string, unknown>;
  }
  return null;
}

// ─── REALTIME SUBSCRIPTION HELPERS ──────────────────────────────────────────────

export function subscribeToBRDs(
  uid: string,
  callback: (brds: BRD[]) => void
): () => void {
  let active = true;
  let unsubscribeFirebase = () => {};

  try {
    const brdsRef = ref(database, `brds/${uid}`);
    unsubscribeFirebase = onValue(
      brdsRef,
      (snapshot) => {
        if (!active) return;
        if (snapshot.exists()) {
          const data = snapshot.val() as Record<string, BRD>;
          if (typeof window !== 'undefined') {
            localStorage.setItem(`speclq_brds_${uid}`, JSON.stringify(data));
          }
          callback(
            Object.values(data).sort(
              (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            )
          );
        } else {
          callback([]);
        }
      },
      (error) => {
        console.warn('Firebase subscribeToBRDs error, trying local storage fallback:', error);
        loadLocal();
      }
    );
  } catch (error) {
    console.warn('Firebase subscribeToBRDs error, trying local storage fallback:', error);
    setTimeout(loadLocal, 0);
  }

  function loadLocal() {
    if (typeof window !== 'undefined') {
      const localData = localStorage.getItem(`speclq_brds_${uid}`);
      if (localData) {
        try {
          const data = JSON.parse(localData) as Record<string, BRD>;
          callback(
            Object.values(data).sort(
              (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
            )
          );
        } catch {
          callback([]);
        }
      } else {
        callback([]);
      }
    } else {
      callback([]);
    }
  }

  const handleLocalUpdate = () => {
    if (!active) return;
    loadLocal();
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('speclq-db-update', handleLocalUpdate);
    window.addEventListener('storage', handleLocalUpdate);
  }

  return () => {
    active = false;
    unsubscribeFirebase();
    if (typeof window !== 'undefined') {
      window.removeEventListener('speclq-db-update', handleLocalUpdate);
      window.removeEventListener('storage', handleLocalUpdate);
    }
  };
}

export function subscribeToPath<T>(
  path: string,
  callback: (data: T | null) => void
): () => void {
  let active = true;
  let unsubscribeFirebase = () => {};

  try {
    const dbRef: DatabaseReference = ref(database, path);
    unsubscribeFirebase = onValue(
      dbRef,
      (snapshot) => {
        if (!active) return;
        if (snapshot.exists()) {
          const val = snapshot.val() as T;
          if (typeof window !== 'undefined') {
            localStorage.setItem(`speclq_path_${path.replace(/\//g, '_')}`, JSON.stringify(val));
          }
          callback(val);
        } else {
          callback(null);
        }
      },
      (error) => {
        console.warn(`Firebase subscribeToPath error for ${path}, trying local storage fallback:`, error);
        loadLocal();
      }
    );
  } catch (error) {
    console.warn(`Firebase subscribeToPath error for ${path}, trying local storage fallback:`, error);
    setTimeout(loadLocal, 0);
  }

  function loadLocal() {
    if (typeof window !== 'undefined') {
      const localVal = localStorage.getItem(`speclq_path_${path.replace(/\//g, '_')}`);
      if (localVal) {
        try {
          callback(JSON.parse(localVal) as T);
        } catch {
          callback(null);
        }
      } else {
        callback(null);
      }
    } else {
      callback(null);
    }
  }

  const handleLocalUpdate = () => {
    if (!active) return;
    loadLocal();
  };

  if (typeof window !== 'undefined') {
    window.addEventListener('speclq-db-update', handleLocalUpdate);
    window.addEventListener('storage', handleLocalUpdate);
  }

  return () => {
    active = false;
    unsubscribeFirebase();
    if (typeof window !== 'undefined') {
      window.removeEventListener('speclq-db-update', handleLocalUpdate);
      window.removeEventListener('storage', handleLocalUpdate);
    }
  };
}
