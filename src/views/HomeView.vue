<template>
  <div class="min-h-screen  text-white bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in">
    <!-- Header Section -->
    <div class="bg-green-400 shadow-md py-10 text-center rounded">
      <h1 class="text-5xl font-extrabold text-black mb-2">Lost and Found</h1>
      <p class="text-lg text-black max-w-2xl mx-auto">
        Welcome to the Lost and Found portal. Browse through reported items or search to quickly find what you’re looking for.
      </p>
    </div>

    <!-- Cards Section -->
    <div class="p-6">
      <h2 class="text-2xl font-bold mb-6 text-center text-gray-200">Recent Reports</h2>

      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <ItemCard
          v-for="(item, index) in items"
          :key="index"
          :item="item"
          @open="openModal"
        />
      </div>
    </div>

    <!-- Modal -->
    <FullItemModal
      v-if="selectedItem"
      :item="selectedItem"
      :show="showModal"
      @close="closeModal"
    />


   <!-- Footer Section -->
<footer class="bg-gray-900 text-gray-400 py-6 mt-12">
  <div class="max-w-6xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
    <!-- Left -->
    <p class="text-sm text-center sm:text-left">
      © {{ new Date().getFullYear() }} CSU Lost & Found. All rights reserved.
    </p>
  </div>
</footer>




  </div>
</template>

<script setup>
import { ref } from "vue";
import ItemCard from "@/components/ItemCard.vue";
import FullItemModal from "@/components/FullItemModal.vue";
import wallet from "@/assets/wallet.jpg";
import bag from "@/assets/bag.jpg";
import keys from "@/assets/keys.jpg";
import phone from "@/assets/phone.jpg";
import umbrella from "@/assets/umbrella.jpg";
import glasses from "@/assets/glasses.jpg";



// Items (6 samples)
const items = ref([
  {
    title: "Lost Wallet",
    description: "Brown leather wallet, last seen at the library.",
    image: wallet,
  },
  {
    title: "Found Keys",
    description: "Set of car keys found in the cafeteria.",
    image: keys,
  },
  {
    title: "Lost Backpack",
    description: "Blue backpack misplaced near the gym.",
    image: bag,
  },
  {
    title: "Found Glasses",
    description: "Reading glasses found in the hallway.",
    image: glasses,
  },
  {
    title: "Lost Phone",
    description: "Black iPhone with a cracked screen, left at the bus stop.",
    image: phone,
  },
  {
    title: "Found Umbrella",
    description: "Red umbrella found near the main gate.",
    image: umbrella,
  },
]);

// Modal logic
const showModal = ref(false);
const selectedItem = ref(null);

function openModal(item) {
  selectedItem.value = item;
  showModal.value = true;
}
function closeModal() {
  showModal.value = false;
  selectedItem.value = null;
}
</script>
