<template>
  <div class="bg-brand-black text-white min-h-screen flex flex-col">
    <router-view class="flex-1" />
    <Navbar />
  </div>
</template>

<script setup>
import Navbar from "@/components/AppNavbar.vue";
</script>
