<template>
  <div class="flex h-screen bg-gray-950 text-white">
    <!-- Sidebar -->
    <AdminSidebar @select-page="activePage = $event" />
    <!-- Main Content -->
    <div class="flex-1 flex flex-col">
      <!-- Navbar -->
      <AdminNavbar />
      <main class="p-6 overflow-y-auto flex-1">
        <!-- Dashboard Overview -->
        <div v-if="activePage === 'dashboard'">
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <DashboardCard title="Total Reports" :count="totalReports" color="yellow" />
            <DashboardCard title="Resolved Items" :count="resolvedCount" color="green" />
            <DashboardCard title="Pending Items" :count="pendingCount" color="red" />
          </div>
        </div>

        <!-- ===================== -->
        <!-- REPORTED ITEMS SECTION -->
        <!-- ===================== -->
        <div v-if="activePage === 'reported-items'">
          <!-- Tabs -->
          <div class="flex justify-center mb-6 space-x-4 relative">
            <button
              v-for="tab in reportTabs"
              :key="tab"
              @click="activeReportTab = tab"
              class="px-4 py-2 rounded-lg transition"
              :class="activeReportTab === tab
                ? 'bg-yellow-500 text-black'
                : 'bg-gray-800 text-white hover:bg-gray-700'"
            >
              {{ tab }}
              <span
                v-if="getUnreadCount(tab) > 0"
                class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
              >
                {{ getUnreadCount(tab) }}
              </span>
            </button>
          </div>

          <!-- Filter/Search -->
          <div class="mb-4 flex justify-between items-center flex-wrap gap-2">
            <input
              v-model="reportSearch"
              type="text"
              placeholder="Search by Name or Student ID"
              class="px-4 py-2 rounded-lg bg-gray-800 text-white w-64 focus:outline-none"
            />
            <select
              v-model="categoryFilter"
              class="px-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none"
            >
              <option value="">All Categories</option>
              <option value="id">ID Items</option>
              <option value="general">General Items</option>
            </select>
            <select
              v-if="activeReportTab === 'Found Reports'"
              v-model="statusFilter"
              class="px-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_security_custody">In Security Custody</option>
            </select>
          </div>

          <!-- Report Table -->
          <table class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6 border border-gray-700">
            <thead>
              <tr class="border-b border-gray-700 bg-gray-800 text-gray-300">
                <th class="px-4 py-2">Image</th>
                <th class="px-4 py-2">Name</th>
                <th class="px-4 py-2">Category</th>
                <th class="px-4 py-2">Details</th>
                <th class="px-4 py-2">Date</th>
                <th class="px-4 py-2">Status</th>
                <th class="px-4 py-2">Reported By</th>
                <th class="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="item in filteredReportItems"
                :key="item.id"
                class="border-b border-gray-700 hover:bg-gray-800"
              >
                <td class="px-4 py-2">
                  <img
                    v-if="item.image_url && item.image_url !== 'null' && item.image_url.trim() !== '' && !item.imageError"
                    :src="`${API_BASE_URL}${item.image_url}`"
                    @error="item.imageError = true"
                    class="w-12 h-12 object-cover rounded"
                  />
                  <span v-else class="text-gray-500">N/A</span>
                </td>
                <td class="px-4 py-2">{{ item.name || 'N/A' }}</td>
                <td class="px-4 py-2">{{ item.category || 'General' }}</td>
                <td class="px-4 py-2">{{ getItemDetails(item) }}</td>
                <td class="px-4 py-2">{{ formatDate(item.datetime) }}</td>
                <td class="px-4 py-2">{{ formatStatus(item.status) }}</td>
                <td class="px-4 py-2 flex items-center space-x-2">
                  <img
                    v-if="item.reporter_profile_picture && !item.reporterImageError"
                    :src="`${API_BASE_URL}${item.reporter_profile_picture}`"
                    @error="item.reporterImageError = true"
                    class="w-8 h-8 rounded-full object-cover border border-gray-600"
                  />
                  <div
                    v-else
                    class="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold"
                  >
                    {{ item.reporter_name ? item.reporter_name[0].toUpperCase() : '?' }}
                  </div>
                  <span>{{ item.reporter_name || 'Anonymous' }}</span>
                </td>
                <td class="px-4 py-2 flex space-x-2">
                  <button
                    @click="viewItem(item)"
                    class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600"
                  >
                    View
                  </button>
                  <button
                    @click="confirmDelete(item)"
                    class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- ===================== -->
        <!-- USERS MANAGEMENT SECTION -->
        <!-- ===================== -->
        <div v-if="activePage === 'users'">
          <h2 class="text-2xl font-semibold mb-6 text-yellow-400">User Accounts</h2>
          <div class="mb-4 flex justify-between items-center flex-wrap gap-2">
            <input
              v-model="userSearch"
              type="text"
              placeholder="Search by Name or Email"
              class="px-4 py-2 rounded-lg bg-gray-800 text-white w-64 focus:outline-none"
            />
          </div>

          <table class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6 border border-gray-700">
            <thead>
              <tr class="border-b border-gray-700 bg-gray-800 text-gray-300">
                <th class="px-4 py-2">Profile</th>
                <th class="px-4 py-2">Name</th>
                <th class="px-4 py-2">Email</th>
                <th class="px-4 py-2">Role</th>
                <th class="px-4 py-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr
                v-for="user in filteredUsers"
                :key="user.id"
                class="border-b border-gray-700 hover:bg-gray-800"
              >
                <td class="px-4 py-2">
                  <img
                    v-if="user.profile_picture"
                    :src="`${API_BASE_URL}${user.profile_picture}`"
                    class="w-10 h-10 rounded-full object-cover border border-gray-600"
                  />
                  <div
                    v-else
                    class="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold"
                  >
                    {{ user.full_name ? user.full_name[0].toUpperCase() : '?' }}
                  </div>
                </td>
                <td class="px-4 py-2">{{ user.full_name || 'N/A' }}</td>
                <td class="px-4 py-2">{{ user.email || 'N/A' }}</td>
                <td class="px-4 py-2">
                  {{ user.role === 'security_staff' ? 'Security staff' : 'University member' }}
                </td>
                <td class="px-4 py-2 flex flex-wrap gap-1">
                  <button
                    @click="viewUser(user)"
                    class="px-3 py-1 text-sm bg-yellow-500 text-black rounded hover:bg-yellow-600"
                  >
                    View
                  </button>

                  <!-- Only show "Make Security Staff" if not already security -->
                  <button
                    v-if="user.role !== 'security_staff'"
                    @click="showSecurityConfirmation(user)"
                    class="px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700"
                  >
                    Make Security Staff
                  </button>

                  <button
                    @click="deleteUser(user)"
                    class="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </main>
    </div>

    <!-- View Item Modal -->
    <div
      v-if="selectedItem && !deleteConfirmation && !securityConfirmModal"
      class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
    >
      <div class="bg-gray-900 text-white rounded-xl p-6 w-96 max-h-[90vh] overflow-y-auto border border-gray-700 shadow-lg">
        <h3 class="text-xl font-semibold mb-4">Item Details</h3>
        <img
          v-if="selectedItem.image_url && !imageError"
          :src="`${API_BASE_URL}${selectedItem.image_url}`"
          @error="imageError = true"
          class="w-full h-48 object-cover rounded mb-4"
        />
        <div v-else class="w-full h-48 bg-gray-800 flex items-center justify-center rounded mb-4 text-gray-500">
          N/A
        </div>

        <div class="space-y-1 mb-4">
          <div
            v-for="(value, key) in filteredDetails"
            :key="key"
            class="flex justify-between border-b border-gray-800 py-1"
          >
            <span class="capitalize text-gray-400">{{ key }}</span>
            <span>{{ value }}</span>
          </div>
        </div>

        <div v-if="selectedItem.reporter_name" class="mt-4 pt-3 border-t border-gray-800">
          <h4 class="text-lg font-medium text-yellow-400 mb-2">Reported By</h4>
          <div class="flex items-center space-x-3 mb-3">
            <img
              v-if="selectedItem.reporter_profile_picture && !reporterImageError"
              :src="`${API_BASE_URL}${selectedItem.reporter_profile_picture}`"
              @error="reporterImageError = true"
              class="w-10 h-10 rounded-full object-cover border border-gray-600"
            />
            <div
              v-else
              class="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white text-sm font-bold"
            >
              {{ selectedItem.reporter_name[0].toUpperCase() }}
            </div>
            <div>
              <p class="font-medium">{{ selectedItem.reporter_name }}</p>
              <p class="text-sm text-gray-400">{{ selectedItem.reporter_email || 'N/A' }}</p>
            </div>
          </div>
          <button
            @click="viewReporterProfile(selectedItem.reporter_id)"
            class="w-full py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition text-sm font-medium"
          >
            View Reporter Profile
          </button>
        </div>

        <div class="mt-6 flex justify-end">
          <button
            @click="closeModal"
            class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>

    <!-- Delete Confirmation Modal -->
    <div
      v-if="deleteConfirmation && selectedItem"
      class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
    >
      <div class="bg-gray-900 text-white rounded-xl p-6 w-96 max-h-[90vh] overflow-y-auto border border-gray-700 shadow-lg">
        <h3 class="text-xl font-semibold mb-4">Confirm Deletion</h3>
        <p class="mb-4">Are you sure you want to delete this item?</p>

        <div class="space-y-2">
          <div><strong>Item Name:</strong> {{ selectedItem.name }}</div>
          <div><strong>Category:</strong> {{ selectedItem.category || 'General' }}</div>
          <div><strong>Details:</strong> {{ getItemDetails(selectedItem) }}</div>
          <div class="flex items-center space-x-2">
            <img
              v-if="selectedItem.reporter_profile_picture && !reporterImageError"
              :src="`${API_BASE_URL}${selectedItem.reporter_profile_picture}`"
              @error="reporterImageError = true"
              class="w-8 h-8 rounded-full object-cover border border-gray-600"
            />
            <div
              v-else
              class="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold"
            >
              {{ selectedItem.reporter_name ? selectedItem.reporter_name[0].toUpperCase() : '?' }}
            </div>
            <span><strong>Reported By:</strong> {{ selectedItem.reporter_name || 'Anonymous' }}</span>
          </div>
          <div v-if="selectedItem.reporter_email"><strong>Reporter Email:</strong> {{ selectedItem.reporter_email }}</div>
        </div>

        <div class="mt-6 flex justify-end space-x-2">
          <button
            @click="deleteReportConfirmed"
            class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Delete
          </button>
          <button
            @click="cancelDelete"
            class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>

    <!-- User Details Modal -->
    <div
      v-if="selectedUser && userModal && !securityConfirmModal"
      class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
    >
      <div class="bg-gray-900 text-white rounded-xl p-6 w-96 max-h-[90vh] overflow-y-auto border border-gray-700 shadow-lg">
        <h3 class="text-xl font-semibold mb-4">User Details</h3>
        <p><strong>Name:</strong> {{ selectedUser.full_name }}</p>
        <p><strong>Email:</strong> {{ selectedUser.email }}</p>
        <p><strong>Role:</strong> {{ selectedUser.role === 'security_staff' ? 'Security staff' : 'University member' }}</p>
        <div class="mt-6 flex justify-end">
          <button
            @click="closeUserModal"
            class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
          >
            Close
          </button>
        </div>
      </div>
    </div>

    <!-- Security Role Confirmation Modal -->
    <div
      v-if="securityConfirmModal"
      class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
    >
      <div class="bg-gray-900 text-white rounded-xl p-6 w-96 max-h-[90vh] overflow-y-auto border border-gray-700 shadow-lg">
        <h3 class="text-xl font-semibold mb-4">Confirm Role Change</h3>
        <p class="mb-4">
          This user will be set as
          <span class="font-bold text-yellow-400">Security Staff</span>.
          Are you sure?
        </p>

        <div class="flex items-center space-x-2 mb-4">
          <img
            v-if="userForSecurity?.profile_picture"
            :src="`${API_BASE_URL}${userForSecurity.profile_picture}`"
            class="w-10 h-10 rounded-full object-cover border border-gray-600"
          />
          <div
            v-else
            class="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold"
          >
            {{ userForSecurity?.full_name ? userForSecurity.full_name[0].toUpperCase() : '?' }}
          </div>
          <div>
            <p class="font-medium">{{ userForSecurity?.full_name || 'N/A' }}</p>
            <p class="text-sm text-gray-400">{{ userForSecurity?.email || 'N/A' }}</p>
          </div>
        </div>

        <div class="mt-6 flex justify-end space-x-2">
          <button
            @click="assignSecurityRole"
            class="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
          >
            Confirm
          </button>
          <button
            @click="cancelSecurityConfirm"
            class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { io } from "socket.io-client";
