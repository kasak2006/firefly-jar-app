import { useCallback, useState } from 'react'
import { supabase } from '../supabaseClient'

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

// Takes the user id, not the user object: Supabase hands out a new user object
// every time the tab regains focus, and reloading on that would swap the page
// for the loading screen and wipe a half-written letter.
export function useFireflies(userId) {
  const [fireflies, setFireflies] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('fireflies')
      .select('*')
      .order('created_at', { ascending: true })
    setFireflies(error ? [] : data)
    setLoading(false)
  }, [userId])

  const addFirefly = useCallback(
    async ({ text, date, color, photos = [] }) => {
      if (!userId) return { error: new Error('not signed in') }

      const photoUrls = []
      for (const file of photos) {
        const path = `${userId}/${crypto.randomUUID()}-${file.name}`
        const { error: uploadError } = await supabase.storage.from('firefly-photos').upload(path, file)
        if (uploadError) return { error: uploadError }
        const { data } = supabase.storage.from('firefly-photos').getPublicUrl(path)
        photoUrls.push(data.publicUrl)
      }

      const row = {
        user_id: userId,
        memory_text: text,
        memory_date: date,
        created_on: todayISO(),
        color,
        opened: false,
        notified: false,
        // stay within the roomy central body so drift never pushes the
        // firefly past the jar's clipped silhouette (see Firefly.jsx SAFE)
        pos_x: 30 + Math.random() * 40, // 30–70%
        pos_y: 40 + Math.random() * 42, // 40–82%
        drift_x: Math.random() * 28 - 14, // -14–+14px
        drift_y: Math.random() * 26 - 16, // -16–+10px
        duration: 5 + Math.random() * 4,
        delay: Math.random() * 3,
        photos: photoUrls,
      }
      const { error } = await supabase.from('fireflies').insert(row)
      if (!error) await load()
      return { error }
    },
    [userId, load]
  )

  const markOpened = useCallback(async (firefly) => {
    setFireflies((prev) =>
      prev.map((f) => (f.id === firefly.id ? { ...f, opened: true } : f))
    )
    const { error } = await supabase.from('fireflies').update({ opened: true }).eq('id', firefly.id)
    return { error }
  }, [])

  const clearJar = useCallback(async () => {
    if (!userId) return { error: new Error('not signed in') }
    const { error } = await supabase.from('fireflies').delete().eq('user_id', userId)
    if (!error) await load()
    return { error }
  }, [userId, load])

  return { fireflies, loading, load, addFirefly, markOpened, clearJar }
}
