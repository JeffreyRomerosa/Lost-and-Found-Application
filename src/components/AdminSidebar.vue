<template>
  <aside class="w-64 bg-gray-900 p-6 flex flex-col space-y-6 text-white">
    <!-- 🔹 Static Admin Info -->
    <div class="flex items-center space-x-3 border-b border-gray-700 pb-4">
      <img
        src="https://cdn-icons-png.flaticon.com/512/3135/3135715.png"
        alt="Admin Avatar"
        class="w-12 h-12 rounded-full object-cover border-2 border-yellow-400"
      />
      <div>
        <p class="font-semibold">Admin User</p>
        <p class="text-sm text-gray-400">admin@example.com</p>
      </div>
    </div>

    <!-- 🔹 Navigation Buttons -->
    <nav class="flex flex-col space-y-3">
      <button
        @click="selectPage('dashboard')"
        :class="navButtonClass('dashboard')"
      >
        Dashboard
      </button>
      <button
        @click="selectPage('reported-items')"
        :class="navButtonClass('reported-items')"
      >
        Reported Items
      </button>
      <button
        @click="selectPage('users')"
        :class="navButtonClass('users')"
      >
        Users
      </button>
      <button
        @click="selectPage('categories')"
        :class="navButtonClass('categories')"
      >
        Categories
      </button>
    </nav>

    <!-- 🔹 Logout Button -->
    <button
      @click="logout"
      class="mt-auto text-left hover:text-yellow-400 transition-colors"
    >
      Logout
    </button>
  </aside>
</template>

<script setup>
import { ref } from "vue";

// Track active page
const activePage = ref("dashboard");

// Emit event to parent when page is selected
const emit = defineEmits(["select-page"]);

const selectPage = (page) => {
  activePage.value = page;
  emit("select-page", page);
};

// Dynamic button styling
const navButtonClass = (page) => {
  return [
    "text-left transition-colors",
    activePage.value === page
      ? "text-yellow-400 font-semibold"
      : "hover:text-yellow-400"
  ];
};

// Simple logout action (redirect to login)
const logout = () => {
  window.location.href = "/login";
};
</script>

<style scoped>
button {
  transition: color 0.2s ease;
}
</style>
