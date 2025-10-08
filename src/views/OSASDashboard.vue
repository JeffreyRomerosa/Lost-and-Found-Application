<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950 animate-fade-in">
    <!-- Navbar -->
    <nav class="fixed top-0 left-0 w-full bg-gray-900 shadow-md z-50 flex justify-between items-center px-6 h-16">
      <h1 class="text-xl font-semibold text-brand-yellow">OSAS Dashboard</h1>
      <button @click="logout" class="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600 transition">
        Logout
      </button>
    </nav>

    <!-- Main Content -->
    <div class="pt-24 px-6">
      <!-- Tabs -->
      <div class="flex justify-center mb-6 space-x-4">
        <button
          v-for="tab in tabs"
          :key="tab"
          @click="activeTab = tab"
          class="px-4 py-2 rounded-lg transition"
          :class="activeTab === tab ? 'bg-yellow-500 text-black' : 'bg-gray-800 text-white hover:bg-gray-700'"
        >
          {{ tab }}
        </button>
      </div>

      <!-- Lost ID Reports -->
      <div v-if="activeTab === 'Lost ID Reports'">
        <div class="mb-4 flex justify-between items-center">
          <input
            v-model="lostSearch"
            type="text"
            placeholder="Search by Student ID"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white w-64 focus:outline-none"
          />
        </div>

        <table class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6">
          <thead>
            <tr class="border-b border-gray-700">
              <th class="px-4 py-2">Image</th>
              <th class="px-4 py-2">Name</th>
              <th class="px-4 py-2">Student ID</th>
              <th class="px-4 py-2">Course</th>
              <th class="px-4 py-2">Date Lost</th>
              <th class="px-4 py-2">Status</th>
              <th class="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredLostItems" :key="item.id" class="border-b border-gray-700">
              <td class="px-4 py-2">
                <img v-if="item.image_url" :src="item.image_url" alt="Item Image" class="w-16 h-16 object-cover rounded" />
                <span v-else class="text-gray-500">No Image</span>
              </td>
              <td class="px-4 py-2">{{ item.name }}</td>
              <td class="px-4 py-2">{{ item.student_id }}</td>
              <td class="px-4 py-2">{{ item.course }}</td>
              <td class="px-4 py-2">{{ formatDateTime(item.datetime_ph) }}</td>
              <td class="px-4 py-2">{{ displayStatus(item.status) }}</td>
              <td class="px-4 py-2">
                <button @click="viewItem(item, 'Lost')" class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600">
                  View
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Found ID Reports -->
      <div v-if="activeTab === 'Found ID Reports'">
        <div class="mb-4 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
          <input
            v-model="foundSearch"
            type="text"
            placeholder="Search by Student ID"
            class="px-4 py-2 rounded-lg bg-gray-800 text-white w-64 focus:outline-none"
          />
          <select v-model="foundStatusFilter" class="px-4 py-2 rounded-lg bg-gray-800 text-white focus:outline-none">
            <option value="">All</option>
            <option value="pending">Pending</option>
            <option value="in_osas_custody">In OSAS Custody</option>
          </select>
        </div>

        <table class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6">
          <thead>
            <tr class="border-b border-gray-700">
              <th class="px-4 py-2">Image</th>
              <th class="px-4 py-2">Name</th>
              <th class="px-4 py-2">Student ID</th>
              <th class="px-4 py-2">Course</th>
              <th class="px-4 py-2">Date Found</th>
              <th class="px-4 py-2">Status</th>
              <th class="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredFoundItems" :key="item.id" class="border-b border-gray-700">
              <td class="px-4 py-2">
                <img v-if="item.image_url" :src="item.image_url" alt="Item Image" class="w-16 h-16 object-cover rounded" />
                <span v-else class="text-gray-500">No Image</span>
              </td>
              <td class="px-4 py-2">{{ item.name }}</td>
              <td class="px-4 py-2">{{ item.student_id }}</td>
              <td class="px-4 py-2">{{ item.course }}</td>
              <td class="px-4 py-2">{{ formatDateTime(item.datetime_ph) }}</td>
              <td class="px-4 py-2">{{ displayStatus(item.status) }}</td>
              <td class="px-4 py-2">
                <div class="flex space-x-2">
                  <button
                    @click="viewItem(item, 'Found')"
                    class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600"
                  >
                    View
                  </button>
                  <button
                    v-if="item.status === 'pending'"
                    @click="openReviewModal(item)"
                    class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                  >
                    Mark as Received
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Returned History -->
      <div v-if="activeTab === 'Returned History'">
        <table class="min-w-full bg-gray-900 text-left text-sm text-gray-300 rounded-lg mb-6">
          <thead>
            <tr class="border-b border-gray-700">
              <th class="px-4 py-2">Image</th>
              <th class="px-4 py-2">Name</th>
              <th class="px-4 py-2">Student ID</th>
              <th class="px-4 py-2">Return Date</th>
              <th class="px-4 py-2">Status</th>
              <th class="px-4 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in returnedHistory" :key="item.id" class="border-b border-gray-700">
              <td class="px-4 py-2">
                <img v-if="item.image_url" :src="item.image_url" alt="Item Image" class="w-16 h-16 object-cover rounded" />
                <span v-else class="text-gray-500">No Image</span>
              </td>
              <td class="px-4 py-2">{{ item.name }}</td>
              <td class="px-4 py-2">{{ item.student_id }}</td>
              <td class="px-4 py-2">{{ formatDateTime(item.returnDate) }}</td>
              <td class="px-4 py-2">{{ displayStatus(item.status) }}</td>
              <td class="px-4 py-2">
                <button @click="viewItem(item, 'Returned')" class="px-4 py-2 bg-yellow-500 text-black rounded hover:bg-yellow-600">View</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Notifications -->
      <div v-if="activeTab === 'Notifications'">
        <div class="bg-gray-800 p-4 rounded-lg">
          <div v-for="(notification, index) in notifications" :key="index" class="text-gray-300 py-2">
            {{ notification }}
          </div>
        </div>
      </div>

      <!-- View Item Modal -->
      <div v-if="selectedItem" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-gray-900 text-white rounded-lg p-6 w-96 max-h-[90vh] overflow-y-auto">
          <h3 class="text-xl font-semibold mb-4">{{ selectedItem.type }} Item Details</h3>
          <img v-if="selectedItem.image_url" :src="selectedItem.image_url" alt="Item Image" class="w-full h-48 object-cover rounded mb-4" />
          <p><strong>Name:</strong> {{ selectedItem.name }}</p>
          <p>
            <strong>Student ID:</strong>
            <span v-if="validStudentId(selectedItem.student_id)" class="text-green-400">{{ selectedItem.student_id }}</span>
            <span v-else class="text-red-400">{{ selectedItem.student_id }} (Invalid Format)</span>
          </p>
          <p><strong>Course:</strong> {{ selectedItem.course }}</p>
          <div class="mt-2">
            <strong>Description:</strong>
            <div class="bg-gray-800 p-2 rounded mt-1 whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
              <span>
                {{ showFullDescription ? selectedItem.description : selectedItem.description?.slice(0, 100) + (selectedItem.description?.length > 100 ? "..." : "") }}
              </span>
              <button
                v-if="selectedItem.description && selectedItem.description.length > 100"
                @click="toggleDescription"
                class="ml-2 text-yellow-400 text-sm font-medium hover:underline"
              >
                {{ showFullDescription ? "See Less" : "See More" }}
              </button>
            </div>
          </div>
          <p class="mt-2"><strong>Date:</strong> {{ formatDateTime(selectedItem.datetime_ph) }}</p>
          <p><strong>Status:</strong> {{ displayStatus(selectedItem.status) }}</p>
          <div class="mt-6 flex justify-end">
            <button @click="closeModal" class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">Close</button>
          </div>
        </div>
      </div>

      <!-- Review Modal -->
      <div v-if="reviewItem" class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div class="bg-gray-900 text-white rounded-lg p-6 w-96 max-h-[90vh] overflow-y-auto">
          <h3 class="text-xl font-semibold mb-4">Review Item Before Confirm</h3>
          <img v-if="reviewItem.image_url" :src="reviewItem.image_url" alt="Item Image" class="w-full h-48 object-cover rounded mb-4" />
          <p><strong>Name:</strong> {{ reviewItem.name }}</p>
          <p><strong>Student ID:</strong> {{ reviewItem.student_id }}</p>
          <p><strong>Course:</strong> {{ reviewItem.course }}</p>
          <p><strong>Description:</strong> {{ reviewItem.description }}</p>
          <p><strong>Date Found:</strong> {{ formatDateTime(reviewItem.datetime_ph) }}</p>
          <p><strong>Status:</strong> {{ displayStatus(reviewItem.status) }}</p>

          <p class="mt-4 text-yellow-400 font-medium">
            By clicking <strong>Confirm Received</strong>, you acknowledge that this ID has arrived and is now in your custody.
          </p>

          <div class="mt-6 flex justify-end space-x-2">
            <button @click="reviewItem = null" class="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">Cancel</button>
            <button @click="confirmReceived" class="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600">Confirm Received</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/config/supabaseClient.js'

