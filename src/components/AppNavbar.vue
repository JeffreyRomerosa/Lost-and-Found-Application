<template>
  <nav class="fixed bottom-4 left-1/2 -translate-x-1/2 
              bg-brand-black border border-gray-700 
              flex justify-around w-11/12 max-w-md 
              rounded-2xl py-3 shadow-xl">
    <RouterLink v-for="item in nav" :key="item.to" 
      :to="item.to"
      class="flex flex-col items-center text-sm transition-all 
             hover:text-brand-yellow"
      :class="{ 'text-brand-yellow': $route.path === item.to }">
      <component :is="item.icon" class="w-6 h-6 mb-1" />
      {{ item.label }}
    </RouterLink>
  </nav>
</template>

<script setup>
import { Home, Search, Bell, User, PlusSquare } from "lucide-vue-next";

const nav = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/search", label: "Search", icon: Search },
  { to: "/report", label: "Report", icon: PlusSquare },
  { to: "/notifications", label: "Alerts", icon: Bell },
  { to: "/profile", label: "Profile", icon: User },
];
</script>
