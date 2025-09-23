<template> 
  <div class="min-h-screen bg-900 text-white p-6 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in">
    <!-- Profile Header Box -->
    <div class="max-w-md mx-auto bg-gray-200 p-6 rounded-2xl shadow-lg text-center mb-8">
      <!-- Profile Photo -->
       <!-- Profile  -->
      <img
        src="https://picsum.photos/id/1005/150/150"
        alt="Profile Photo"
        class="w-28 h-28 rounded-full object-cover border-4 border-gray-700 mx-auto mb-4"
      />

      <!-- Profile Info -->
      <h1 class="text-3xl font-bold mb-2 text-black">Andre Salvador</h1>
      <p class="text-black">andresalvador@email.com</p>
      <p class="text-black text-sm mb-4">Member since: Sep 2025</p>

      <!-- Logout Button -->
      <RouterLink 
        to="/" 
        class="inline-block px-6 py-2 rounded-lg bg-gray-900 text-white font-medium hover:bg-gray-800 transition"
      >
        Logout
      </RouterLink>
    </div>

    <!-- Featured ItemCards -->
    <div>
      <h2 class="text-2xl font-bold mb-4 text-center">Your Recent Activity</h2>
      <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        <ItemCard :item="sampleItem" @open="openModal" />
      </div>
    </div>

    <!-- Modal -->
    <FullItemModal
      v-if="selectedItem"
      :item="selectedItem"
      :show="showModal"
      @close="closeModal"
    />
  </div>
</template>

<script setup>
import { ref } from "vue";
import { RouterLink } from "vue-router";
import ItemCard from "@/components/ItemCard.vue";
import FullItemModal from "@/components/FullItemModal.vue";
import bag from "@/assets/bag.jpg";

// Example featured item
const sampleItem = ref({
   
    title: "Lost Backpack",
    description: "Blue backpack misplaced near the gym.",
    image: bag,
  
});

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
