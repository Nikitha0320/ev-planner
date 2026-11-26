import { useCallback, useEffect, useState } from 'react'
import { PlannerContext } from './usePlanner'
import { useAuth } from './useAuth'
import {
  getShortlist,
  removeFromShortlist,
  saveToShortlist,
} from '../services/shortlistService'
import { getPreferences, updatePreferences } from '../services/preferencesService'

const ACTIVITY_STORAGE_KEY = 'ev_planner_recent_activity'
const SELECTED_STORAGE_KEY = 'ev_planner_selected_location'
const COMPARE_STORAGE_KEY = 'ev_planner_compare_queue'

function readStorage(key, fallback) {
  try {
    const raw = sessionStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

export function PlannerProvider({ children }) {
  const { isAuthenticated } = useAuth()

  const [selectedLocation, setSelectedLocationState] = useState(() =>
    readStorage(SELECTED_STORAGE_KEY, null)
  )
  const [recentActivity, setRecentActivity] = useState(() =>
    readStorage(ACTIVITY_STORAGE_KEY, [])
  )
  const [compareQueue, setCompareQueue] = useState(() =>
    readStorage(COMPARE_STORAGE_KEY, [])
  )

  const [shortlist, setShortlist] = useState([])
  const [shortlistLoading, setShortlistLoading] = useState(false)
  const [shortlistError, setShortlistError] = useState('')

  const [preferences, setPreferences] = useState(null)
  const [preferencesLoading, setPreferencesLoading] = useState(false)
  const [preferencesError, setPreferencesError] = useState('')

  const recordActivity = useCallback((entry) => {
    setRecentActivity((prev) => {
      const next = [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp: new Date().toISOString(),
          ...entry,
        },
        ...prev,
      ].slice(0, 12)
      sessionStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const setSelectedLocation = useCallback((location) => {
    setSelectedLocationState(location)
    if (location) {
      sessionStorage.setItem(SELECTED_STORAGE_KEY, JSON.stringify(location))
    } else {
      sessionStorage.removeItem(SELECTED_STORAGE_KEY)
    }
  }, [])

  const refreshShortlist = useCallback(async () => {
    if (!isAuthenticated) {
      setShortlist([])
      return []
    }
    setShortlistLoading(true)
    setShortlistError('')
    try {
      const items = await getShortlist()
      const list = Array.isArray(items) ? items : []
      setShortlist(list)
      return list
    } catch (err) {
      setShortlistError(err.message || 'Unable to load saved locations.')
      return []
    } finally {
      setShortlistLoading(false)
    }
  }, [isAuthenticated])

  const refreshPreferences = useCallback(async () => {
    if (!isAuthenticated) {
      setPreferences(null)
      return null
    }
    setPreferencesLoading(true)
    setPreferencesError('')
    try {
      const data = await getPreferences()
      setPreferences(data)
      return data
    } catch (err) {
      setPreferencesError(err.message || 'Unable to load preferences.')
      return null
    } finally {
      setPreferencesLoading(false)
    }
  }, [isAuthenticated])

  useEffect(() => {
    let active = true

    if (!isAuthenticated) {
      Promise.resolve().then(() => {
        if (!active) return
        setShortlist([])
        setPreferences(null)
        setShortlistError('')
        setPreferencesError('')
      })
      return () => {
        active = false
      }
    }

    Promise.resolve().then(() => {
      if (!active) return
      setShortlistLoading(true)
      setShortlistError('')
      setPreferencesLoading(true)
      setPreferencesError('')
    })

    getShortlist()
      .then((items) => {
        if (active) setShortlist(Array.isArray(items) ? items : [])
      })
      .catch((err) => {
        if (active) setShortlistError(err.message || 'Unable to load saved locations.')
      })
      .finally(() => {
        if (active) setShortlistLoading(false)
      })

    getPreferences()
      .then((data) => {
        if (active) setPreferences(data)
      })
      .catch((err) => {
        if (active) setPreferencesError(err.message || 'Unable to load preferences.')
      })
      .finally(() => {
        if (active) setPreferencesLoading(false)
      })

    return () => {
      active = false
    }
  }, [isAuthenticated])

  const addShortlistSite = useCallback(
    async ({ name, latitude, longitude }) => {
      const created = await saveToShortlist({ name, latitude, longitude })
      await refreshShortlist()
      recordActivity({
        type: 'shortlist_add',
        title: `Saved "${name}" to shortlist`,
        coordinates: `${Number(latitude).toFixed(4)}, ${Number(longitude).toFixed(4)}`,
      })
      return created
    },
    [refreshShortlist, recordActivity]
  )

  const deleteShortlistSite = useCallback(
    async (id, name) => {
      await removeFromShortlist(id)
      setShortlist((prev) => prev.filter((item) => item.id !== id))
      recordActivity({
        type: 'shortlist_remove',
        title: `Removed "${name || `Site #${id}`}" from shortlist`,
      })
    },
    [recordActivity]
  )

  const savePreferences = useCallback(
    async (nextPrefs) => {
      const saved = await updatePreferences(nextPrefs)
      setPreferences(saved)
      recordActivity({
        type: 'preferences',
        title: `Updated planner weights (${saved.charger_type} chargers)`,
      })
      return saved
    },
    [recordActivity]
  )

  const addToCompareQueue = useCallback((site) => {
    setCompareQueue((prev) => {
      const exists = prev.some(
        (item) =>
          Math.abs(item.latitude - site.latitude) < 0.0001 &&
          Math.abs(item.longitude - site.longitude) < 0.0001
      )
      if (exists || prev.length >= 4) return prev
      const next = [
        ...prev,
        {
          name: site.name || 'Candidate site',
          latitude: Number(site.latitude),
          longitude: Number(site.longitude),
        },
      ]
      sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const removeFromCompareQueue = useCallback((index) => {
    setCompareQueue((prev) => {
      const next = prev.filter((_, idx) => idx !== index)
      sessionStorage.setItem(COMPARE_STORAGE_KEY, JSON.stringify(next))
      return next
    })
  }, [])

  const clearCompareQueue = useCallback(() => {
    setCompareQueue([])
    sessionStorage.removeItem(COMPARE_STORAGE_KEY)
  }, [])

  return (
    <PlannerContext.Provider
      value={{
        selectedLocation,
        setSelectedLocation,
        recentActivity,
        recordActivity,
        shortlist,
        shortlistLoading,
        shortlistError,
        refreshShortlist,
        addShortlistSite,
        deleteShortlistSite,
        preferences,
        preferencesLoading,
        preferencesError,
        refreshPreferences,
        savePreferences,
        compareQueue,
        addToCompareQueue,
        removeFromCompareQueue,
        clearCompareQueue,
      }}
    >
      {children}
    </PlannerContext.Provider>
  )
}
