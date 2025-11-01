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
              <div class="flex items-start gap-2 mt-2">
                <img
                  v-if="notif.display_image"
                  :src="`http://localhost:5000${notif.display_image}`"
                  alt="Matched item"
                  class="w-10 h-10 object-cover rounded border"
                />
                <div class="text-sm">
                  <p><strong>{{ notif.display_name }}</strong></p>
                  <p v-if="notif.display_student_id">
                    ID: {{ notif.display_student_id }}
                  </p>
                  <p>Location: {{ notif.matched_location || "N/A" }}</p>
                </div>
              </div>
              <button
                @click="viewMatchDetails(notif)"
                class="mt-2 px-3 py-1 text-xs rounded bg-yellow-400 text-black font-semibold hover:bg-yellow-500 transition"
              >
                View Details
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
    <div class="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-6xl px-6">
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

      <div class="bg-gray-900 rounded-xl p-6 shadow-lg">
        <h2 class="text-lg font-semibold text-white mb-4">Claimed Items</h2>
        <ul>
          <li
            v-for="(item, index) in claimedItems"
            :key="index"
            class="text-gray-300 py-2 border-b border-gray-800"
          >
            {{ item.type }}: {{ item.name }} - {{ item.user_claim_status }}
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
        @click="$router.push('/search')"  
        class="w-full py-3 rounded-xl bg-blue-500 text-white font-semibold hover:bg-blue-600 transition"
      >
        Search by Image
      </button>
    </div>

    <!-- 🟩 UPDATED Match Details Modal -->
    <div
      v-if="selectedMatch"
      class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50 p-4"
    >
      <div class="bg-white rounded-xl max-w-md w-full overflow-hidden shadow-2xl">
        <div class="p-5">
          <h3 class="text-xl font-bold text-gray-800 mb-3">Match Found!</h3>
          <p class="text-gray-600 mb-2">{{ selectedMatch.message }}</p>

          <div class="flex flex-col items-center mb-4">
            <img
              v-if="selectedMatch.display_image"
              :src="`http://localhost:5000${selectedMatch.display_image}`"
              alt="Matched item"
              class="w-32 h-32 object-cover rounded-lg border mb-3"
            />
            <p class="font-semibold text-gray-800">
              {{ selectedMatch.display_name }}
            </p>
            <p
              v-if="selectedMatch.display_student_id"
              class="text-gray-600"
            >
              Student ID: {{ selectedMatch.display_student_id }}
            </p>
            <p class="text-sm text-gray-500">
              Location: {{ selectedMatch.matched_location || "N/A" }}
            </p>
            <p class="text-sm text-gray-500">
              Status:
              {{ selectedMatch.matched_status?.replace(/_/g, " ") ||
                "In Security Custody" }}
            </p>
          </div>

          <!-- 🟩 Claim Item Button -->
          <div class="flex justify-center mb-3">
            <button
              @click="claimItem(selectedMatch)"
              :disabled="claiming"
              class="px-5 py-2 rounded-lg font-semibold transition"
              :class="claiming ? 'bg-gray-400 text-white' : 'bg-green-600 hover:bg-green-700 text-white'"
            >
              {{ claiming ? 'Submitting...' : 'Claim this Item' }}
            </button>
          </div>

          <p class="text-xs text-gray-500 text-center">
            This item is currently in the Security Office.
          </p>
        </div>

        <div class="bg-gray-50 px-5 py-3 text-right">
          <button
            @click="closeMatchModal"
            class="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "UserDashboard",
  data() {
    return {
      showNotifications: false,
      showProfileMenu: false,
      notifications: [],
      user: null,
      reports: [],
      claimedItems: [],
      showImageSearch: false,
      selectedMatch: null,
      claiming: false,
    };
  },
  computed: {
    unreadNotificationCount() {
      return this.notifications.filter((n) => !n.is_read).length;
    },
    profileInitial() {
      if (this.user && this.user.full_name)
        return this.user.full_name[0].toUpperCase();
      return "U";
    },
  },
  methods: {
    async toggleNotifications() {
      this.showNotifications = !this.showNotifications;
      if (this.showNotifications) await this.loadNotifications();
    },

    async loadNotifications() {
      try {
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user?.id) return console.warn("⚠️ No logged-in user found.");

        const res = await fetch(
          `http://localhost:5000/api/notifications/${user.id}`
        );
        if (!res.ok) throw new Error("Failed to fetch notifications");

        const data = await res.json();

        // ✅ Make sure to include the correct item_id from backend
        this.notifications = data.map((n) => ({
          id: n.id,                  // Notification ID
          item_id: n.item_id,         // The actual item ID for claim
          message:
            n.category?.toLowerCase() === "id"
              ? `A match for your lost Student ID (${n.display_student_id || "Unknown"}) has been found!`
              : `A match for your lost "${n.display_name}" has been found!`,
          display_image: n.display_image,
          display_name: n.display_name,
          display_student_id: n.display_student_id,
          matched_location: n.matched_location || "N/A",
          matched_status: n.matched_status || "in_security_custody",
          is_read: n.is_read,
          created_at: new Date(n.created_at).toLocaleString(),
          category: n.category,
        }));
      } catch (err) {
        console.error("❌ Error loading notifications:", err);
      }
    },

    viewMatchDetails(match) {
      this.selectedMatch = match;
    },

    closeMatchModal() {
      this.selectedMatch = null;
    },

    async claimItem(match) {
      try {
        const confirmClaim = confirm(`Are you sure you want to claim "${match.display_name}"?`);
        if (!confirmClaim) return;

        this.claiming = true;
        const user = JSON.parse(localStorage.getItem("user"));
        if (!user?.id) throw new Error("User not logged in!");

        // ✅ Always use match.item_id for the foreign key
        console.log("➡️ Sending claim request with data:", {
          user_id: user.id,
          item_id: match.item_id,      // Correct item ID
          notification_id: match.id,   // Notification ID
        });

        const res = await fetch(`http://localhost:5000/api/claims`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            user_id: user.id,
            item_id: match.item_id,    // Correct
            notification_id: match.id, // Correct
          }),
        });

        const data = await res.json();

        if (!res.ok) throw new Error(data.message || "Failed to submit claim request");

        console.log("✅ Claim stored successfully:", data);
        alert("✅ Claim request submitted for review.");

        this.closeMatchModal();
        this.loadNotifications();
      } catch (err) {
        console.error("❌ Claim failed:", err.message);
        alert(`❌ Claim failed: ${err.message}`);
      } finally {
        this.claiming = false;
      }
    },

    goToProfile() {
      this.showProfileMenu = false;
      this.$router.push("/profile");
    },

    logout() {
      localStorage.clear();
      this.$router.push("/login");
    },

    async fetchUserData() {
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Missing authentication token");

        const res = await fetch("http://localhost:5000/api/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) throw new Error("Failed to fetch user data");

        const data = await res.json();
        if (data.profile_picture)
          data.profile_picture = `http://localhost:5000${data.profile_picture.replace(
            /^\/?uploads\//,
            "/uploads/"
          )}`;
        this.user = data;
      } catch (err) {
        console.error("Fetch user data error:", err);
        localStorage.clear();
        this.$router.push("/login");
      }
    },
  },
  mounted() {
    this.fetchUserData();
    this.loadNotifications();
  },
};
</script>