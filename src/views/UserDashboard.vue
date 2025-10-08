<template>
  <div
    class="relative min-h-screen overflow-y-auto bg-gray-950 flex flex-col items-center pb-24 pt-20"
  >
    <!-- Top-Right Profile & Notification -->
    <div class="absolute top-6 right-6 flex items-center space-x-4">
      <!-- Notification Icon -->
      <div class="relative">
        <button
          @click="toggleNotifications"
          class="relative w-12 h-12 rounded-full bg-yellow-400 flex items-center justify-center shadow-lg hover:bg-yellow-500 transition"
          title="Notifications"
        >
          <svg
            class="w-6 h-6 text-black"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            />
          </svg>

          <!-- Notification Badge -->
          <span
            v-if="notificationCount > 0"
            class="absolute top-1 right-1 bg-red-600 text-white text-xs rounded-full px-2 py-0.5 font-bold"
          >
            {{ notificationCount }}
          </span>
        </button>

        <!-- Notification Dropdown -->
        <div
          v-if="showNotifications"
          class="absolute right-0 mt-2 w-80 bg-yellow-100 rounded-xl shadow-lg z-50"
        >
          <div class="p-4 border-b border-yellow-300">
            <h2 class="text-lg font-semibold text-yellow-900 mb-2">
              Notifications
            </h2>
          </div>
          <ul v-if="notifications.length > 0">
            <li
              v-for="(notif, index) in notifications"
              :key="index"
              class="text-yellow-900 py-2 px-4 border-b border-yellow-300 flex items-center justify-between"
            >
              <span>
                Match Found: <strong>{{ notif.name }}</strong>
                <span v-if="notif.brand">({{ notif.brand }})</span>
                - Color: {{ notif.color }}
              </span>
              <button
                @click="viewMatchDetails(notif)"
                class="ml-2 px-3 py-1 rounded bg-yellow-400 text-black font-semibold hover:bg-yellow-500 transition"
              >
                View
              </button>
            </li>
          </ul>
          <div v-else class="p-4 text-yellow-900 text-center">
            No new notifications.
          </div>
        </div>
      </div>

      <!-- Profile Button -->
      <div class="relative">
        <button
          @click="showProfileMenu = !showProfileMenu"
          class="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center shadow-lg hover:bg-blue-700 transition"
          title="Profile"
        >
          <template v-if="user && user.picture">
            <img
              :src="user.picture"
              alt="Profile"
              class="w-12 h-12 rounded-full"
            />
          </template>
          <template v-else>
            <span class="text-white text-xl font-bold">
              {{ profileInitial }}
            </span>
          </template>
        </button>

        <!-- Profile Dropdown -->
        <div
          v-if="showProfileMenu"
          class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg z-50"
        >
          <ul>
            <li>
              <button
                @click="$router.push('/profile')"
                class="w-full text-left px-4 py-2 hover:bg-blue-100 flex items-center space-x-2"
              >
                <svg
                  class="w-5 h-5 text-blue-600"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M5.121 17.804A13.937 13.937 0 0112 15c2.485 0 4.797.657 6.879 1.804M15 11a3 3 0 11-6 0 3 3 0 016 0zm6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Go to Profile</span>
              </button>
            </li>
            <li>
              <button
                @click="logout"
                class="w-full text-left px-4 py-2 hover:bg-blue-100 text-red-600"
              >
                Logout
              </button>
            </li>
          </ul>
        </div>
      </div>
    </div>

    <!-- Dashboard Title -->
    <h1 class="text-3xl font-semibold mb-10 mt-16 text-yellow-400">
      User Dashboard
    </h1>

    <!-- Dashboard Sections -->
    <div
      class="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-6xl px-6"
    >
      <!-- Pending Reports -->
      <div class="bg-gray-900 rounded-xl p-6 shadow-lg">
        <h2 class="text-lg font-semibold text-white mb-4">Pending Reports</h2>
        <ul>
          <li
            v-for="(report, index) in reports"
            :key="index"
            class="text-gray-300 py-2 border-b border-gray-800"
          >
            {{ report.type }}: {{ report.name }} - {{ report.status }}
          </li>
        </ul>
      </div>

      <!-- Claimed Items -->
      <div class="bg-gray-900 rounded-xl p-6 shadow-lg">
        <h2 class="text-lg font-semibold text-white mb-4">Claimed Items</h2>
        <ul>
          <li
            v-for="(item, index) in claimedItems"
            :key="index"
            class="text-gray-300 py-2 border-b border-gray-800"
          >
            {{ item.type }}: {{ item.name }} - {{ item.status }}
          </li>
        </ul>
      </div>
    </div>

    <!-- File a Report & Search Option -->
    <div class="flex flex-col md:flex-row gap-4 mt-10 w-full max-w-sm">
      <button
        @click="$router.push('/report')"
        class="w-full py-3 rounded-xl bg-yellow-500 text-black font-semibold hover:bg-yellow-600 transition"
      >
        File a Report
      </button>

      <button
        @click="showImageSearch = true"
        class="w-full py-3 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition"
      >
        Search by Image
      </button>
    </div>

    <!-- Image Search Modal -->
    <div
      v-if="showImageSearch"
      class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
    >
      <div class="bg-gray-900 rounded-xl p-6 w-full max-w-2xl relative">
        <h2 class="text-xl font-semibold text-yellow-400 mb-4 text-center">
          Search Item by Image (Concept)
        </h2>

        <input
          type="file"
          accept="image/*"
          @change="handleImageUpload"
          class="block w-full text-gray-200 mb-4"
        />

        <div v-if="previewImage" class="mb-4 text-center">
          <img
            :src="previewImage"
            alt="Preview"
            class="mx-auto max-h-48 rounded-lg shadow-md"
          />
        </div>

        <button
          @click="fetchFoundItems"
          class="w-full py-3 rounded-xl bg-yellow-500 text-black font-semibold hover:bg-yellow-600 transition"
        >
          Search (Concept)
        </button>

        <!-- Results -->
        <div v-if="foundItems.length > 0" class="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div
            v-for="(item, index) in foundItems"
            :key="index"
            class="bg-gray-800 rounded-lg p-4 shadow-lg"
          >
            <img
              :src="item.image_url"
              alt="Found Item"
              class="w-full h-40 object-cover rounded-lg mb-2"
            />
            <h3 class="text-yellow-400 font-semibold">{{ item.name }}</h3>
            <p class="text-gray-300 text-sm">Category: {{ item.category }}</p>
            <p class="text-gray-400 text-sm">Location: {{ item.location }}</p>
          </div>
        </div>

        <button
          @click="closeImageSearch"
          class="absolute top-3 right-3 text-gray-400 hover:text-white text-xl font-bold"
        >
          ✕
        </button>
      </div>
    </div>
  </div>
