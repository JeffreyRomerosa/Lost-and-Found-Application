<template>
  <div
    class="min-h-screen flex flex-col items-center justify-center text-center px-6 
           bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 text-white"
  >
    <!-- Logo + Title -->
    <div class="animate-fade-in">
      <div
        class="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-brand-yellow flex items-center justify-center mb-6 shadow-lg"
      >
        <span class="text-black text-4xl sm:text-5xl font-bold">🔍</span>
      </div>
      <h1 class="text-2xl sm:text-4xl font-extrabold">Lost & Found System</h1>
      <p class="text-gray-400 mt-3 max-w-lg mx-auto text-sm sm:text-base">
        Helping CSU students recover lost items quickly and securely.
      </p>
    </div>

    <!-- Buttons -->
    <div class="mt-10 w-full max-w-xs sm:max-w-sm space-y-4">
      <!-- Login Button -->
      <RouterLink
        to="/login"
        class="block w-full py-3 sm:py-3.5 rounded-xl bg-brand-yellow text-black font-semibold text-center 
               transition duration-300 transform hover:bg-yellow-400 hover:scale-105 shadow-md"
      >
        Log In
      </RouterLink>

      <!-- Register Button -->
      <RouterLink
        to="/register"
        class="block w-full py-3 sm:py-3.5 rounded-xl border border-gray-600 text-gray-200 font-semibold text-center
               transition duration-300 transform hover:border-brand-yellow hover:text-brand-yellow hover:scale-105 shadow-md"
      >
        Register
      </RouterLink>
    </div>
  </div>
</template>
