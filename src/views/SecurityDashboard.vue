<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-955 animate-fade-in">
    <!-- Navbar -->
    <nav
      class="fixed top-0 left-0 w-full bg-gray-900 shadow-md z-50 flex justify-between items-center px-6 h-16"
    >
      <h1 class="text-xl font-semibold text-yellow-400">Security Dashboard</h1>
      <button
        @click="logout"
        class="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
      >
        Logout
      </button>
    </nav>

    <!-- Main Content -->
    <div class="pt-24 px-6">
      <!-- Tabs with Notification Badges -->
      <div class="flex justify-center mb-6 space-x-4">
        <button
          v-for="tab in tabs"
          :key="tab"
          @click="handleTabChange(tab)"
          class="px-4 py-2 rounded-lg transition relative"
          :class="activeTab === tab
            ? 'bg-yellow-500 text-black'
            : 'bg-gray-800 text-white hover:bg-gray-700'"
        >
          {{ tab }}
          <!-- 🔸 Pending Claims Badge (only on Found Reports) -->
          <span
            v-if="tab === 'Found Reports' && pendingClaimsCount > 0"
            class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
          >
            {{ pendingClaimsCount }}
          </span>
          <!-- 🔸 Other tab badges -->
          <span
            v-else-if="getUnreadCount(tab) > 0"
            class="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
          >
            {{ getUnreadCount(tab) }}
          </span>
        </button>
      </div>

      <!-- LOST REPORTS -->
      <div v-if="activeTab === 'Lost Reports'">
        <!-- ... (unchanged) ... -->
        <div class="mb-4 flex justify-between items-center">
          <input
            v-model="lostSearch"
            type="text"
            placeholder="Search by Item Name or Student ID"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white w-64 focus:outline-none"
          />
          <select
            v-model="lostCategoryFilter"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="id">ID Items</option>
            <option value="general">General Items</option>
          </select>
        </div>

        <div
          v-if="filteredLostItems.length === 0"
          class="border border-gray-700 rounded-lg h-32 flex items-center justify-center text-gray-400 italic bg-gray-900 mb-6"
        >
          No lost reports for now.
        </div>

        <table
          v-else
          class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6 border border-gray-700"
        >
          <thead>
            <tr class="border-b border-gray-700 bg-gray-800 text-gray-300">
              <th class="px-4 py-2">Image</th>
              <th class="px-4 py-2">Name</th>
              <th class="px-4 py-2">Category</th>
              <th class="px-4 py-2">Details</th>
              <th class="px-4 py-2">Date Lost</th>
              <th class="px-4 py-2">Status</th>
              <th class="px-4 py-2">Reported By</th>
              <th class="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in filteredLostItems"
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
              <td class="px-4 py-2">{{ item.name }}</td>
              <td class="px-4 py-2">{{ item.category || "General" }}</td>
              <td class="px-4 py-2">
                <span
                  v-if="item.category === 'id' && item.student_id"
                  ><strong>Student ID:</strong> {{ item.student_id }}</span
                >
                <span v-else-if="item.brand || item.color">
                  <span v-if="item.brand"><strong>Brand:</strong> {{ item.brand }}</span>
                  <span v-if="item.color" class="ml-2"
                    ><strong>Color:</strong> {{ item.color }}</span
                  >
                </span>
                <span v-else>N/A</span>
              </td>
              <td class="px-4 py-2">{{ formatDate(item.datetime) }}</td>
              <td class="px-4 py-2">{{ formatStatus(item.status) }}</td>
              <td class="px-4 py-2">
                <div class="flex items-center space-x-2">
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
                </div>
              </td>
              <td class="px-4 py-2">
                <button
                  @click="viewItem(item)"
                  class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600"
                >
                  View
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- FOUND REPORTS -->
      <div v-if="activeTab === 'Found Reports'">
        <!-- ... (unchanged) ... -->
        <div class="mb-4 flex justify-between items-center">
          <input
            v-model="foundSearch"
            type="text"
            placeholder="Search by Item Name or Student ID"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white w-64 focus:outline-none"
          />
          <div class="flex space-x-4">
            <select
              v-model="foundStatusFilter"
              class="px-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none"
            >
              <option value="">All Status</option>
              <option value="pending">Pending</option>
              <option value="in_security_custody">In Security Custody</option>
            </select>
            <select
              v-model="foundCategoryFilter"
              class="px-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none"
            >
              <option value="">All Categories</option>
              <option value="id">ID Items</option>
              <option value="general">General Items</option>
            </select>
          </div>
        </div>

        <div
          v-if="filteredFoundItems.length === 0"
          class="border border-gray-700 rounded-lg h-32 flex items-center justify-center text-gray-400 italic bg-gray-900 mb-6"
        >
          No found reports for now.
        </div>

        <table
          v-else
          class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6 border border-gray-700"
        >
          <thead>
            <tr class="border-b border-gray-700 bg-gray-800 text-gray-300">
              <th class="px-4 py-2">Image</th>
              <th class="px-4 py-2">Name</th>
              <th class="px-4 py-2">Category</th>
              <th class="px-4 py-2">Details</th>
              <th class="px-4 py-2">Date Found</th>
              <th class="px-4 py-2">Status</th>
              <th class="px-4 py-2">Reported By</th>
              <th class="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in filteredFoundItems"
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
              <td class="px-4 py-2">{{ item.name }}</td>
              <td class="px-4 py-2">{{ item.category || "General" }}</td>
              <td class="px-4 py-2">
                <span
                  v-if="item.category === 'id' && item.student_id"
                  ><strong>Student ID:</strong> {{ item.student_id }}</span
                >
                <span v-else-if="item.brand || item.color">
                  <span v-if="item.brand"><strong>Brand:</strong> {{ item.brand }}</span>
                  <span v-if="item.color" class="ml-2"
                    ><strong>Color:</strong> {{ item.color }}</span
                  >
                </span>
                <span v-else>N/A</span>
              </td>
              <td class="px-4 py-2">{{ formatDate(item.datetime) }}</td>
              <td class="px-4 py-2">{{ formatStatus(item.status) }}</td>
              <td class="px-4 py-2">
                <div class="flex items-center space-x-2">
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
                </div>
              </td>
              <td class="px-4 py-2 flex space-x-2">
                <button
                  @click="viewItem(item)"
                  class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600"
                >
                  View
                </button>
                <button
                  v-if="item.status === 'pending'"
                  @click="openReviewModal(item)"
                  class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                >
                  Mark Received
                </button>
                <template v-if="item.status === 'in_security_custody'">
                  <button
                    @click="openReturnModal(item)"
                    class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
                  >
                    Mark as Returned
                  </button>
                  <button
                    @click="openClaimsModal(item)"
                    class="px-4 py-2 bg-purple-500 text-white rounded hover:bg-purple-600"
                  >
                    View Claims
                  </button>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- RETURNED HISTORY -->
      <div v-if="activeTab === 'Returned History'">
        <!-- ... (unchanged) ... -->
        <div class="mb-4 flex justify-between items-center">
          <input
            v-model="returnedSearch"
            type="text"
            placeholder="Search by Item Name or Student ID"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white w-64 focus:outline-none"
          />
          <select
            v-model="returnedCategoryFilter"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none"
          >
            <option value="">All Categories</option>
            <option value="id">ID Items</option>
            <option value="general">General Items</option>
          </select>
        </div>

        <div
          v-if="filteredReturnedHistory.length === 0"
          class="border border-gray-700 rounded-lg h-32 flex items-center justify-center text-gray-400 italic bg-gray-900 mb-6"
        >
          No returned items yet.
        </div>

        <table
          v-else
          class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6 border border-gray-700"
        >
          <thead>
            <tr class="border-b border-gray-700 bg-gray-800 text-gray-300">
              <th class="px-4 py-2">Image</th>
              <th class="px-4 py-2">Name</th>
              <th class="px-4 py-2">Category</th>
              <th class="px-4 py-2">Return Date</th>
              <th class="px-4 py-2">Status</th>
              <th class="px-4 py-2">Reported By</th>
              <th class="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="item in filteredReturnedHistory"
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
              <td class="px-4 py-2">{{ item.name }}</td>
              <td class="px-4 py-2">{{ item.category || "General" }}</td>
              <td class="px-4 py-2">{{ formatDate(item.return_date) }}</td>
              <td class="px-4 py-2">{{ formatStatus(item.status) }}</td>
              <td class="px-4 py-2">
                <div class="flex items-center space-x-2">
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
                </div>
              </td>
              <td class="px-4 py-2">
                <button
                  @click="viewItem(item)"
                  class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600"
                >
                  View Details
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Modals (unchanged) -->
      <!-- VIEW MODAL, CLAIMS MODAL, REVIEW MODAL, RETURN MODAL -->
      <!-- ... (keep all modals exactly as they were) ... -->

      <!-- VIEW MODAL -->
      <div
        v-if="selectedItem"
        class="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50"
      >
        <div
          class="bg-gray-900 text-white rounded-xl p-6 w-96 max-h-[90vh] overflow-y-auto border border-gray-700 shadow-lg"
        >
          <h3 class="text-xl font-semibold mb-4">Item Details</h3>
          <img
            v-if="selectedItem.image_url && !imageError"
            :src="`${API_BASE_URL}${selectedItem.image_url}`"
            @error="imageError = true"
            class="w-full h-48 object-cover rounded mb-4"
          />
          <div
            v-else
            class="w-full h-48 bg-gray-800 flex items-center justify-center rounded mb-4 text-gray-500"
          >
            N/A
          </div>
          <div class="space-y-1">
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
                <p class="text-sm text-gray-400">{{ selectedItem.reporter_email }}</p>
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

      <!-- CLAIMS MODAL -->
      <div
        v-if="claimModalItem"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <div class="bg-gray-900 text-white rounded-lg p-6 w-96 border border-gray-700">
          <h3 class="text-xl font-semibold mb-4">Claim Requests - {{ claimModalItem.name }}</h3>

          <div v-if="claimRequests.length === 0" class="text-gray-400 italic mb-4">
            No claims submitted for this item.
          </div>

          <div v-for="claim in claimRequests" :key="claim.id" class="border-b border-gray-700 py-2 flex justify-between items-center">
            <div>
              <p><strong>Claimant:</strong> {{ claim.name }}</p>
              <p class="text-sm text-gray-400">{{ claim.email }}</p>
              <p class="text-sm text-gray-400">Requested: {{ formatDate(claim.requested_at) }}</p>
            </div>
            <div class="flex space-x-2">
              <button
                @click="approveClaim(claim)"
                class="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600 text-sm"
              >
                Approve
              </button>
              <button
                @click="rejectClaim(claim)"
                class="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm"
              >
                Reject
              </button>
            </div>
          </div>

          <div class="mt-6 flex justify-end">
            <button
              @click="claimModalItem = null"
              class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>

      <!-- REVIEW MODAL -->
      <div
        v-if="reviewItem"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <div class="bg-gray-900 text-white rounded-lg p-6 w-96 border border-gray-700">
          <h3 class="text-xl font-semibold mb-4">Confirm Item Received</h3>
          <p><strong>Name:</strong> {{ reviewItem.name }}</p>
          <p><strong>Status:</strong> {{ formatStatus(reviewItem.status) }}</p>

          <div class="mt-6 flex justify-end space-x-2">
            <button
              @click="reviewItem = null"
              class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Cancel
            </button>
            <button
              @click="confirmReceived"
              class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
            >
              Confirm Received
            </button>
          </div>
        </div>
      </div>

      <!-- RETURN MODAL -->
      <div
        v-if="returnItem"
        class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      >
        <div class="bg-gray-900 text-white rounded-lg p-6 w-96 border border-gray-700">
          <h3 class="text-xl font-semibold mb-4">Return Item to Owner</h3>
          <p><strong>Name:</strong> {{ returnItem.name }}</p>
          <p><strong>Category:</strong> {{ returnItem.category || "General" }}</p>
          <p><strong>Status:</strong> {{ formatStatus(returnItem.status) }}</p>
          <p class="mt-4 text-yellow-400 text-sm">
            ⚠️ This item will be officially marked as
            <strong>returned to the owner</strong>.
          </p>

          <div class="mt-6 flex justify-end space-x-2">
            <button
              @click="returnItem = null"
              class="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
            >
              Cancel
            </button>
            <button
              @click="confirmReturn"
              class="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Confirm Return
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick, watch } from "vue";
import { useRouter } from "vue-router";
import axios from "axios";
import { io } from "socket.io-client";