const router = useRouter()
const tabs = ['Lost ID Reports', 'Found ID Reports', 'Returned History', 'Notifications']
const activeTab = ref('Lost ID Reports')

const lostItems = ref([])
const foundItems = ref([])
const returnedHistory = ref([])
const notifications = ref([])
const lostSearch = ref('')
const foundSearch = ref('')
const foundStatusFilter = ref('')
const selectedItem = ref(null)
const showFullDescription = ref(false)
const reviewItem = ref(null)

const toggleDescription = () => (showFullDescription.value = !showFullDescription.value)
const viewItem = (item, type) => { selectedItem.value = { ...item, type }; showFullDescription.value = false }
const closeModal = () => { selectedItem.value = null; showFullDescription.value = false }

const formatDateTime = (dt) => {
  if (!dt) return ''
  const parsed = new Date(dt)
  if (isNaN(parsed)) return 'Invalid Date'
  return parsed.toLocaleString('en-PH', { year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: true })
}

const validStudentId = (id) => /^\d{3}-\d{5}$/.test(id)

// Helper function to display status
const displayStatus = (status) => {
  if (status === 'pending') return 'Pending'
  if (status === 'in_osas_custody') return 'In OSAS Custody'
  return status
}

const fetchItems = async () => {
  const { data, error } = await supabase.from('items_ph')
    .select('*')
    .eq('category', 'ID')
    .in('type', ['lost', 'found'])
    .order('datetime_ph', { ascending: false })

  if (error) { console.error('Error fetching items:', error); return }

  for (let item of data) {
    if (item.image_url && !item.image_url.startsWith('http')) {
      const { data: urlData } = supabase.storage.from('item-photos').getPublicUrl(`reports/${item.image_url}`)
      if (urlData && urlData.publicUrl) item.image_url = urlData.publicUrl
    }
  }

  lostItems.value = data.filter((item) => item.type === 'lost')
  foundItems.value = data.filter((item) => item.type === 'found')
}

