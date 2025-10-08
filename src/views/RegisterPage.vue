<template>
  <div
    class="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in"
  >
    <h2 class="text-2xl font-semibold mb-6 text-center">Create Account</h2>

    <!-- Email/Password Registration -->
    <form class="w-full max-w-sm space-y-4" @submit.prevent="handleRegister">

      <!-- University Email Notice -->
      <div class="bg-gray-800 text-gray-200 text-sm p-3 rounded-md mb-2 border-l-4 border-brand-yellow">
        <p class="font-semibold">Important:</p>
        <ul class="list-disc ml-5 mt-1">
          <li>Only university-issued email addresses are accepted for registration.</li>
          <li>Your email must end with <span class="font-semibold">@carsu.edu.ph</span>.</li>
          <li>Personal emails such as Gmail, Yahoo, or others are not allowed.</li>
          <li>This ensures proper verification and secure access to the Lost and Found System.</li>
        </ul>
      </div>

      <input
        type="text"
        placeholder="Full Name"
        v-model="fullName"
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-sm focus:ring-2 focus:ring-brand-yellow outline-none transition duration-300 hover:border-brand-yellow"
      />

      <input
        type="email"
        placeholder="Email"
        v-model="email"
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-sm focus:ring-2 focus:ring-brand-yellow outline-none transition duration-300 hover:border-brand-yellow"
      />

      <input
        type="password"
        placeholder="Password"
        v-model="password"
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-sm focus:ring-2 focus:ring-brand-yellow outline-none transition duration-300 hover:border-brand-yellow"
      />

      <input
        type="password"
        placeholder="Confirm Password"
        v-model="confirmPassword"
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-sm focus:ring-2 focus:ring-brand-yellow outline-none transition duration-300 hover:border-brand-yellow"
      />

      <!-- User Type Dropdown -->
      <select
        v-model="userType"
        required
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-sm focus:ring-2 focus:ring-brand-yellow outline-none transition duration-300 hover:border-brand-yellow"
      >
        <option value="" disabled>Select Your Role</option>
        <option value="university member">University Member</option>
        <option value="osas">OSAS Staff</option>
        <option value="security">Security Staff</option>
      </select>

      <!-- Terms & Conditions Checkbox -->
      <div class="flex items-center space-x-2">
        <input
          type="checkbox"
          v-model="agreedToTerms"
          id="terms"
          class="accent-brand-yellow"
        />
        <label for="terms" class="text-gray-400 text-sm">
          I agree to the
          <span
            class="text-brand-yellow cursor-pointer hover:underline"
            @click="showTermsModal = true"
            >Terms and Conditions</span
          >
        </label>
      </div>

      <button
        type="submit"
        class="w-full py-3 rounded-xl bg-brand-yellow text-black font-medium transition duration-300 transform hover:bg-yellow-400 hover:scale-105"
      >
        Register
      </button>
    </form>

    <!-- OR -->
    <div class="flex items-center w-full max-w-sm my-6">
      <hr class="flex-grow border-gray-700" />
      <span class="mx-2 text-gray-400 text-sm">OR</span>
      <hr class="flex-grow border-gray-700" />
    </div>

    <!-- Google OAuth Sign-In Button -->
    <button
      type="button"
      @click="handleGoogleSignIn"
      class="w-full max-w-sm py-3 rounded-xl bg-white text-gray-800 font-semibold transition duration-300 transform hover:bg-gray-200 hover:scale-105 flex items-center justify-center gap-2"
    >
      <img
        src="https://www.svgrepo.com/show/475656/google-color.svg"
        alt="Google"
        class="w-5 h-5"
      />
      Continue with Google
    </button>

    <p class="mt-4 text-gray-400">
      Already have an account?
      <router-link to="/login" class="text-brand-yellow hover:underline"
        >Log In</router-link
      >
    </p>

    <!-- Terms & Conditions Modal -->
    <div
      v-if="showTermsModal"
      class="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50"
    >
      <div class="bg-gray-900 p-6 rounded-xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
        <h3 class="text-xl font-semibold mb-4 text-white">Terms and Conditions</h3>
        <div class="bg-gray-100 rounded p-4 mb-4 text-gray-800 text-sm">
          <h2 class="font-bold mb-2">Terms and Conditions</h2>
          <p>
            By registering for the Lost and Found System, you agree to use this platform solely for reporting, searching, and claiming lost or found items within the institution. You understand that:
          </p>
          <ul class="list-disc ml-6 my-2">
            <li>All information you provide must be accurate and truthful to facilitate proper matching and item recovery.</li>
            <li>Personal data submitted will be used only for identification, notification, and verification purposes related to lost and found transactions.</li>
            <li>Found items must be physically delivered to the designated office (OSAS for Student IDs, Security Office for general items) for secure storage and claiming.</li>
            <li>Claimants must present valid identification and supporting evidence when retrieving items.</li>
            <li>The institution is not liable for items lost, damaged, or unclaimed beyond the prescribed holding period.</li>
            <li>Any misuse of the system, including false reporting or fraudulent claims, may result in account suspension and further disciplinary action.</li>
          </ul>
          <p>
            By clicking "Register", you acknowledge and accept these terms and conditions.
          </p>
        </div>
        <button
          class="bg-brand-yellow text-black px-4 py-2 rounded-xl hover:bg-yellow-400"
          @click="showTermsModal = false"
        >
          Close
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../config/supabaseClient.js'

const router = useRouter()

const fullName = ref('')
const email = ref('')
const password = ref('')
const confirmPassword = ref('')
const userType = ref('')
const agreedToTerms = ref(false)
const showTermsModal = ref(false)

/**
 * Handle Email/Password Registration
 */
const handleRegister = async () => {
  if (!userType.value) return alert('Please select your role!')
  if (!agreedToTerms.value) return alert('You must agree to Terms and Conditions!')
  if (!email.value.endsWith('@carsu.edu.ph'))
    return alert('Please use a valid university email ending with @carsu.edu.ph!')
  if (password.value !== confirmPassword.value)
    return alert('Passwords do not match!')

  const { data, error } = await supabase.auth.signUp({
    email: email.value,
    password: password.value,
  })

  if (error) {
    alert(error.message)
    return
  }

  const user = data.user
  if (user) {
    await supabase.from('profiles').insert([
      {
        id: user.id,
        full_name: fullName.value,
        role: userType.value,
      },
    ])
    redirectBasedOnRole(userType.value)
  }
}

/**
 * Handle Google OAuth Login
 */
const handleGoogleSignIn = async () => {
  // Alert if no role selected
  if (!userType.value) {
    alert('Please select your role before continuing with Google.')
    return
  }

  const googleEmail = await getGoogleEmail()

  if (!googleEmail.endsWith('@carsu.edu.ph')) {
    alert('Please use your university (@carsu.edu.ph) email to register.')
    return
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${window.location.origin}/auth/callback`,
    },
  })

  if (error) alert(error.message)
}

// Dummy function to simulate Google OAuth email retrieval
const getGoogleEmail = async () => {
  return 'user@carsu.edu.ph' // Replace with real OAuth email retrieval
}

/**
 * Redirect based on user role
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
      router.push('/userdashboard')
  }
}
</script>

<style scoped>
.g_id_signin {
  margin-top: 20px;
  display: inline-block;
  text-align: center;
  font-size: 14px;
  padding: 12px;
  background-color: #ffffff;
  border-radius: 5px;
  cursor: pointer;
  border: 1px solid #ccc;
  width: 100%;
}
</style>