const API_BASE_URL = "http://localhost:5000";
const SOCKET_URL = "http://localhost:5000";
const router = useRouter();

const socket = io(SOCKET_URL, {
  withCredentials: true,
  transports: ["websocket"],
});

const tabs = ["Lost Reports", "Found Reports", "Returned History"];
const activeTab = ref(localStorage.getItem('security-active-tab') || 'Lost Reports');
watch(activeTab, (newTab) => {
  localStorage.setItem('security-active-tab', newTab);
});

const lostItems = ref([]);
const foundItems = ref([]);
const returnedHistory = ref([]);

// 🔸 NEW: Pending claims counter
const pendingClaimsCount = ref(0);

const claimRequests = ref([]);
const claimModalItem = ref(null);

const unreadLostCount = ref(0);
const unreadFoundCount = ref(0);
const unreadReturnedCount = ref(0);

const lostSearch = ref("");
const foundSearch = ref("");
const returnedSearch = ref("");

const lostCategoryFilter = ref("");
const foundCategoryFilter = ref("");
const returnedCategoryFilter = ref("");
const foundStatusFilter = ref("");

const newItemIds = ref([]);

const selectedItem = ref(null);
const reviewItem = ref(null);
const returnItem = ref(null);
const imageError = ref(false);
const reporterImageError = ref(false);