onMounted(fetchItems)

const filteredLostItems = computed(() =>
  lostSearch.value
    ? lostItems.value.filter((item) => item.student_id?.toLowerCase().includes(lostSearch.value.toLowerCase()))
    : lostItems.value
)

const filteredFoundItems = computed(() =>
  foundItems.value.filter(item => {
    const matchStatus = foundStatusFilter.value ? item.status === foundStatusFilter.value : true
    const matchSearch = foundSearch.value ? item.student_id?.toLowerCase().includes(foundSearch.value.toLowerCase()) : true
    return matchStatus && matchSearch
  })
)

const openReviewModal = (item) => { reviewItem.value = { ...item } }

const confirmReceived = async () => {
  if (!reviewItem.value) return

  reviewItem.value.status = 'in_osas_custody'
  const index = foundItems.value.findIndex(i => i.id === reviewItem.value.id)
  if (index !== -1) foundItems.value[index] = { ...reviewItem.value }

  const { error } = await supabase
    .from('items_ph')
    .update({ status: 'in_osas_custody' })
    .eq('id', reviewItem.value.id)

  if (error) console.error('Error updating status:', error)
  else notifications.value.push(`You have confirmed that "${reviewItem.value.name}" has arrived and is now in your custody.`)

  reviewItem.value = null
}

const logout = () => router.push('/login')
</script>

<style scoped>
.text-brand-yellow { color: #facc15; }
</style>