</template>

<script>
import { supabase } from "@/config/supabaseClient"; // adjust import path as needed

export default {
  name: "UserDashboard",
  data() {
    return {
      showNotifications: false,
      showProfileMenu: false,
      notifications: [],
      user: null,
      reports: [
        { type: "Lost", name: "Black Wallet", status: "Pending" },
        { type: "Found", name: "Blue Umbrella", status: "Pending" },
      ],
      claimedItems: [{ type: "Lost", name: "ID Card", status: "Claimed" }],
      showImageSearch: false,
      previewImage: null,
      foundItems: [],
    };
  },
  computed: {
    notificationCount() {
      return this.notifications.length;
    },
    profileInitial() {
      if (this.user && this.user.name)
        return this.user.name[0].toUpperCase();
      return "U";
    },
  },
  methods: {
    toggleNotifications() {
      this.showNotifications = !this.showNotifications;
      if (this.showNotifications) this.loadMatches();
    },
    viewMatchDetails(match) {
      localStorage.setItem("selectedMatch", JSON.stringify(match));
      this.$router.push("/match-details");
    },
    logout() {
      localStorage.removeItem("user");
      localStorage.removeItem("matches");
      this.$router.push("/login");
    },
    loadMatches() {
      const matches = JSON.parse(localStorage.getItem("matches")) || [];
      this.notifications = matches.map((m) => ({
        name: m.name || "Unnamed",
        brand: m.brand || "",
        color: m.color || "N/A",
        location: m.location || "Unknown",
        description: m.description || "",
      }));
    },
    handleImageUpload(e) {
      const file = e.target.files[0];
      if (file) this.previewImage = URL.createObjectURL(file);
    },
    async fetchFoundItems() {
      // Concept: Fetch all "found" items (AI filter will be added later)
      const { data, error } = await supabase
        .from("items")
        .select("*")
        .eq("type", "found");
      if (error) console.error(error);
      else this.foundItems = data;
    },
    closeImageSearch() {
      this.showImageSearch = false;
      this.previewImage = null;
      this.foundItems = [];
    },
  },
  mounted() {
    this.loadMatches();
    const storedUser = localStorage.getItem("user");
    if (storedUser) this.user = JSON.parse(storedUser);
  },
};
</script>