const formatDate = (datetime) => {
  if (!datetime) return "";
  return new Date(datetime).toLocaleString("en-PH", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
};

const formatStatus = (status) => {
  if (!status) return "";
  return status
    .split("_")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
};

const fetchItems = async () => {
  try {
    const res = await axios.get(`${API_BASE_URL}/api/items`);
    const data = res.data.map((i) => ({
      ...i,
      imageError: false,
      reporterImageError: false,
    }));

    lostItems.value = data.filter((i) => i.type === "lost");
    foundItems.value = data.filter(
      (i) => i.type === "found" && i.status !== "returned"
    );
    returnedHistory.value = data.filter((i) => i.status === "returned");
  } catch (err) {
    console.error("Error fetching items:", err);
  }
};

const openClaimsModal = async (item) => {
  claimModalItem.value = item;
  try {
    const res = await axios.get(`${API_BASE_URL}/api/claim-requests/${item.id}`);
    claimRequests.value = res.data;
  } catch (err) {
    console.error("Error fetching claims:", err);
    claimRequests.value = [];
  }
};

const approveClaim = async (claim) => {
  if (!confirm("Approve this claim? The user will be notified.")) return;
  try {
    await axios.put(`${API_BASE_URL}/api/claim-requests/${claim.id}/approve`);
    claimRequests.value = claimRequests.value.filter(c => c.id !== claim.id);
    alert("✅ Claim approved.");
  } catch (err) {
    console.error("Error approving claim:", err);
    alert("❌ Failed to approve claim.");
  }
};

const rejectClaim = async (claim) => {
  if (!confirm("Reject this claim?")) return;
  try {
    await axios.put(`${API_BASE_URL}/api/claim-requests/${claim.id}/reject`);
    claimRequests.value = claimRequests.value.filter(c => c.id !== claim.id);
    alert("❌ Claim rejected.");
  } catch (err) {
    console.error("Error rejecting claim:", err);
    alert("❌ Failed to reject claim.");
  }
};

const highlightNewItem = async (id) => {
  newItemIds.value.push(id);
  await nextTick();
  setTimeout(() => {
    newItemIds.value = newItemIds.value.filter((i) => i !== id);
  }, 5000);
};

const handleNewReport = (newReport) => {
  const reportWithFlags = {
    ...newReport,
    imageError: false,
    reporterImageError: false,
  };

  if (Notification.permission === "granted") {
    new Notification("🆕 New Report", {
      body: `${newReport.type === "lost" ? "Lost" : "Found"}: ${newReport.name}`,
      icon: newReport.image_url ? `${API_BASE_URL}${newReport.image_url}` : undefined,
    });
  }

  const exists =
    lostItems.value.some((i) => i.id === newReport.id) ||
    foundItems.value.some((i) => i.id === newReport.id) ||
    returnedHistory.value.some((i) => i.id === newReport.id);
  if (exists) return;

  if (newReport.type === "lost") {
    lostItems.value.unshift(reportWithFlags);
    unreadLostCount.value++;
    highlightNewItem(newReport.id);
  } else if (newReport.type === "found") {
    if (newReport.status === "returned") {
      returnedHistory.value.unshift(reportWithFlags);
      unreadReturnedCount.value++;
      highlightNewItem(newReport.id);
    } else {
      foundItems.value.unshift(reportWithFlags);
      unreadFoundCount.value++;
      highlightNewItem(newReport.id);
    }
  }
};

socket.on("reportUpdated", (updatedReport) => {
  const lists = [lostItems.value, foundItems.value, returnedHistory.value];
  lists.forEach((list) => {
    const idx = list.findIndex((item) => item.id === updatedReport.id);
    if (idx !== -1) list.splice(idx, 1);
  });

  if (updatedReport.status === "returned") {
    returnedHistory.value.unshift(updatedReport);
  } else if (updatedReport.type === "found") {
    foundItems.value.unshift(updatedReport);
  } else if (updatedReport.type === "lost") {
    lostItems.value.unshift(updatedReport);
  }
});

socket.on("refreshDashboard", fetchItems);

// 🔸 UPDATED: newClaimRequest listener with counter
socket.on("newClaimRequest", (claimData) => {
  // 🔸 Increment pending claims counter
  pendingClaimsCount.value++;

  // Desktop notification
  if (Notification.permission === "granted") {
    new Notification("🆕 New Claim", {
      body: `New claim for: ${claimData.item_name}`,
    });
  }

  // Add to modal if open
  if (claimModalItem.value && claimModalItem.value.id === claimData.item_id) {
    claimRequests.value.push({
      id: claimData.id,
      name: claimData.user_name,
      email: claimData.user_email,
      requested_at: claimData.requested_at,
    });
  }
});

const getUnreadCount = (tabName) => {
  switch (tabName) {
    case "Lost Reports":
      return unreadLostCount.value;
    case "Found Reports":
      return unreadFoundCount.value;
    case "Returned History":
      return unreadReturnedCount.value;
    default:
      return 0;
  }
};

const resetUnreadCount = (tabName) => {
  switch (tabName) {
    case "Lost Reports":
      unreadLostCount.value = 0;
      break;
    case "Found Reports":
      unreadFoundCount.value = 0;
      // 🔸 Also reset pending claims when tab is viewed
      pendingClaimsCount.value = 0;
      break;
    case "Returned History":
      unreadReturnedCount.value = 0;
      break;
  }
};

const handleTabChange = (newTab) => {
  activeTab.value = newTab;
  resetUnreadCount(newTab);
};

const confirmReceived = async () => {
  if (!reviewItem.value) return;
  try {
    const res = await axios.put(`${API_BASE_URL}/api/items/${reviewItem.value.id}`, {
      status: "in_security_custody",
    });
    socket.emit("updateReport", res.data);
    reviewItem.value = null;
  } catch (err) {
    console.error("Error marking received:", err);
    alert("Failed to update item status. Please try again.");
  }
};

const confirmReturn = async () => {
  if (!returnItem.value) return;
  try {
    const res = await axios.put(`${API_BASE_URL}/api/items/${returnItem.value.id}`, {
      status: "returned",
      return_date: new Date().toISOString(),
    });
    socket.emit("updateReport", res.data);
    returnItem.value = null;
  } catch (err) {
    console.error("Error marking as returned:", err);
    alert("Failed to mark item as returned. Please try again.");
  }
};

onMounted(() => {
  fetchItems();

  socket.on("newReport", handleNewReport);

  if (Notification.permission !== "denied") {
    Notification.requestPermission();
  }
});

onUnmounted(() => {
  socket.off("newReport", handleNewReport);
  socket.off("reportUpdated");
  socket.off("refreshDashboard");
  socket.off("newClaimRequest");
  socket.disconnect();
});

// Filters (unchanged)
const filteredLostItems = computed(() => {
  let items = lostItems.value;
  if (lostSearch.value)
    items = items.filter(
      (i) =>
        i.name?.toLowerCase().includes(lostSearch.value.toLowerCase()) ||
        (i.student_id && i.student_id.includes(lostSearch.value))
    );
  if (lostCategoryFilter.value)
    items = items.filter((i) => i.category === lostCategoryFilter.value);
  return items;
});

const filteredFoundItems = computed(() => {
  let items = foundItems.value;
  if (foundStatusFilter.value)
    items = items.filter((i) => i.status === foundStatusFilter.value);
  if (foundSearch.value)
    items = items.filter(
      (i) =>
        i.name?.toLowerCase().includes(foundSearch.value.toLowerCase()) ||
        (i.student_id && i.student_id.includes(foundSearch.value))
    );
  if (foundCategoryFilter.value)
    items = items.filter((i) => i.category === foundCategoryFilter.value);
  return items;
});

const filteredReturnedHistory = computed(() => {
  let items = returnedHistory.value;
  if (returnedSearch.value)
    items = items.filter(
      (i) =>
        i.name?.toLowerCase().includes(returnedSearch.value.toLowerCase()) ||
        (i.student_id && i.student_id.includes(returnedSearch.value))
    );
  if (returnedCategoryFilter.value)
    items = items.filter((i) => i.category === returnedCategoryFilter.value);
  return items;
});

const filteredDetails = computed(() => {
  if (!selectedItem.value) return {};
  const filtered = {};
  for (const [key, value] of Object.entries(selectedItem.value)) {
    if (
      value &&
      value !== "N/A" &&
      ![
        "id",
        "image_url",
        "created_at",
        "imageError",
        "reporter_id",
        "reporter_name",
        "reporter_email",
        "reporter_profile_picture",
        "reporterImageError",
      ].includes(key)
    ) {
      filtered[key] = value;
    }
  }
  return filtered;
});

const viewItem = (item) => {
  selectedItem.value = item;
  imageError.value = false;
  reporterImageError.value = false;
};

const closeModal = () => {
  selectedItem.value = null;
  claimModalItem.value = null;
};

const openReviewModal = (item) => (reviewItem.value = item);
const openReturnModal = (item) => (returnItem.value = item);

const viewReporterProfile = (reporterId) => {
  if (reporterId) router.push(`/view-profile/${reporterId}`);
};

const logout = () => {
  router.push("/security-login");
};
</script>

<style scoped>
/* ... (keep all existing styles unchanged) ... */
.animate-fade-in {
  animation: fadeIn 0.6s ease-in-out;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.new-report-highlight {
  animation: highlightFlash 1.5s ease-in-out;
  box-shadow: 0 0 20px 4px rgba(0, 255, 100, 0.4);
  border: 2px solid rgba(0, 255, 100, 0.6);
  border-radius: 12px;
  transition: all 0.3s ease;
}

@keyframes highlightFlash {
  0% { background-color: rgba(0, 255, 100, 0.1); transform: scale(1.02); }
  50% { background-color: rgba(0, 255, 100, 0.25); transform: scale(1.05); }
  100% { background-color: transparent; transform: scale(1); }
}

.notification-badge {
  position: absolute;
  top: -6px;
  right: -6px;
  background-color: #ef4444;
  color: white;
  font-size: 0.7rem;
  font-weight: bold;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  animation: popIn 0.4s ease-in-out;
  box-shadow: 0 0 8px rgba(255, 0, 0, 0.4);
}

@keyframes popIn {
  0% { transform: scale(0); opacity: 0; }
  80% { transform: scale(1.2); opacity: 1; }
  100% { transform: scale(1); }
}

.report-card {
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.report-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 0 12px rgba(0, 255, 150, 0.3);
}

.image-placeholder {
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(75, 85, 99, 0.2);
  color: #9ca3af;
  font-size: 0.9rem;
  font-style: italic;
  border-radius: 0.5rem;
}

.modal-fade {
  animation: modalFadeIn 0.4s ease;
}
@keyframes modalFadeIn {
  from { opacity: 0; transform: scale(0.97); }
  to { opacity: 1; transform: scale(1); }
}
</style>