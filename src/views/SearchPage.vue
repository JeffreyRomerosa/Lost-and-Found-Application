<template>
  <div
    class="relative min-h-screen overflow-y-auto bg-gray-950 flex flex-col items-center pb-24 pt-20"
  >
    <!-- ✅ Top-Right Profile & Notification -->
    <div class="absolute top-6 right-6 flex items-center space-x-4">
      <!-- 🔔 Notifications -->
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

          <span
            v-if="unreadNotificationCount > 0"
            class="absolute top-1 right-1 bg-red-600 text-white text-xs rounded-full px-2 py-0.5 font-bold"
          >
            {{ unreadNotificationCount }}
          </span>
        </button>

        <!-- Notifications Dropdown -->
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
              v-for="notif in notifications"
              :key="notif.id"
              class="text-yellow-900 py-3 px-4 border-b border-yellow-300"
            >
              <p class="font-medium mb-1">{{ notif.message }}</p>
            </li>
          </ul>
          <div v-else class="p-4 text-yellow-900 text-center">
            No new notifications.
          </div>
        </div>
      </div>

      <!-- 👤 Profile -->
      <div class="relative">
        <button
          @click="showProfileMenu = !showProfileMenu"
          class="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center shadow-lg hover:bg-blue-700 transition overflow-hidden border-2 border-yellow-400"
          title="Profile"
        >
          <template v-if="user && user.profile_picture">
            <img
              :src="user.profile_picture"
              alt="Profile"
              class="w-full h-full object-cover rounded-full"
            />
          </template>
          <template v-else>
            <span class="text-white text-xl font-bold">
              {{ profileInitial }}
            </span>
          </template>
        </button>

        <div
          v-if="showProfileMenu"
          class="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg z-50"
        >
          <ul>
            <li>
              <button
                @click="goToProfile"
                class="w-full text-left px-4 py-2 hover:bg-blue-100 flex items-center space-x-2"
              >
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

    <!-- 🟡 Page Title -->
    <h1 class="text-3xl font-semibold mb-10 mt-16 text-yellow-400">
      Search Found Items in Security Custody
    </h1>

    <!-- Step 1: Choose Category -->
    <div v-if="step === 1" class="flex flex-col gap-4 w-full max-w-sm text-center">
      <h2 class="text-xl text-white font-semibold mb-3">
        What type of item did you lose?
      </h2>
      <button
        @click="selectCategory('id')"
        class="py-3 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-600 transition"
      >
        Student ID
      </button>
      <button
        @click="selectCategory('general')"
        class="py-3 rounded-xl bg-purple-500 text-white font-semibold hover:bg-purple-600 transition"
      >
        General Item
      </button>
    </div>

    <!-- Step 2: Choose Search Method -->
    <div
      v-if="step === 2"
      class="flex flex-col items-center text-center mt-6 w-full max-w-md bg-gray-900 p-6 rounded-2xl shadow-lg"
    >
      <h2 class="text-xl text-yellow-400 font-semibold mb-3">
        How do you want to search your {{ category === 'id' ? 'Student ID' : 'Item' }}?
      </h2>

      <button
        @click="selectMethod('image')"
        class="py-3 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition mb-3 w-full"
      >
        Upload Image
      </button>

      <button
        @click="selectMethod('manual')"
        class="py-3 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-600 transition w-full"
      >
        Enter {{ category === 'id' ? 'Student ID' : 'Item Name' }}
      </button>

      <button
        class="mt-3 text-gray-400 text-sm underline hover:text-gray-300"
        @click="step = 1"
      >
        ← Back
      </button>
    </div>

    <!-- Step 3A: Upload Image -->
    <div
      v-if="step === 3 && searchMethod === 'image'"
      class="flex flex-col items-center text-center mt-6 w-full max-w-md bg-gray-900 p-6 rounded-2xl shadow-lg"
    >
      <h2 class="text-xl text-yellow-400 font-semibold mb-3">
        Upload {{ category === 'id' ? 'ID' : 'Item' }} Image
      </h2>

      <input
        type="file"
        accept="image/*"
        @change="handleImageUpload"
        class="w-full bg-gray-800 border border-gray-700 p-3 rounded-lg text-gray-300"
      />

      <div v-if="previewImage" class="mt-4">
        <img
          :src="previewImage"
          alt="Preview"
          class="w-48 h-48 object-cover rounded-lg border border-gray-700 mx-auto"
        />
      </div>

      <button
        :disabled="!previewImage"
        @click="performSearch"
        class="mt-6 w-full py-3 rounded-xl font-semibold transition"
        :class="!previewImage
          ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
          : 'bg-yellow-500 hover:bg-yellow-600 text-black'"
      >
        Start Search
      </button>

      <button
        class="mt-3 text-gray-400 text-sm underline hover:text-gray-300"
        @click="step = 2"
      >
        ← Back
      </button>
    </div>

    <!-- Step 3B: Manual Input -->
    <div
      v-if="step === 3 && searchMethod === 'manual'"
      class="flex flex-col items-center text-center mt-6 w-full max-w-md bg-gray-900 p-6 rounded-2xl shadow-lg"
    >
      <h2
        class="text-xl font-semibold mb-3"
        :class="category === 'id' ? 'text-green-400' : 'text-purple-400'"
      >
        Enter {{ category === 'id' ? 'Student ID' : 'Item Name' }}
      </h2>

      <!-- Student ID Input -->
      <div v-if="category === 'id'" class="w-full mb-6">
        <input
          v-model="studentId"
          @input="formatStudentId"
          placeholder="e.g. 221-01878"
          class="w-full bg-gray-800 border border-gray-700 p-3 rounded-lg text-gray-300 outline-none focus:ring-2 focus:ring-yellow-500"
        />
        <p v-if="studentId && !isValidStudentId" class="text-red-500 text-sm mt-2">
          ❌ Invalid format. Use 3 digits + dash + 5 digits.
        </p>
      </div>

      <!-- Item Name Input with Suggestions -->
      <div v-if="category === 'general'" class="w-full mb-6 relative">
        <input
          v-model="itemName"
          @input="filterSuggestions"
          @focus="showSuggestions = true"
          @blur="hideSuggestions"
          placeholder="e.g. Black Umbrella"
          class="w-full bg-gray-800 border border-gray-700 p-3 rounded-lg text-gray-300 outline-none focus:ring-2 focus:ring-purple-500"
        />
        <ul
          v-if="showSuggestions && filteredSuggestions.length"
          class="absolute z-50 mt-1 w-full bg-gray-900 border border-gray-700 rounded-lg shadow-lg text-gray-300 max-h-48 overflow-y-auto"
        >
          <li
            v-for="(suggestion, index) in filteredSuggestions"
            :key="index"
            @mousedown.prevent="selectSuggestion(suggestion)"
            class="px-4 py-2 cursor-pointer hover:bg-yellow-500 hover:text-black transition"
          >
            {{ suggestion }}
          </li>
        </ul>
      </div>

      <button
        :disabled="(category === 'id' && !isValidStudentId) || (category === 'general' && !itemName)"
        @click="performSearch"
        class="w-full py-3 rounded-xl font-semibold transition"
        :class="((category === 'id' && !isValidStudentId) || (category === 'general' && !itemName))
          ? 'bg-gray-700 text-gray-500 cursor-not-allowed'
          : 'bg-yellow-500 hover:bg-yellow-600 text-black'"
      >
        Start Search
      </button>

      <button
        class="mt-3 text-gray-400 text-sm underline hover:text-gray-300"
        @click="step = 2"
      >
        ← Back
      </button>
    </div>

    <!-- Step 4: Results -->
    <div v-if="step === 4" class="mt-10 w-full max-w-4xl text-center">
      <h2 class="text-2xl text-yellow-400 font-semibold mb-6">Search Results</h2>

      <div v-if="loading" class="text-gray-400 italic">Searching...</div>

      <div
        v-if="!loading && results.length > 0"
        class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
      >
        <div
          v-for="(item, index) in results"
          :key="index"
          class="bg-gray-900 p-4 rounded-xl shadow-lg"
        >
          <img
            :src="item.image_url"
            alt="Found Item"
            class="w-full h-48 object-cover rounded-lg mb-3"
          />
          <h3 class="text-lg font-semibold text-white">{{ item.name }}</h3>
          <p class="text-gray-400">{{ item.category }}</p>
          <p class="text-gray-400">Location: {{ item.location }}</p>
          <p v-if="item.student_id" class="text-yellow-400">
            Tagged Student ID: {{ item.student_id }}
          </p>
        </div>
      </div>

      <p v-else-if="!loading" class="text-gray-400">No matching items found.</p>

      <button
        class="mt-6 py-3 px-6 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition"
        @click="resetSearch"
      >
        New Search
      </button>
    </div>
  </div>
