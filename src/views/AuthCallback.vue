<template>
  <div class="flex items-center justify-center h-screen text-white">
    Redirecting...
  </div>
</template>

<script setup>
import { supabase } from '../config/supabaseClient.js'
import { useRouter } from 'vue-router'

const router = useRouter()

const handleAuthCallback = async () => {
  // Get the role the user selected before OAuth
  const urlParams = new URLSearchParams(window.location.search)
  const selectedRole = urlParams.get('role') // e.g., ?role=university member

  // In v2, the OAuth redirect automatically updates the session
  const { data: { session }, error } = await supabase.auth.getSession()

  if (error) {
    alert(error.message)
    router.push('/login')
    return
  }

  if (!session) {
    alert('No session found.')
    router.push('/login')
    return
  }

  // Fetch profile from Supabase
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single()

  if (profileError || !profile) {
    alert('Profile not found or database error.')
    router.push('/login')
    return
  }

  // Check if selected role matches profile role
  if (selectedRole && selectedRole !== profile.role) {
    alert(
      `Selected role "${selectedRole}" does not match your account role "${profile.role}".`
    )
    router.push('/login')
    return
  }

  // Redirect based on actual profile role
  switch (profile.role) {
    case 'university member':
      router.push('/userdashboard')
      break
    case 'osas':
      router.push('/osas-dashboard')
      break
    case 'security':
      router.push('/security-dashboard')
      break
    default:
      router.push('/login')
  }
}

handleAuthCallback()
</script>