import AdminSidebar from '../components/AdminSidebar.vue';
import AdminNavbar from '../components/AdminNavbar.vue';
import DashboardCard from '../components/DashboardCard.vue';

const API_BASE_URL = "http://localhost:5000";
const SOCKET_URL = "http://localhost:5000";
const router = useRouter();

// ====================
// Persisted Page State
// ====================

// Restore activePage from localStorage or default to 'dashboard'
const activePage = ref(localStorage.getItem('admin-active-page') || 'dashboard');

// Restore activeReportTab from localStorage or default to 'Lost Reports'
const activeReportTab = ref(localStorage.getItem('admin-active-report-tab') || 'Lost Reports');

// Auto-save activePage to localStorage
watch(activePage, (newPage) => {
  localStorage.setItem('admin-active-page', newPage);
});

// Auto-save activeReportTab to localStorage
watch(activeReportTab, (newTab) => {
  localStorage.setItem('admin-active-report-tab', newTab);
});

// ====================
// Static Data
// ====================

const reportTabs = ["Lost Reports", "Found Reports", "Returned History"];

// ====================
// Reported Items
// ====================

const lostItems = ref([]);
const foundItems = ref([]);
const returnedHistory = ref([]);
const reportSearch = ref("");
const categoryFilter = ref("");
const statusFilter = ref("");

