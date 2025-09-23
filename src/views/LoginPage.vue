<template>
  <div class="flex flex-col items-center justify-center h-screen px-6 text-center bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in">
    <!-- Title -->
    <h1 class="text-2xl font-semibold mb-6">Welcome Back</h1>

    <!-- Login Form -->
    <form class="w-full max-w-sm space-y-4">
      <!-- Email -->
      <input
        type="email"
        placeholder="Email"
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 
               text-sm focus:ring-2 focus:ring-brand-yellow outline-none
               transition duration-300 hover:border-brand-yellow"
      />

      <!-- Password -->
      <input
        type="password"
        placeholder="Password"
        class="w-full px-4 py-3 rounded-xl bg-gray-900 border border-gray-700 
               text-sm focus:ring-2 focus:ring-brand-yellow outline-none
               transition duration-300 hover:border-brand-yellow"
      />

      <!-- Login Button -->
      <button
        type="submit"
        class="w-full py-3 rounded-xl bg-brand-yellow text-black font-medium 
               transition duration-300 transform hover:bg-yellow-400 hover:scale-105"
      >
      <RouterLink to="/home">   Log In</RouterLink> 
     
       
      </button>
    </form>

    <!-- Register Redirect -->
    <p class="mt-4 text-gray-400 text-sm">
      Don’t have an account?
      <RouterLink to="/register" class="text-brand-yellow hover:underline">Register</RouterLink>
    </p>
  </div>
</template>
