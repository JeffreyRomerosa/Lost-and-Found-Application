<template>
  <div class="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
    <h1 class="text-3xl font-bold mb-6 text-center text-yellow-400">Simple Login</h1>
    
    <div class="w-full max-w-sm space-y-4">
      <!-- Email Input -->
      <div>
        <label class="block text-gray-300 mb-2 text-sm font-medium">Email</label>
        <input 
          v-model="email" 
          type="email" 
          placeholder="Enter your @carsu.edu.ph email"
          class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-gray-200 
                 focus:ring-2 focus:ring-yellow-400 outline-none transition duration-300"
        >
      </div>

      <!-- Password Input -->
      <div>
        <label class="block text-gray-300 mb-2 text-sm font-medium">Password</label>
        <input 
          v-model="password" 
          type="password" 
          placeholder="Enter password (any password)"
          class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-gray-200 
                 focus:ring-2 focus:ring-yellow-400 outline-none transition duration-300"
        >
      </div>

      <!-- Role Selection -->
      <div>
        <label class="block text-gray-300 mb-2 text-sm font-medium">Role</label>
        <select 
          v-model="role" 
          class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 text-gray-200 
                 focus:ring-2 focus:ring-yellow-400 outline-none transition duration-300"
        >
          <option value="">Select Role</option>
          <option value="university_member">University Member</option>
          <option value="security">Security Staff</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <!-- Login Button -->
      <button 
        @click="simpleLogin" 
        :disabled="!email || !password || !role"
        class="w-full py-3 bg-yellow-500 text-black font-semibold rounded-xl 
               hover:bg-yellow-400 disabled:bg-gray-600 disabled:text-gray-400 
               transition duration-300"
      >
        Login
      </button>

      <!-- Register Button -->
      <button 
        @click="simpleRegister" 
        :disabled="!email || !password || !role"
        class="w-full py-3 bg-green-600 text-white font-semibold rounded-xl 
               hover:bg-green-500 disabled:bg-gray-600 disabled:text-gray-400 
               transition duration-300"
      >
        Register New Account
      </button>

      <!-- Error Message -->
      <p v-if="errorMessage" class="text-red-500 text-sm text-center">
        {{ errorMessage }}
      </p>

      <!-- Success Message -->
      <p v-if="successMessage" class="text-green-500 text-sm text-center">
        {{ successMessage }}
      </p>
    </div>

    <div class="mt-6 p-4 bg-blue-900/30 border border-blue-500 rounded-lg text-blue-200 text-sm">
      <p class="font-semibold">💡 Simple Authentication</p>
      <p>Use any password for demo purposes. Email must end with @carsu.edu.ph</p>
    </div>

    <p class="mt-4 text-gray-400 text-sm">
      Back to 
      <router-link to="/" class="text-yellow-400 hover:underline">
        Home Page
      </router-link>
    </p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const email = ref('')
const password = ref('')
const role = ref('')
const errorMessage = ref('')
const successMessage = ref('')

const simpleLogin = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!email.value.endsWith('@carsu.edu.ph')) {
    errorMessage.value = 'Email must end with @carsu.edu.ph'
    return
  }

  try {
    const response = await fetch('http://localhost:5000/api/auth/simple-login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value,
        role: role.value
      })
    })

    const data = await response.json()

    if (!response.ok) {
      errorMessage.value = data.error || 'Login failed'
      return
    }

    // Store the token and user info
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))

    successMessage.value = 'Login successful! Redirecting...'

    // Redirect based on role
    setTimeout(() => {
      if (data.user.role === 'university_member') {
        router.push('/userdashboard')
      } else if (data.user.role === 'security') {
        router.push('/security-dashboard')
      } else if (data.user.role === 'admin') {
        router.push('/admin-dashboard')
      } else {
        router.push('/')
      }
    }, 1000)

  } catch (error) {
    console.error('Login error:', error)
    errorMessage.value = 'Login failed. Please try again.'
  }
}

const simpleRegister = async () => {
  errorMessage.value = ''
  successMessage.value = ''

  if (!email.value.endsWith('@carsu.edu.ph')) {
    errorMessage.value = 'Email must end with @carsu.edu.ph'
    return
  }

  try {
    const response = await fetch('http://localhost:5000/api/auth/simple-register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value,
        role: role.value
      })
    })

    const data = await response.json()

    if (!response.ok) {
      errorMessage.value = data.error || 'Registration failed'
      return
    }

    successMessage.value = 'Registration successful! You can now login.'
    // Clear form
    password.value = ''

  } catch (error) {
    console.error('Registration error:', error)
    errorMessage.value = 'Registration failed. Please try again.'
  }
}
</script>