// ====================
// Users
// ====================

const users = ref([]);
const userSearch = ref("");
const selectedUser = ref(null);
const userModal = ref(false);

// ====================
// Security Role Confirmation
// ====================

const securityConfirmModal = ref(false);
const userForSecurity = ref(null);

// ====================
// Shared Modals
// ====================

const selectedItem = ref(null);
const deleteConfirmation = ref(false);
const imageError = ref(false);
const reporterImageError = ref(false);

// ====================
// Socket
// ====================

const socket = io(SOCKET_URL, { withCredentials: true, transports: ["websocket"] });

// ====================
// Fetching
// ====================

const fetchItems = async () => {
  try {
    const res = await axios.get(`${API_BASE_URL}/api/items`);
    const data = res.data.map(i => ({ ...i, imageError: false, reporterImageError: false }));
    lostItems.value = data.filter(i => i.type === "lost");
    foundItems.value = data.filter(i => i.type === "found" && i.status !== "returned");
    returnedHistory.value = data.filter(i => i.status === "returned");
  } catch (err) {
    console.error("Error fetching items:", err);
  }
};

const fetchUsers = async () => {
  try {
    const res = await axios.get(`${API_BASE_URL}/api/user`);
    users.value = res.data.map(u => ({
      ...u,
      role: u.role || 'university_member'
    }));
  } catch (err) {
    console.error("Error fetching users:", err);
  }
};

