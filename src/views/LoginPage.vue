<template>
  <div
    class="flex flex-col items-center justify-center h-screen px-6 text-center bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in"
  >
    <h1 class="text-2xl font-semibold mb-6">Welcome Back</h1>

    <!-- Email/Password Login -->
    <form class="w-full max-w-sm space-y-4" @submit.prevent="handleLogin">
      <input
        type="email"
        placeholder="Email"
        v-model="email"
        required
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-sm 
               focus:ring-2 focus:ring-brand-yellow outline-none transition duration-300 hover:border-brand-yellow"
      />
      <p class="text-gray-400 text-xs mt-1 mb-2">
        <strong>Important:</strong> Use your university email address ending with
        <span class="font-semibold">@carsu.edu.ph</span>. Personal emails such as Gmail or Yahoo will not be accepted.
      </p>

      <input
        type="password"
        placeholder="Password"
        v-model="password"
        required
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-sm 
               focus:ring-2 focus:ring-brand-yellow outline-none transition duration-300 hover:border-brand-yellow"
      />

      <!-- User Type Dropdown -->
      <select
        v-model="userType"
        required
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-sm 
               focus:ring-2 focus:ring-brand-yellow outline-none transition duration-300 hover:border-brand-yellow"
      >
        <option value="" disabled>Select Your Role</option>
        <option value="university member">University Member</option>
        <option value="osas">OSAS Staff</option>
        <option value="security">Security Staff</option>
      </select>

      <button
        type="submit"
        class="w-full py-3 rounded-xl bg-brand-yellow text-black font-medium 
               transition duration-300 transform hover:bg-yellow-400 hover:scale-105"
      >
        Log In
      </button>
    </form>

    <!-- OR Separator -->
    <div class="flex items-center w-full max-w-sm my-6">
      <hr class="flex-grow border-gray-700" />
      <span class="mx-2 text-gray-400 text-sm">OR</span>
      <hr class="flex-grow border-gray-700" />
    </div>

    <!-- Google OAuth via Supabase -->
    <button
      @click="handleGoogleLogin"
      class="w-full max-w-sm py-3 rounded-xl bg-white text-gray-800 font-medium transition duration-300 
             transform hover:bg-gray-200 hover:scale-105 flex items-center justify-center gap-2"
    >
      <img
        src="https://www.svgrepo.com/show/475656/google-color.svg"
        alt="Google"
        class="w-5 h-5"
      />
      Continue with Google
    </button>

    <p class="mt-4 text-gray-400 text-sm">
      Don’t have an account?
      <RouterLink to="/register" class="text-brand-yellow hover:underline">
        Register
      </RouterLink>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../config/supabaseClient.js'

const router = useRouter()
const email = ref('')
const password = ref('')
const userType = ref('')

/**
 * Handle Email/Password Login
 */
const handleLogin = async () => {
  if (!userType.value) return alert('Please select your role!')
  if (!email.value.endsWith('@carsu.edu.ph'))
    return alert('Please use a valid university email ending with @carsu.edu.ph!')

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  })

  if (error) {
    alert(error.message)
    return
  }

  const user = data.user
  if (!user) return alert('Login failed. Please try again.')

  // Get role from Supabase profile
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profileError || !profile) return alert('Profile not found or database error.')

  // Check if selected role matches database role
  if (profile.role !== userType.value) {
    return alert(
      `Selected role "${userType.value}" does not match your account role "${profile.role}".`
    )
  }

  redirectBasedOnRole(profile.role)
}

/**
 * Handle Google OAuth Login
 */
const handleGoogleLogin = async () => {
  if (!userType.value) {
    alert('Please select your role first!')
    return
  }

  // Sign in with Google OAuth and pass selected role via query param
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback?role=${encodeURIComponent(userType.value)}`,
    },
  })

  if (error) alert(error.message)
}

/**
 * Redirect based on role
 */
function redirectBasedOnRole(role) {
  switch (role) {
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
</script>
