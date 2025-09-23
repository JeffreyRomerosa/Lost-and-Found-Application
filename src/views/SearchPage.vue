<template>
  <div class="p-6 bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in">
    <h2 class="text-2xl font-bold mb-4">Search Items</h2>

    <!-- Search bar + Dropdown -->
    <div class="flex flex-col sm:flex-row gap-4 items-center">
      <!-- Search -->
      <SearchBar
        v-model="query"
        placeholder="Search for lost or found items..."
        class="flex-1"
      />

      <!-- Dropdown Filter -->
      <select
        v-model="selectedCategory"
        class="px-4 py-2 rounded-lg bg-gray-800 border border-gray-700 text-gray-300 outline-none focus:ring-2 focus:ring-brand-yellow"
      >
        <option value="">All Categories</option>
        <option>Phone</option>
        <option>Calculator</option>
        <option>Laptop Charger</option>
        <option>Water Bottle</option>
        <option>Phone Charger</option>
        <option>Backpack</option>
        <option>Mouse</option>
        <option>Umbrella</option>
        <option>Keys</option>
        <option>Wallet</option>
        <option>ID</option>
      </select>
    </div>

    <!-- Card Grid -->
    <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
      <ItemCard
        v-for="(item, index) in filteredResults"
        :key="index"
        :item="item"
        @open="openModal"
      />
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
import { ref, computed } from "vue";
import ItemCard from "@/components/ItemCard.vue";
import FullItemModal from "@/components/FullItemModal.vue";
import SearchBar from "@/components/SearchBar.vue";

// Sample data
const results = ref([
  {
    title: "Lost Phone",
    description: "White iPhone lost in cafeteria.",
    category: "Phone",
    image: "https://picsum.photos/id/1015/400/300",
  },
  {
    title: "Found Umbrella",
    description: "Black umbrella left in classroom.",
    category: "Umbrella",
    image: "https://picsum.photos/id/1025/400/300",
  },
  {
    title: "Lost Wallet",
    description: "Brown leather wallet found near library.",
    category: "Wallet",
    image: "https://picsum.photos/id/1040/400/300",
  },
]);

// Search + Filter state
const query = ref("");
const selectedCategory = ref("");

// Filtering logic
const filteredResults = computed(() =>
  results.value.filter((item) => {
    const matchesQuery =
      item.title.toLowerCase().includes(query.value.toLowerCase()) ||
      item.description.toLowerCase().includes(query.value.toLowerCase());

    const matchesCategory =
      !selectedCategory.value || item.category === selectedCategory.value;

    return matchesQuery && matchesCategory;
  })
);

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