// ====================
// Users Management
// ====================

const filteredUsers = computed(() => {
  if (!userSearch.value) return users.value;
  return users.value.filter(u =>
    u.full_name?.toLowerCase().includes(userSearch.value.toLowerCase()) ||
    u.email?.toLowerCase().includes(userSearch.value.toLowerCase())
  );
});

const viewUser = (user) => {
  selectedUser.value = user;
  userModal.value = true;
};

const closeUserModal = () => {
  userModal.value = false;
  selectedUser.value = null;
};

const showSecurityConfirmation = (user) => {
  userForSecurity.value = user;
  securityConfirmModal.value = true;
};

const assignSecurityRole = async () => {
  if (!userForSecurity.value) return;

  try {
    await axios.put(`${API_BASE_URL}/api/user/${userForSecurity.value.id}/assign-role`, {
      role: "security_staff"
    });
    userForSecurity.value.role = "security_staff";
  } catch (err) {
    console.error("Error assigning security role:", err);
  } finally {
    cancelSecurityConfirm();
  }
};

const cancelSecurityConfirm = () => {
  securityConfirmModal.value = false;
  userForSecurity.value = null;
};

const deleteUser = async (user) => {
  try {
    await axios.delete(`${API_BASE_URL}/api/user/${user.id}`);
    users.value = users.value.filter(u => u.id !== user.id);
  } catch (err) {
    console.error("Error deleting user:", err);
  }
};

// ====================
// Reporter Profile Navigation
// ====================

const viewReporterProfile = (reporterId) => {
  if (reporterId) router.push(`/view-profile/${reporterId}`);
};

// ====================
// Item Management
// ====================

