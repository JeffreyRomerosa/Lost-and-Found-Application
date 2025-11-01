<template>
  <div
    class="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in"
  >
    <h1 class="text-3xl font-bold mb-6 text-center text-yellow-400">Sign In</h1>

    <!-- Role Selection -->
    <div class="w-full max-w-sm mb-6">
      <label class="block text-gray-300 mb-2 text-sm font-medium text-left">
        Select Your Role
      </label>
      <select
        v-model="role"
        required
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-sm text-gray-200 
               focus:ring-2 focus:ring-yellow-400 outline-none transition duration-300 hover:border-yellow-400"
      >
        <option value="" disabled>Select Your Role</option>
        <option value="university_member">University Member</option>
        <option value="security">Security Staff</option>
      </select>
    </div>

    <!-- Important Notice -->
    <div
      class="bg-gray-800 text-gray-200 text-sm p-3 rounded-md mb-6 border-l-4 border-yellow-400 max-w-sm w-full"
    >
      <p class="font-semibold">Important:</p>
      <ul class="list-disc ml-5 mt-1">
        <li>Only university-issued email addresses are accepted.</li>
        <li>
          Your email must end with <span class="font-semibold">@carsu.edu.ph</span>.
        </li>
      </ul>
    </div>

    <!-- Google Sign-In Button Wrapper -->
    <div class="relative w-full max-w-sm">
      <div id="googleSignInButton" class="w-full"></div>
      <div
        v-if="!role"
        class="absolute inset-0 bg-transparent cursor-not-allowed flex items-center justify-center"
        @click="showRoleError"
      ></div>
    </div>

    <!-- Feedback Message -->
    <p v-if="errorMessage" class="mt-4 text-red-500 font-medium text-sm max-w-sm text-center">
      {{ errorMessage }}
    </p>

    <p class="mt-4 text-gray-400 text-sm">
      Don’t have an account?
      <router-link to="/register" class="text-yellow-400 hover:underline">
        Register
      </router-link>
    </p>
  </div>
</template>

<script setup>
/* global google */
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { jwtDecode } from 'jwt-decode'

const router = useRouter()
const role = ref('')
const errorMessage = ref('')
let clientId = ''

const showRoleError = () => {
  errorMessage.value = 'Please select your role before logging in with Google.'
}

// Initialize Google Sign-In
onMounted(async () => {
  try {
    const res = await fetch('http://localhost:5000/api/auth/google-client-id')
    const data = await res.json()
    clientId = data.clientId

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = () => {
      google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
      })

      google.accounts.id.renderButton(
        document.getElementById('googleSignInButton'),
        {
          theme: 'outline',
          size: 'large',
          width: '300',
          shape: 'rectangular',
          text: 'continue_with',
        }
      )
    }
    document.head.appendChild(script)
  } catch (err) {
    console.error('Failed to initialize Google Sign-In:', err)
    errorMessage.value = 'Failed to load Google Sign-In.'
  }
})

const handleCredentialResponse = async (response) => {
  errorMessage.value = ''

  if (!role.value) {
    showRoleError()
    return
  }

  const googleToken = response.credential // Google ID token

  try {
    const res = await fetch('http://localhost:5000/api/auth/google-login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: googleToken, role: role.value }),
    })

    const data = await res.json()

    if (!res.ok) {
      errorMessage.value = data.error || 'Sign-in failed'
      return
    }

    const appToken = data.token // ← your backend’s JWT
    const user = data.user

    if (!appToken || !user) {
      errorMessage.value = 'Invalid server response.'
      return
    }

    // Decode JWT to check claims (optional)
    const decoded = jwtDecode(appToken)
    console.log('Decoded token:', decoded)

    // ✅ Store app token and user details locally
    localStorage.setItem('token', appToken)
    localStorage.setItem('user', JSON.stringify(user))

    // Redirect based on the stored user role
    if (user.role === 'university_member') router.push('/userdashboard')
    else if (user.role === 'security') router.push('/security-dashboard')
    else router.push('/login')
  } catch (err) {
    console.error(err)
    errorMessage.value = 'Login failed. Try again.'
  }
}
</script>