</template>

<script>
import axios from "axios";

export default {
  name: "SearchPage",
  data() {
    return {
      step: 1,
      category: null,
      searchMethod: null,
      previewImage: null,
      studentId: "",
      itemName: "",
      results: [],
      loading: false,
      showNotifications: false,
      showProfileMenu: false,
      notifications: [],
      user: null,
      showSuggestions: false,
      filteredSuggestions: [],
      itemSuggestions: [
        "Airpods", "Backpack", "Cap", "Eyeglasses", "Flash Drive", "Handbag",
        "Handheld Mini Fan", "Headphone", "Helmet", "Laptop", "Laptop Briefcase",
        "Laptop Charger", "Motorcycle keys", "Phone Charger", "Powerbank",
        "Scientific Calculator", "Sling bag", "Smart Watch", "Smartphone",
        "Sunglasses", "T-square Ruler", "Tablet", "Tote bag", "Tumbler",
        "Umbrella", "Wallet", "Watch"
      ],
    };
  },
  computed: {
    unreadNotificationCount() {
      return this.notifications.filter((n) => !n.is_read).length;
    },
    profileInitial() {
      return this.user?.full_name?.[0]?.toUpperCase() || "U";
    },
    isValidStudentId() {
      return /^\d{3}-\d{5}$/.test(this.studentId);
    },
  },
  methods: {
    selectCategory(cat) {
      this.category = cat;
      this.step = 2;
    },
    selectMethod(method) {
      this.searchMethod = method;
      this.step = 3;
    },
    formatStudentId() {
      let val = this.studentId.replace(/\D/g, "");
      if (val.length > 3) val = val.slice(0, 3) + "-" + val.slice(3);
      if (val.length > 9) val = val.slice(0, 9);
      this.studentId = val;
    },
    handleImageUpload(e) {
      const file = e.target.files[0];
      if (file) this.previewImage = URL.createObjectURL(file);
    },
    filterSuggestions() {
      const input = this.itemName.toLowerCase();
      this.filteredSuggestions = this.itemSuggestions.filter((item) =>
        item.toLowerCase().includes(input)
      );
    },
    selectSuggestion(suggestion) {
      this.itemName = suggestion;
      this.showSuggestions = false;
    },
    hideSuggestions() {
      setTimeout(() => (this.showSuggestions = false), 150);
    },
    async performSearch() {
      this.loading = true;
      this.results = [];

      try {
        const query =
          this.category === "id"
            ? this.studentId
            : this.itemName;

        const response = await axios.get("http://localhost:5000/api/items/search", {
          params: { query },
        });

        this.results = response.data;
      } catch (error) {
        console.error("Error searching items:", error);
      } finally {
        this.loading = false;
        this.step = 4;
      }
    },
    resetSearch() {
      this.step = 1;
      this.category = null;
      this.searchMethod = null;
      this.previewImage = null;
      this.studentId = "";
      this.itemName = "";
      this.results = [];
    },
    toggleNotifications() {
      this.showNotifications = !this.showNotifications;
    },
    goToProfile() {
      this.$router.push("/profile");
    },
    logout() {
      localStorage.clear();
      this.$router.push("/login");
    },
  },
};
</script>
      