const filteredReportItems = computed(() => {
  let items = [];
  if (activeReportTab.value === "Lost Reports") items = lostItems.value;
  else if (activeReportTab.value === "Found Reports") items = foundItems.value;
  else if (activeReportTab.value === "Returned History") items = returnedHistory.value;

  if (reportSearch.value) {
    items = items.filter(i =>
      i.name?.toLowerCase().includes(reportSearch.value.toLowerCase()) ||
      (i.student_id && i.student_id.includes(reportSearch.value))
    );
  }
  if (categoryFilter.value) items = items.filter(i => i.category === categoryFilter.value);
  if (statusFilter.value && activeReportTab.value === "Found Reports") {
    items = items.filter(i => i.status === statusFilter.value);
  }
  return items;
});

const viewItem = (item) => {
  selectedItem.value = item;
  imageError.value = false;
  reporterImageError.value = false;
  deleteConfirmation.value = false;
};

const closeModal = () => selectedItem.value = null;

const confirmDelete = (item) => {
  selectedItem.value = item;
  deleteConfirmation.value = true;
};

const deleteReportConfirmed = async () => {
  try {
    await axios.delete(`${API_BASE_URL}/api/items/${selectedItem.value.id}`);
    removeItemFromLists(selectedItem.value.id);
    deleteConfirmation.value = false;
    selectedItem.value = null;
  } catch (err) {
    console.error("Error deleting item:", err);
  }
};

const cancelDelete = () => {
  deleteConfirmation.value = false;
  selectedItem.value = null;
};

const removeItemFromLists = (id) => {
  lostItems.value = lostItems.value.filter(i => i.id !== id);
  foundItems.value = foundItems.value.filter(i => i.id !== id);
  returnedHistory.value = returnedHistory.value.filter(i => i.id !== id);
  if (selectedItem.value?.id === id) selectedItem.value = null;
};

const filteredDetails = computed(() => {
  if (!selectedItem.value) return {};
  const filtered = {};
  for (const [key, value] of Object.entries(selectedItem.value)) {
    if (
      value &&
      ![
        "id",
        "image_url",
        "created_at",
        "reporter_id",
        "reporter_name",
        "reporter_email",
        "reporter_profile_picture",
        "reporterImageError",
        "imageError"
      ].includes(key)
    ) {
      filtered[key] = value;
    }
  }
  return filtered;
});

const getItemDetails = (item) => {
  if (item.category === "id" && item.student_id) return `Student ID: ${item.student_id}`;
  if (item.brand || item.color) return `Brand: ${item.brand || "N/A"}, Color: ${item.color || "N/A"}`;
  return "N/A";
};

const formatDate = (datetime) =>
  new Date(datetime).toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

const formatStatus = (status) =>
  status
    .split("_")
    .map(w => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

// ====================
// Dashboard Stats
// ====================

const totalReports = computed(() =>
  lostItems.value.length + foundItems.value.length + returnedHistory.value.length
);
const resolvedCount = computed(() =>
  foundItems.value.filter(i => i.status !== "pending").length +
  returnedHistory.value.length
);
const pendingCount = computed(() =>
  lostItems.value.filter(i => i.status === "pending").length +
  foundItems.value.filter(i => i.status === "pending").length
);

// ====================
// Unread Counters
// ====================

const unreadLostCount = ref(0);
const unreadFoundCount = ref(0);
const unreadReturnedCount = ref(0);

const getUnreadCount = (tab) => {
  switch (tab) {
    case "Lost Reports": return unreadLostCount.value;
    case "Found Reports": return unreadFoundCount.value;
    case "Returned History": return unreadReturnedCount.value;
    default: return 0;
  }
};

// ====================
// Real-Time Socket Events
// ====================

socket.on("newReport", (report) => {
  const item = { ...report, imageError: false, reporterImageError: false };
  if (item.type === "lost") lostItems.value.unshift(item);
  else if (item.type === "found") foundItems.value.unshift(item);
  else if (item.status === "returned") returnedHistory.value.unshift(item);
});

socket.on("reportUpdated", (updatedReport) => {
  removeItemFromLists(updatedReport.id);
  if (updatedReport.status === "returned") returnedHistory.value.unshift(updatedReport);
  else if (updatedReport.type === "found") foundItems.value.unshift(updatedReport);
  else lostItems.value.unshift(updatedReport);
});

socket.on("reportDeleted", ({ id }) => {
  removeItemFromLists(id);
});

// ====================
// Lifecycle
// ====================

onMounted(() => {
  fetchItems();
  fetchUsers();
});
</script>