<template>
  <div class="p-6 animate-fade-in flex flex-col items-center bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in">
      <h2 class=" text-2xl font-bold mb-6">Alerts</h2>
    <!-- Notifications List -->
    <div
      v-if="!selectedNotification"
      class="w-full max-w-md sm:max-w-lg lg:max-w-xl space-y-4"
    >
      <div
        v-for="(notif, index) in notifications"
        :key="index"
        class="bg-gray-900 p-4 rounded-xl shadow-md cursor-pointer hover:bg-gray-800 transition"
        @click="openNotification(notif)"
      >
        <h3 class="text-lg font-semibold text-brand-yellow">{{ notif.title }}</h3>
        <p class="text-gray-400 text-sm mt-1">{{ notif.message }}</p>
      </div>
    </div>

    <!-- Notification Details -->
    <div
      v-else
      class="w-full max-w-md sm:max-w-lg lg:max-w-xl bg-green-600 p-6 rounded-xl shadow-md"
    >
      <h2 class="text-xl font-bold  mb-4">
        {{ selectedNotification.title }}
      </h2>
      <p class="text-gray-300 mb-4">{{ selectedNotification.details }}</p>

      <!-- Thumbnail (if exists) -->
      <img
        v-if="selectedNotification.image"
        :src="selectedNotification.image"
        alt="Item"
        class="w-full h-48 object-cover rounded-lg border border-gray-700 mb-4"
      />

      <!-- Back button -->
      <button
        @click="selectedNotification = null"
        class="mt-2 px-6 py-2 rounded-lg bg-white text-black font-medium hover:bg-brand-yellow transition"
      >
        ← Back
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref } from "vue"
import wallet from "@/assets/wallet.jpg";
import calculator from "@/assets/calculator.jpg";
import umbrella from "@/assets/umbrella.jpg";


const selectedNotification = ref(null)

const notifications = ref([
  {
    title: "Item Match Found!",
    message: "We found a possible match for your lost wallet.",
    details:
      "A brown leather wallet was found near the Library. Please check if this matches your lost item.",
    image: wallet,
  },
  {
    title: "New Item Reported",
    message: "A blue umbrella was found near the Library.",
    details:
      "A student has reported finding a blue umbrella near the Library. You can claim it at the Security Office.",
    image: umbrella,
  },
  {
    title: "Claim Reminder",
    message: "Don't forget to claim your recovered Calculator.",
    details:
      "Your Calculator is ready for pickup at OSAS. Please bring your ID for verification.",
    image: calculator,
  },
])

function openNotification(notif) {
  selectedNotification.value = notif
}
</script>
